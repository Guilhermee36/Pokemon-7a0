import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Leitura das fontes versionadas usadas pelo seed, pelas migrações de lote e pela verificação.

export const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
export const migrationsDir = path.join(projectRoot, 'supabase', 'migrations')
const curationDir = path.join(projectRoot, 'data', 'curation')
const databaseDir = path.join(projectRoot, 'tools', 'database')

export function parseCsv(text) {
  const rows = [[]]
  let field = ''
  let quoted = false
  const source = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i]
    if (quoted && char === '"' && source[i + 1] === '"') { field += '"'; i += 1 }
    else if (char === '"') quoted = !quoted
    else if (!quoted && char === ';') { rows.at(-1).push(field); field = '' }
    else if (!quoted && char === '\n') { rows.at(-1).push(field); field = ''; rows.push([]) }
    else if (quoted || char !== '\r') field += char
  }
  if (field || rows.at(-1).length) rows.at(-1).push(field)
  const [headers, ...data] = rows.filter((row) => row.some((value) => value !== ''))
  return data.map((row) => Object.fromEntries(headers.map((header, i) => [header, row[i] ?? ''])))
}

async function readCurationFiles(suffix) {
  const files = (await readdir(curationDir)).filter((file) => file.endsWith(suffix)).sort()
  const tables = await Promise.all(files.map(async (file) => (
    parseCsv(await readFile(path.join(curationDir, file), 'utf8'))
  )))
  return tables.flat()
}

/** Reúne os CSVs de todos os lotes, um par de arquivos por lote ou por personagem. */
export async function loadCuration() {
  const [progress, slots] = await Promise.all([
    readCurationFiles('_roster_progress.csv'),
    readCurationFiles('_roster_slots.csv'),
  ])
  return { progress, slots }
}

/** Mapas de lote: ligam cada momento curado ao candidato do banco. */
export async function loadBatches() {
  const directory = path.join(databaseDir, 'batches')
  const files = (await readdir(directory)).filter((file) => /^lote-\d+\.json$/.test(file))
  const batches = await Promise.all(files.map(async (file) => (
    JSON.parse(await readFile(path.join(directory, file), 'utf8'))
  )))
  return batches.sort((a, b) => a.batch - b.batch)
}

export async function loadCandidates() {
  return parseCsv(await readFile(path.join(databaseDir, 'seed', 'candidates.csv'), 'utf8'))
}

export async function loadFormSprites() {
  return JSON.parse(await readFile(path.join(databaseDir, 'form_sprites.json'), 'utf8'))
}

/** Espécies sem GIF animado na PokeAPI: usam a imagem parada. */
export async function loadStaticSprites() {
  return new Set(JSON.parse(await readFile(path.join(databaseDir, 'static_sprites.json'), 'utf8')))
}

export const candidateKey = ({ media, content, moment, name }) => [media, content, moment, name].join(' | ')
