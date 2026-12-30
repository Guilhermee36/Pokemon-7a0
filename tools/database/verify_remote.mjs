import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { loadBatches, loadCuration, projectRoot } from './lib/curation.mjs'

// Confere o Supabase pela mesma leitura pública do jogo. Não grava nada.
// Uso: npm run db:verify, na pasta app.

const envPath = path.join(projectRoot, 'app', '.env.local')
const env = Object.fromEntries(
  (await readFile(envPath, 'utf8'))
    .split(/\r?\n/)
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const separator = line.indexOf('=')
      return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()]
    }),
)

const baseUrl = env.VITE_SUPABASE_URL
const publishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY
if (!baseUrl || !publishableKey) throw new Error('Configuração Supabase ausente em app/.env.local.')

const headers = {
  apikey: publishableKey,
  Authorization: `Bearer ${publishableKey}`,
  Prefer: 'count=exact',
  Range: '0-0',
}

async function countRows(resource, query = '') {
  const response = await fetch(`${baseUrl}/rest/v1/${resource}?select=id${query}`, { headers })
  if (!response.ok) throw new Error(`${resource}: HTTP ${response.status} ${await response.text()}`)

  const contentRange = response.headers.get('content-range')
  const count = Number(contentRange?.split('/')[1])
  if (!Number.isFinite(count)) throw new Error(`${resource}: total ausente em Content-Range.`)
  return count
}

// O Supabase entrega no máximo 1.000 linhas por busca, então a leitura é em partes.
// A ordem pedida em "query" não pode ter empates.
async function fetchRows(resource, query) {
  const rows = []
  while (true) {
    const response = await fetch(`${baseUrl}/rest/v1/${resource}?${query}&limit=1000&offset=${rows.length}`, {
      headers: { apikey: publishableKey, Authorization: `Bearer ${publishableKey}`, Prefer: 'count=exact' },
    })
    if (!response.ok) throw new Error(`${resource}: HTTP ${response.status} ${await response.text()}`)

    const page = await response.json()
    const total = Number(response.headers.get('content-range')?.split('/')[1])
    if (!Number.isFinite(total)) throw new Error(`${resource}: total ausente em Content-Range.`)
    rows.push(...page)
    if (rows.length >= total) return rows
    if (page.length === 0) throw new Error(`${resource}: ${rows.length} de ${total} linhas recebidas.`)
  }
}

const result = {
  candidates: await countRows('trainer_candidates'),
  approved: await countRows('trainer_candidates', '&status=eq.approved'),
  pokemon: await countRows('trainer_pokemon'),
}

if (result.candidates < 1447 || result.approved < 12 || result.pokemon < 72) {
  throw new Error(`Carga incompleta: ${JSON.stringify(result)}`)
}

const approved = await fetchRows(
  'trainer_candidates',
  'select=id,game_id,name,moment,title,generation,is_trainer_apex&status=eq.approved&order=game_id',
)
const registered = await fetchRows(
  'trainer_candidates',
  'select=id,game_id,status&game_id=not.is.null&order=game_id',
)
const rosters = await fetchRows(
  'trainer_pokemon',
  'select=trainer_candidate_id,slot,species,passive&order=trainer_candidate_id,slot',
)

for (const trainer of approved) {
  const roster = rosters.filter((pokemon) => pokemon.trainer_candidate_id === trainer.id)
  const slots = new Set(roster.map((pokemon) => pokemon.slot))
  if (roster.length === 0 || slots.size !== roster.length) {
    throw new Error(`Elenco inválido no banco: ${trainer.game_id}`)
  }
}

const lance = approved.find((trainer) => trainer.game_id === 'lance-johto')
const lanceRoster = rosters.filter((pokemon) => pokemon.trainer_candidate_id === lance?.id)
const lanceDragonites = lanceRoster.filter((pokemon) => pokemon.species === 'Dragonite')
if (lanceDragonites.length !== 3 || new Set(lanceDragonites.map((pokemon) => pokemon.slot)).size !== 3) {
  throw new Error('Os três Dragonites do Lance não estão em slots independentes no banco.')
}

// Cada lote aprovado na curadoria precisa estar no banco, e as versões que ele troca, fora do jogo.
const { progress } = await loadCuration()
const problems = []
const appliedBatches = []
for (const batch of await loadBatches()) {
  const moments = progress.filter((row) => (
    Number(row.batch) === batch.batch && row.status === 'APROVADO' && batch.moments[row.trainer_moment_id]
  ))
  if (moments.length === 0) continue

  const missing = moments.filter((row) => !approved.some((trainer) => trainer.game_id === row.trainer_moment_id))
  if (missing.length === moments.length) {
    problems.push(`Lote ${batch.batch} ainda não foi aplicado. Execute supabase/migrations/${batch.migration}.`)
    continue
  }
  const before = problems.length
  for (const row of missing) problems.push(`Lote ${batch.batch}: falta ${row.trainer_moment_id}.`)
  for (const row of moments) {
    const trainer = approved.find((entry) => entry.game_id === row.trainer_moment_id)
    if (!trainer) continue
    const size = rosters.filter((pokemon) => pokemon.trainer_candidate_id === trainer.id).length
    if (size !== Number(row.roster_size)) {
      problems.push(`${row.trainer_moment_id}: ${size} Pokémon no banco, esperado ${row.roster_size}.`)
    }
  }
  for (const gameId of batch.replaces ?? []) {
    const status = registered.find((trainer) => trainer.game_id === gameId)?.status
    if (status && status !== 'rejected') problems.push(`${gameId}: deveria estar rejected, está ${status}.`)
  }
  if (problems.length === before) appliedBatches.push(batch.batch)
}

if (rosters.some((pokemon) => pokemon.passive?.description.includes('%'))) {
  problems.push('Textos antigos nas habilidades. Execute supabase/migrations/202612290007_fix_passive_descriptions.sql.')
}

// O histórico é opcional: sem ele o jogo funciona, só não salva as partidas.
async function checkRunHistory() {
  const table = await fetch(`${baseUrl}/rest/v1/campaign_runs?select=id&limit=1`, { headers: { apikey: publishableKey } })
  // Com a tabela criada, quem não fez login recebe "sem permissão" (42501).
  const { code } = table.ok ? {} : await table.json().catch(() => ({}))
  if (table.ok) return 'ATENÇÃO, a tabela está aberta para quem não fez login. Execute de novo a migração do histórico.'
  if (code !== '42501') return 'desligado. Execute supabase/migrations/202612290002_create_campaign_runs.sql.'

  const settings = await fetch(`${baseUrl}/auth/v1/settings`, { headers: { apikey: publishableKey } })
  if (!settings.ok) return `não foi possível conferir o login anônimo (HTTP ${settings.status}).`
  const { external, disable_signup: signupDisabled } = await settings.json()
  if (!external?.anonymous_users) return 'desligado. Ative o login anônimo no painel do Supabase.'
  if (signupDisabled) return 'desligado. Permita novos usuários no painel do Supabase.'
  return 'ligado.'
}
console.log(`Histórico de partidas: ${await checkRunHistory()}`)

const summary = JSON.stringify({ ...result, lanceDragonites: lanceDragonites.length, appliedBatches })
if (problems.length > 0) {
  console.error(`Banco com ${problems.length} pendência(s):`)
  for (const problem of problems) console.error(`- ${problem}`)
  console.error(summary)
  process.exitCode = 1
} else {
  console.log(`Banco conferido: ${summary}`)
}
