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

function checkRatings(database) {
  const as = (sql) => psql(database, ['-At', '-c', 'set role anon', '-c', sql])
  const read = (sql) => {
    const run = as(sql)
    assert.ok(run.ok, run.err)
    return run.out
  }
  // Refaz a conta fora do banco e compara linha por linha.
  const teams = JSON.parse(query(database, `select json_agg(t) from (select c.game_id, c.name, json_agg(p.rating) as ratings
    from public.trainer_candidates c join public.trainer_pokemon p on p.trainer_candidate_id = c.id
    where c.status = 'approved' and c.game_id is not null group by c.id) t`))
  const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length
  const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) <= 0.0501, `${label}: ${actual}, esperado ${expected}`)
  const byMoment = new Map(JSON.parse(read('select json_agg(v) from public.trainer_moment_ratings v')).map((row) => [row.game_id, row]))
  const byName = new Map(JSON.parse(read('select json_agg(v) from public.trainer_ratings v')).map((row) => [row.name, row]))
  assert.equal(byMoment.size, teams.length)
  assert.equal(byName.size, new Set(teams.map((team) => team.name)).size)
  for (const team of teams) {
    const row = byMoment.get(team.game_id)
    near(row.rating_avg, mean(team.ratings), team.game_id)
    assert.deepEqual([row.pokemon_count, row.rating_max], [team.ratings.length, Math.max(...team.ratings)], team.game_id)
    assert.ok(row.main_type, `${team.game_id} sem tipo principal`)
  }
  for (const [name, row] of byName) {
    const averages = teams.filter((team) => team.name === name).map((team) => mean(team.ratings))
    assert.equal(row.moments, averages.length, name)
    near(row.rating_avg, mean(averages), name)
    near(row.rating_low, Math.min(...averages), name)
    near(row.rating_high, Math.max(...averages), name)
  }
  // Um momento que sai do jogo muda o resultado na hora.
  const ash = "select moments from public.trainer_ratings where name = 'Ash Ketchum'"
  const [before, after] = query(database, `begin; ${ash}; update public.trainer_candidates set status = 'rejected'
    where game_id = 'ash_anime_johto_gary'; ${ash}; rollback`).split('\n')
  assert.equal(Number(after), Number(before) - 1)
  for (const view of ['trainer_moment_ratings', 'trainer_ratings']) {
    assert.ok(as(`delete from public.${view}`).err, `${view} deveria ser só leitura`)
    assert.equal(query(database, `select has_table_privilege('anon', 'public.${view}', 'insert, update, delete, truncate')`), 'f')
  }
}

// Imita o login do Supabase: o jogador vem do token, aqui guardado em request.jwt.claims.
const AUTH_STUB = `
  create schema auth;
  grant usage on schema auth to anon, authenticated;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$
    select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid
  $$;
  -- O Supabase libera tudo por padrão nas tabelas novas; a migração precisa fechar.
  alter default privileges in schema public grant all on tables to anon, authenticated;`

const [ANA, BIA] = ['a', 'b'].map((digit) => `${digit.repeat(8)}-0000-4000-8000-000000000000`)

function checkRuns(database) {
  query(database, `insert into auth.users values ('${ANA}'), ('${BIA}')`)
  const as = (user, sql) => psql(database, ['-At', '-c', 'set role authenticated',
    '-c', `select set_config('request.jwt.claims', '{"sub":"${user}"}', false)`, '-c', sql])
  const last = (run) => {
    assert.ok(run.ok, run.err)
    return run.out.split('\n').slice(1).join('\n')
  }
  const array = (size) => `'${JSON.stringify(Array(size).fill({}))}'`
  const insert = (id, values = {}) => {
    const run = {
      id: `'${id.repeat(8)}-0000-4000-8000-000000000000'`, formation_id: "'f'", difficulty: "'medio'",
      battle_mode: "'x1'", wins: 2, losses: 2, ko_balance: 0, champion: false, unbeaten: false,
      perfect: false, team: array(6), rounds: array(4), ...values,
    }
    return `insert into public.campaign_runs (${Object.keys(run)}) values (${Object.values(run)})`
  }
  const count = 'select count(*) from public.campaign_runs'

  last(as(ANA, insert('1')))
  last(as(ANA, insert('2')))
  last(as(BIA, insert('3', { wins: 7, losses: 0, champion: true, unbeaten: true, perfect: true, rounds: array(7) })))
  assert.equal(last(as(ANA, count)), '2', 'Ana só deveria ver as próprias partidas')
  assert.equal(last(as(BIA, count)), '1', 'Bia só deveria ver as próprias partidas')
  assert.equal(last(as(BIA, `${count} where user_id = '${ANA}'`)), '0', 'Bia leu partidas da Ana')

  const refused = {
    'gravar em nome de outro': [insert('4', { user_id: `'${ANA}'` }), /permission denied/],
    'escolher a data': [insert('4', { created_at: 'now()' }), /permission denied/],
    'repetir uma partida': [insert('3'), /duplicate key/],
    'alterar': ['update public.campaign_runs set wins = 7', /permission denied/],
    'apagar': ['delete from public.campaign_runs', /permission denied/],
    'esvaziar': ['truncate public.campaign_runs', /permission denied/],
    'conquista falsa': [insert('4', { unbeaten: true, champion: true }), /achievements_check/],
    'time incompleto': [insert('4', { team: array(5) }), /team_check/],
    'time que não é lista': [insert('4', { team: "'{}'" }), /team_check/],
    'partidas a menos': [insert('4', { rounds: array(3) }), /rounds_check/],
    'texto enorme': [insert('4', { team: `jsonb_build_array(repeat('x', 9000),1,2,3,4,5)` }), /team_check/],
  }
  for (const [name, [sql, error]] of Object.entries(refused)) {
    assert.match(as(BIA, sql).err, error, `não deveria conseguir: ${name}`)
  }
  for (const sql of [count, insert('4')]) {
    assert.match(psql(database, ['-c', 'set role anon', '-c', sql]).err, /permission denied/, `sem login: ${sql}`)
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
    query(database, AUTH_STUB)
    for (const file of files) apply(database, file)
    const totals = check(database)
    const first = query(database, SNAPSHOT)
    for (const file of files) apply(database, file)
    assert.deepEqual(check(database), totals)
    assert.equal(query(database, SNAPSHOT), first, 'a segunda execução mudou os dados')
    checkAccess(database)
    checkRatings(database)
    checkRuns(database)
    // O histórico não pode sumir se a migração for executada outra vez.
    for (const file of schema) apply(database, file)
    assert.equal(query(database, 'select count(*) from public.campaign_runs'), '3')
    snapshots.push(first)
    console.log(`ok: ${name}, duas execuções`, JSON.stringify(totals))
  } finally {
    psql('postgres', ['-c', `drop database if exists ${database}`])
  }
}
assert.equal(new Set(snapshots).size, 1, 'a ordem de execução mudou o resultado')
console.log('ok: histórico, cada jogador só alcança as próprias partidas')
console.log('ok: rating médio, por momento e por treinador, só leitura')
console.log('ok: as duas ordens dão o mesmo conteúdo')
