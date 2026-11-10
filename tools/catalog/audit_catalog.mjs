import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const catalogDir = path.join(projectRoot, 'data', 'catalog')

function parseDelimited(text, delimiter = ';') {
  const rows = []
  let row = []
  let field = ''
  let quoted = false

  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    const next = text[index + 1]

    if (char === '"' && quoted && next === '"') {
      field += '"'
      index++
    } else if (char === '"') {
      quoted = !quoted
    } else if (char === delimiter && !quoted) {
      row.push(field)
      field = ''
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') index++
      row.push(field)
      if (row.some(value => value !== '')) rows.push(row)
      row = []
      field = ''
    } else {
      field += char
    }
  }

  if (field !== '' || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  return rows
}

function expectedRosterSize(tier, size) {
  if (tier.startsWith('Tier 1')) return size >= 3 && size <= 4
  if (tier.startsWith('Tier 2')) return size >= 4 && size <= 6
  if (tier.startsWith('Tier 3')) return size === 6
  return false
}

const jsonPath = path.join(catalogDir, 'Catalogo_Completo_Todas_Midias.json')
const csvPath = path.join(catalogDir, 'Planilha_Mestra_Treinadores_Todas_Midias.csv')
const [jsonText, csvText] = await Promise.all([
  readFile(jsonPath, 'utf8'),
  readFile(csvPath, 'utf8')
])

const trainers = JSON.parse(jsonText)
const parsedCsv = parseDelimited(csvText.replace(/^\uFEFF/, ''))
const headers = parsedCsv[0]
const rows = parsedCsv.slice(1).map(values => Object.fromEntries(
  headers.map((header, index) => [header, values[index] ?? ''])
))

const jsonIds = trainers.map(trainer => trainer.id)
const csvIds = rows.map(row => row.id)
const duplicateIds = jsonIds.filter((id, index) => jsonIds.indexOf(id) !== index)
const idsSynchronized = (
  jsonIds.length === csvIds.length &&
  jsonIds.every(id => csvIds.includes(id))
)
const categoryCounts = new Map()
for (const row of rows) {
  categoryCounts.set(row.categoria, (categoryCounts.get(row.categoria) ?? 0) + 1)
}
const tierViolations = rows.filter(row => (
  !expectedRosterSize(row.tier_7a0, Number(row.qtd_pokemons))
))

console.log(`Registros: JSON=${trainers.length} CSV=${rows.length}`)
console.log(`IDs sincronizados: ${idsSynchronized}`)
console.log(`IDs duplicados: ${new Set(duplicateIds).size}`)
console.log('Categorias:')
for (const [category, count] of [...categoryCounts].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${category}: ${count}`)
}
console.log(`Violações de tamanho por tier: ${tierViolations.length}`)
for (const row of tierViolations) {
  console.log(`  ${row.id}: ${row.treinador} | ${row.tier_7a0} | ${row.qtd_pokemons} Pokémon`)
}

if (!idsSynchronized || duplicateIds.length > 0) process.exitCode = 1
