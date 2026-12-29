import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { loadBatches, loadCuration, migrationsDir, projectRoot } from './lib/curation.mjs'

// Testa migrações e seed em um PostgreSQL local e descartável. Nunca use com o Supabase.
// Uso: node tools/database/test_migrations.mjs postgresql://postgres@localhost:5432/postgres

const adminUrl = new URL(process.argv[2] ?? 'postgresql://postgres@localhost:5432/postgres')
if (!['localhost', '127.0.0.1'].includes(adminUrl.hostname)) {
  throw new Error('Este teste cria e apaga bancos. Só aceita um PostgreSQL em localhost.')
}

function psql(database, args) {
  const url = new URL(adminUrl)
  url.pathname = `/${database}`
  const run = spawnSync('psql', [url.href, '-X', '-q', '-v', 'ON_ERROR_STOP=1', ...args], { encoding: 'utf8' })
  if (run.error) throw run.error
  return { ok: run.status === 0, out: run.stdout.trim(), err: run.stderr.trim() }
}
function must(database, args) {
  const run = psql(database, args)
  assert.ok(run.ok, run.err)
  return run.out
}
const query = (database, sql) => must(database, ['-At', '-c', sql])
const apply = (database, file) => must(database, ['-f', file])

const migrations = (await readdir(migrationsDir)).filter((file) => file.endsWith('.sql')).sort()
  .map((file) => path.join(migrationsDir, file))
const seed = path.join(projectRoot, 'supabase', 'seed.sql')
const batches = await loadBatches()
const { progress } = await loadCuration()
const batchFiles = new Set(batches.map((batch) => batch.migration))
const schema = migrations.filter((file) => !batchFiles.has(path.basename(file)))
const rosters = migrations.filter((file) => batchFiles.has(path.basename(file)))
const applied = batches.filter((batch) => rosters.some((file) => path.basename(file) === batch.migration))
const moments = progress.filter((row) => (
  row.status === 'APROVADO' && applied.some((batch) => batch.batch === Number(row.batch))
))
const replaced = applied.flatMap((batch) => batch.replaces ?? [])

// Conteúdo que não pode mudar quando os arquivos rodam de novo (ids e datas ficam de fora).
const SNAPSHOT = `
  select md5(string_agg(line, E'\\n' order by line)) from (
    select concat_ws('|', c.game_id, c.media, c.content, c.moment, c.name, c.title, c.generation,
      c.is_trainer_apex, c.status, c.notes, c.descriptive_name, p.slot, p.pokedex_id, p.display_name, p.form,
      p.rating, p.offense, p.defense, p.speed, p.types, p.roles, p.primary_role, p.sprite_url, p.trainer_key,
      p.is_apex, p.passive, p.notes) as line
    from public.trainer_candidates c left join public.trainer_pokemon p on p.trainer_candidate_id = c.id
  ) as content`

function check(database) {
  const approved = query(database, "select game_id from public.trainer_candidates where status = 'approved' order by 1").split('\n')
  for (const row of moments) {
    assert.ok(approved.includes(row.trainer_moment_id), `${row.trainer_moment_id} fora do jogo`)
    const size = query(database, `select count(*) from public.trainer_pokemon p join public.trainer_candidates c
      on c.id = p.trainer_candidate_id where c.game_id = '${row.trainer_moment_id}'`)
    assert.equal(size, row.roster_size, row.trainer_moment_id)
  }
  for (const gameId of replaced) {
    assert.ok(!approved.includes(gameId), `${gameId} voltou ao jogo`)
    assert.notEqual(query(database, `select count(*) from public.trainer_pokemon p join public.trainer_candidates c
      on c.id = p.trainer_candidate_id where c.game_id = '${gameId}'`), '0', `${gameId} perdeu o elenco`)
  }
  const total = query(database, 'select count(*) from public.trainer_candidates')
  return { approved: approved.length, candidates: Number(total) }
}

function checkAccess(database) {
  for (const role of ['anon', 'authenticated']) {
    const as = (sql) => psql(database, ['-At', '-c', `set role ${role}`, '-c', sql])
    assert.ok(Number(as('select count(*) from public.trainer_candidates').out) > 0, `${role} deveria ler`)
    for (const sql of [
      "insert into public.trainer_candidates (media, content, moment, name) values ('x', 'x', 'x', 'x')",
      "update public.trainer_candidates set status = 'approved'",
      'delete from public.trainer_pokemon',
    ]) {
      assert.match(as(sql).err, /permission denied/, `${role} não deveria conseguir: ${sql}`)
    }
  }
}

const orders = {
  // Ordem do banco atual: esquema, seed e depois os lotes.
  'seed antes dos lotes': [...schema, seed, ...rosters],
  // Ordem do supabase db reset: todas as migrações e depois o seed.
  'seed depois dos lotes': [...migrations, seed],
}

for (const role of ['anon', 'authenticated', 'service_role']) {
  psql('postgres', ['-c', `create role ${role} nologin`])
}

const snapshots = []
for (const [name, files] of Object.entries(orders)) {
  const database = `teste_7a0_${process.pid}_${snapshots.length}`
  must('postgres', ['-c', `create database ${database}`])
  try {
    for (const file of files) apply(database, file)
    const totals = check(database)
    const first = query(database, SNAPSHOT)
    for (const file of files) apply(database, file)
    assert.deepEqual(check(database), totals)
    assert.equal(query(database, SNAPSHOT), first, 'a segunda execução mudou os dados')
    checkAccess(database)
    snapshots.push(first)
    console.log(`ok: ${name}, duas execuções`, JSON.stringify(totals))
  } finally {
    psql('postgres', ['-c', `drop database if exists ${database}`])
  }
}
assert.equal(new Set(snapshots).size, 1, 'a ordem de execução mudou o resultado')
console.log('ok: as duas ordens dão o mesmo conteúdo')
