import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { POKEMON_DATASET } from './seed/trainers.ts'
import { EXPANDED_TRAINER_ROSTER } from './seed/expandedTrainers.ts'
import { RETIRED_TRAINERS } from './seed/retiredTrainers.ts'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const inspectionPath = path.join(
  projectRoot,
  'artifacts',
  'candidates',
  'candidatos_treinadores_todas_midias.inspect.ndjson',
)
const outputPath = path.join(projectRoot, 'supabase', 'seed.sql')

const sqlString = (value) => `'${String(value).replaceAll("'", "''")}'`
const sqlNullable = (value) => value == null ? 'null' : sqlString(value)
const sqlBoolean = (value) => value ? 'true' : 'false'
const sqlTextArray = (values) => `array[${values.map(sqlString).join(', ')}]::text[]`
const sqlJson = (value) => value == null
  ? 'null'
  : `${sqlString(JSON.stringify(value))}::jsonb`

const inspection = await readFile(inspectionPath, 'utf8')
const tableRecord = inspection
  .split(/\r?\n/)
  .filter(Boolean)
  .map((line) => JSON.parse(line))
  .find((entry) => entry.kind === 'table' && entry.sheet === 'Candidatos')

if (!tableRecord) throw new Error('Tabela Candidatos não encontrada no arquivo de inspeção.')

const candidates = tableRecord.values.slice(5).map(([media, content, moment, name]) => ({
  media,
  content,
  moment,
  name,
}))

const trainers = [...POKEMON_DATASET, ...EXPANDED_TRAINER_ROSTER]
const statements = [
  '-- Gerado por tools/database/generate_seed.mjs. Não editar manualmente.',
  'begin;',
]

for (let offset = 0; offset < candidates.length; offset += 200) {
  const batch = candidates.slice(offset, offset + 200)
  statements.push([
    'insert into public.trainer_candidates (media, content, moment, name, status)',
    'values',
    batch.map((row) => `  (${sqlString(row.media)}, ${sqlString(row.content)}, ${sqlString(row.moment)}, ${sqlString(row.name)}, 'candidate')`).join(',\n'),
    'on conflict (media, content, moment, name) do nothing;',
  ].join('\n'))
}

for (const trainer of trainers) {
  const retiredNote = RETIRED_TRAINERS[trainer.id]
  const status = sqlString(retiredNote ? 'rejected' : 'approved')
  statements.push([
    'insert into public.trainer_candidates',
    '  (game_id, media, content, moment, name, title, generation, is_trainer_apex, status, notes)',
    'values',
    `  (${sqlString(trainer.id)}, 'Catálogo jogável', ${sqlString(`Geração ${trainer.generation}`)}, ${sqlString(trainer.momentName)}, ${sqlString(trainer.trainerName)}, ${sqlString(trainer.title)}, ${trainer.generation}, ${sqlBoolean(trainer.isTrainerApex)}, ${status}, ${sqlNullable(retiredNote)})`,
    'on conflict (game_id) do update set',
    '  moment = excluded.moment,',
    '  name = excluded.name,',
    '  title = excluded.title,',
    '  generation = excluded.generation,',
    '  is_trainer_apex = excluded.is_trainer_apex,',
    retiredNote ? '  status = excluded.status,\n  notes = excluded.notes;' : '  status = excluded.status;',
  ].join('\n'))

  trainer.roster.forEach((pokemon, index) => {
    statements.push([
      'insert into public.trainer_pokemon',
      '  (trainer_candidate_id, slot, pokedex_id, species, display_name, form, source_kind, rating, offense, defense, speed, types, roles, primary_role, sprite_url, trainer_key, is_apex, passive)',
      'select',
      `  id, ${index + 1}, ${pokemon.id}, ${sqlString(pokemon.species)}, ${sqlString(pokemon.name)}, null, 'canonical', ${pokemon.rating}, ${pokemon.offense}, ${pokemon.defense}, ${pokemon.speed}, ${sqlTextArray(pokemon.types)}, ${sqlTextArray(pokemon.roles)}, ${sqlString(pokemon.primaryRole)}, ${sqlString(pokemon.sprite)}, ${sqlNullable(pokemon.trainerId)}, ${sqlBoolean(pokemon.isApex)}, ${sqlJson(pokemon.passive)}`,
      'from public.trainer_candidates',
      `where game_id = ${sqlString(trainer.id)}`,
      'on conflict (trainer_candidate_id, slot) do update set',
      '  pokedex_id = excluded.pokedex_id,',
      '  species = excluded.species,',
      '  display_name = excluded.display_name,',
      '  rating = excluded.rating,',
      '  offense = excluded.offense,',
      '  defense = excluded.defense,',
      '  speed = excluded.speed,',
      '  types = excluded.types,',
      '  roles = excluded.roles,',
      '  primary_role = excluded.primary_role,',
      '  sprite_url = excluded.sprite_url,',
      '  trainer_key = excluded.trainer_key,',
      '  is_apex = excluded.is_apex,',
      '  passive = excluded.passive;',
    ].join('\n'))
  })
}

statements.push('commit;', '')
await writeFile(outputPath, statements.join('\n\n'), 'utf8')

console.log(JSON.stringify({
  outputPath,
  candidates: candidates.length,
  playableTrainers: trainers.filter((trainer) => !RETIRED_TRAINERS[trainer.id]).length,
  retiredTrainers: trainers.filter((trainer) => RETIRED_TRAINERS[trainer.id]).length,
  pokemon: trainers.reduce((total, trainer) => total + trainer.roster.length, 0),
}))

