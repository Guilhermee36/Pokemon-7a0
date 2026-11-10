import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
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

async function fetchRows(resource, query) {
  const response = await fetch(`${baseUrl}/rest/v1/${resource}?${query}`, {
    headers: { apikey: publishableKey, Authorization: `Bearer ${publishableKey}` },
  })
  if (!response.ok) throw new Error(`${resource}: HTTP ${response.status} ${await response.text()}`)
  return response.json()
}

const result = {
  candidates: await countRows('trainer_candidates'),
  approved: await countRows('trainer_candidates', '&status=eq.approved'),
  pokemon: await countRows('trainer_pokemon'),
}

if (result.candidates < 1447 || result.approved < 14 || result.pokemon < 72) {
  throw new Error(`Carga incompleta: ${JSON.stringify(result)}`)
}

const approved = await fetchRows(
  'trainer_candidates',
  'select=id,game_id,name,moment,title,generation,is_trainer_apex&status=eq.approved&order=game_id',
)
const rosters = await fetchRows(
  'trainer_pokemon',
  'select=trainer_candidate_id,slot,species&order=trainer_candidate_id,slot',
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

console.log(JSON.stringify({ ...result, lanceDragonites: lanceDragonites.length }))

