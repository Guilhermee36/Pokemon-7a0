import fs from 'node:fs/promises'
import path from 'node:path'

const projectRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(.:)/, '$1')), '..', '..')
const progressPath = path.join(projectRoot, 'data', 'curation', 'ash_roster_progress.csv')
const slotsPath = path.join(projectRoot, 'data', 'curation', 'ash_roster_slots.csv')

const parseSemicolonCsv = text => {
  const rows = []
  let row = []
  let field = ''
  let quoted = false

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    const next = text[index + 1]
    if (quoted && char === '"' && next === '"') {
      field += '"'
      index += 1
    } else if (char === '"') {
      quoted = !quoted
    } else if (!quoted && char === ';') {
      row.push(field)
      field = ''
    } else if (!quoted && (char === '\n' || char === '\r')) {
      if (char === '\r' && next === '\n') index += 1
      row.push(field)
      if (row.some(value => value !== '')) rows.push(row)
      row = []
      field = ''
    } else {
      field += char
    }
  }
  if (field || row.length) {
    row.push(field)
    rows.push(row)
  }

  const [headers, ...data] = rows
  return data.map(values => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ''])))
}

const [progressText, slotsText] = await Promise.all([
  fs.readFile(progressPath, 'utf8'),
  fs.readFile(slotsPath, 'utf8'),
])
const progress = parseSemicolonCsv(progressText)
const slots = parseSemicolonCsv(slotsText)
const errors = []
const allowedStatuses = new Set(['PROPOSTO', 'APROVADO', 'REVISAR', 'REJEITADO'])
const allowedRules = new Set(['CANONICAL_FULL', 'CANONICAL_SHORT', 'CANONICAL_EXCEPTION', 'PROJECTED'])
const allowedRoles = new Set(['Ofensivo', 'Defensivo', 'Veloz', 'Suporte'])
const allowedSourceKinds = new Set(['CANONICAL', 'PROJECTED'])
const allowedCanonicalStatuses = new Set(['CONFIRMED', 'INFERRED', 'PROJECTED'])

const duplicateMomentIds = progress
  .map(row => row.trainer_moment_id)
  .filter((id, index, all) => all.indexOf(id) !== index)
if (duplicateMomentIds.length) errors.push(`IDs de momento duplicados: ${[...new Set(duplicateMomentIds)].join(', ')}`)

for (const moment of progress) {
  const id = moment.trainer_moment_id
  const momentSlots = slots.filter(row => row.trainer_moment_id === id)
  const declaredSize = Number(moment.roster_size)
  if (!id) errors.push('Momento sem trainer_moment_id.')
  if (!allowedStatuses.has(moment.status)) errors.push(`${id}: status inválido ${moment.status}.`)
  if (!allowedRules.has(moment.rule)) errors.push(`${id}: regra inválida ${moment.rule}.`)
  if (!/^https?:\/\//.test(moment.source_url)) errors.push(`${id}: fonte principal ausente ou inválida.`)
  if (declaredSize !== momentSlots.length) errors.push(`${id}: roster_size=${declaredSize}, mas há ${momentSlots.length} slots.`)
  if (momentSlots.length < 3 && moment.rule !== 'CANONICAL_EXCEPTION') errors.push(`${id}: menos de três slots sem CANONICAL_EXCEPTION.`)
  if (momentSlots.length < 3 && !moment.notes.trim()) errors.push(`${id}: exceção curta sem justificativa.`)

  const expectedSlots = Array.from({ length: momentSlots.length }, (_, index) => index + 1)
  const actualSlots = momentSlots.map(row => Number(row.slot)).sort((a, b) => a - b)
  if (expectedSlots.join(',') !== actualSlots.join(',')) errors.push(`${id}: slots devem ser contínuos a partir de 1.`)

  const apexCount = momentSlots.filter(row => row.is_apex.toLowerCase() === 'true').length
  if (apexCount !== 1) errors.push(`${id}: deve existir exatamente um ás; encontrado ${apexCount}.`)

  for (const pokemon of momentSlots) {
    const label = `${id}/slot ${pokemon.slot}/${pokemon.species}`
    const offense = Number(pokemon.offense)
    const defense = Number(pokemon.defense)
    const speed = Number(pokemon.speed)
    const bonus = Number(pokemon.performance_bonus)
    const rating = Number(pokemon.rating)
    const numericValues = [offense, defense, speed, rating]
    if (numericValues.some(value => !Number.isInteger(value) || value < 0 || value > 99)) errors.push(`${label}: atributos e rating devem ser inteiros de 0 a 99.`)
    if (!Number.isInteger(bonus) || bonus < 0 || bonus > 5) errors.push(`${label}: bônus deve ser inteiro de 0 a 5.`)
    const expectedRating = Math.round(0.40 * offense + 0.35 * defense + 0.25 * speed) + bonus
    if (rating !== expectedRating) errors.push(`${label}: rating ${rating}; esperado ${expectedRating}.`)
    const roles = pokemon.roles.split('|').filter(Boolean)
    if (!roles.length || roles.some(role => !allowedRoles.has(role))) errors.push(`${label}: função inválida em ${pokemon.roles}.`)
    if (!roles.includes(pokemon.primary_role)) errors.push(`${label}: função principal não está em roles.`)
    if (!allowedSourceKinds.has(pokemon.source_kind)) errors.push(`${label}: source_kind inválido.`)
    if (!allowedCanonicalStatuses.has(pokemon.canonical_status)) errors.push(`${label}: canonical_status inválido.`)
    if (!/^https?:\/\//.test(pokemon.source_url)) errors.push(`${label}: fonte ausente ou inválida.`)
    if (!Number.isInteger(Number(pokemon.pokedex_id)) || Number(pokemon.pokedex_id) < 1) errors.push(`${label}: pokedex_id inválido.`)
  }
}

const orphanSlots = slots.filter(row => !progress.some(moment => moment.trainer_moment_id === row.trainer_moment_id))
if (orphanSlots.length) errors.push(`Há ${orphanSlots.length} slots sem momento correspondente.`)

if (errors.length) {
  console.error(`Curadoria inválida: ${errors.length} erro(s).`)
  for (const error of errors) console.error(`- ${error}`)
  process.exitCode = 1
} else {
  const batches = new Set(progress.map(row => row.batch)).size
  const approved = progress.filter(row => row.status === 'APROVADO').length
  console.log(`Curadoria válida: ${progress.length} momentos, ${slots.length} slots, ${batches} lote(s), ${approved} aprovado(s).`)
}

