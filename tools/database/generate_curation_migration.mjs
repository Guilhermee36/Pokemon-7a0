import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  candidateKey, loadBatches, loadCandidates, loadCuration, loadFormSprites, loadStaticSprites, migrationsDir,
} from './lib/curation.mjs'
import { POKEMON_DATASET } from './seed/trainers.ts'
import { EXPANDED_TRAINER_ROSTER } from './seed/expandedTrainers.ts'
import { RETIRED_TRAINERS } from './seed/retiredTrainers.ts'

// Gera a migração de um lote de curadoria. Só momentos APROVADO entram.
// Uso: node --experimental-strip-types tools/database/generate_curation_migration.mjs --batch 1

const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other'
const ROLES = ['Ofensivo', 'Defensivo', 'Veloz', 'Suporte']

const batchArgument = process.argv.indexOf('--batch')
const batchNumber = Number(process.argv[batchArgument + 1])
if (batchArgument === -1 || !Number.isInteger(batchNumber) || batchNumber < 1) {
  throw new Error('Informe o lote. Exemplo: node --experimental-strip-types tools/database/generate_curation_migration.mjs --batch 1')
}

const [batches, curation, knownCandidates, formSprites, staticSprites] = await Promise.all([
  loadBatches(), loadCuration(), loadCandidates(), loadFormSprites(), loadStaticSprites(),
])
const batch = batches.find((entry) => entry.batch === batchNumber)
if (!batch) {
  throw new Error(`Crie tools/database/batches/lote-${String(batchNumber).padStart(2, '0')}.json antes de gerar o lote.`)
}

const batchMoments = curation.progress.filter((row) => Number(row.batch) === batchNumber)
const moments = batchMoments.filter((row) => row.status === 'APROVADO')
if (moments.length === 0) throw new Error(`Nenhum momento APROVADO no lote ${batchNumber}.`)

const errors = []
const text = (value) => `'${String(value).replaceAll("'", "''")}'`
const nullable = (value) => value === '' ? 'null' : text(value)
const textArray = (values) => `array[${values.map(text).join(', ')}]::text[]`
const list = (value) => value.split('|').filter(Boolean)
const integer = (value, min, max, label) => {
  if (!/^\d+$/.test(value) || Number(value) < min || Number(value) > max) {
    errors.push(`${label}: "${value}" deveria ser um inteiro de ${min} a ${max}.`)
  }
  return value
}

// Cada candidato do banco guarda um único elenco. Dois momentos no mesmo candidato se sobrescreveriam.
const knownKeys = new Set(knownCandidates.map(candidateKey))
const candidateOwners = new Map()
const momentTargets = new Map()
for (const entry of batches) {
  for (const [id, target] of Object.entries(entry.moments)) {
    const row = curation.progress.find((moment) => moment.trainer_moment_id === id)
    const candidate = { media: row?.media, ...target }
    const key = candidateKey(candidate)
    if (candidateOwners.has(key)) errors.push(`${id} e ${candidateOwners.get(key)} usam o mesmo candidato: ${key}.`)
    candidateOwners.set(key, id)
    if (momentTargets.has(id)) errors.push(`${id}: mapeado em mais de um lote.`)
    momentTargets.set(id, candidate)
  }
}

// Passivas de um elenco antigo, herdadas pelas mesmas espécies nos times curados do lote.
const passives = {}
if (batch.inheritPassivesFrom) {
  const source = [...POKEMON_DATASET, ...EXPANDED_TRAINER_ROSTER].find((trainer) => trainer.id === batch.inheritPassivesFrom)
  if (!source) errors.push(`inheritPassivesFrom: ${batch.inheritPassivesFrom} não existe no seed.`)
  for (const pokemon of source?.roster ?? []) {
    if (pokemon.passive) passives[pokemon.species] = pokemon.passive
  }
}

const candidateValues = []
const slotValues = []
for (const row of moments) {
  const id = row.trainer_moment_id
  const target = batch.moments[id] && momentTargets.get(id)
  if (!target) {
    errors.push(`${id}: falta a ligação com o candidato no mapa do lote.`)
    continue
  }
  if (!knownKeys.has(candidateKey(target)) && !target.newCandidate) {
    errors.push(`${id}: candidato inexistente (${candidateKey(target)}). Corrija o texto ou marque "newCandidate": true.`)
  }
  if (curation.progress.filter((moment) => moment.trainer_moment_id === id).length > 1) {
    errors.push(`${id}: aparece mais de uma vez nos CSVs de progresso.`)
  }
  integer(String(target.generation), 1, 99, `${id}/generation`)
  if (!target.trainerKey) errors.push(`${id}: falta trainerKey no mapa do lote.`)

  candidateValues.push(`  (${[
    text(id), text(target.media), text(target.content), text(target.moment), text(target.name),
    text(row.battle), target.generation, target.apex ? 'true' : 'false', "'approved'",
    text(`${row.notes} Fonte: ${row.source_url}`.trim()),
  ].join(', ')})`)

  const slots = curation.slots.filter((slot) => slot.trainer_moment_id === id)
  if (slots.length !== Number(row.roster_size)) {
    errors.push(`${id}: roster_size=${row.roster_size}, mas há ${slots.length} slots.`)
  }
  for (const slot of slots) {
    const label = `${id}/slot ${slot.slot}/${slot.species}`
    const sprite = slot.form ? formSprites[`${slot.species}|${slot.form}`] : slot.pokedex_id
    if (!sprite) errors.push(`${label}: adicione "${slot.species}|${slot.form}" em form_sprites.json.`)
    const types = list(slot.types)
    const roles = list(slot.roles)
    if (types.length < 1 || types.length > 2) errors.push(`${label}: use um ou dois tipos.`)
    if (!roles.includes(slot.primary_role) || roles.some((role) => !ROLES.includes(role))) {
      errors.push(`${label}: funções inválidas (${slot.roles}; principal ${slot.primary_role}).`)
    }
    const stat = (column) => integer(slot[column], 1, 99, `${label}/${column}`)
    slotValues.push(`  (${[
      text(id), integer(slot.slot, 1, 6, `${label}/slot`), integer(slot.pokedex_id, 1, 9999, `${label}/pokedex_id`),
      text(slot.species), text(slot.display_name), nullable(slot.form), text(slot.source_kind.toLowerCase()),
      stat('rating'), stat('offense'), stat('defense'), stat('speed'), textArray(types), textArray(roles),
      text(slot.primary_role), text(`${SPRITES}/${staticSprites.has(Number(sprite)) ? `home/${sprite}.png` : `showdown/${sprite}.gif`}`), text(target.trainerKey),
      slot.is_apex.toLowerCase() === 'true' ? 'true' : 'false', nullable(slot.notes),
      passives[slot.species] ? `${text(JSON.stringify(passives[slot.species]))}::jsonb` : 'null::jsonb',
    ].join(', ')})`)
  }
}

// Candidato que já está no banco com outro nome: muda o nome antes, para não criar uma segunda linha.
const renames = moments.map((row) => momentTargets.get(row.trainer_moment_id)).filter((target) => target?.renamedFrom)
const renaming = renames.length === 0 ? '' : `-- O jogo reconhece o treinador pelo nome. Estes candidatos passam a usar o nome que já está no jogo.
update public.trainer_candidates as candidate
set name = renamed.name
from (values
${renames.map((target) => `  (${[target.media, target.content, target.moment, target.renamedFrom, target.name].map(text).join(', ')})`).join(',\n')}
) as renamed (media, content, moment, old_name, name)
where (candidate.media, candidate.content, candidate.moment, candidate.name)
  = (renamed.media, renamed.content, renamed.moment, renamed.old_name);

`

const replaces = batch.replaces ?? []
for (const id of replaces) {
  if (!RETIRED_TRAINERS[id]) errors.push(`${id}: explique a troca em seed/retiredTrainers.ts.`)
}

if (errors.length > 0) {
  console.error(`Lote ${batchNumber} não gerado: ${errors.length} erro(s).`)
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}

const updates = (columns) => columns.map((column) => `  ${column} = excluded.${column}`).join(',\n')
const slotColumns = [
  'pokedex_id', 'species', 'display_name', 'form', 'source_kind', 'rating', 'offense', 'defense', 'speed',
  'types', 'roles', 'primary_role', 'sprite_url', 'trainer_key', 'is_apex', 'notes', 'passive',
]

const replacement = replaces.length === 0 ? '' : `
-- Versões antigas trocadas por este lote. Saem do jogo, mas o registro e o elenco continuam no banco.
update public.trainer_candidates as candidate
set status = 'rejected', notes = retired.notes
from (values
${replaces.map((id) => `  (${text(id)}, ${text(RETIRED_TRAINERS[id])})`).join(',\n')}
) as retired (game_id, notes)
where candidate.game_id = retired.game_id;
`

const sql = `-- Gerado por tools/database/generate_curation_migration.mjs. Não editar manualmente.
-- Lote ${batchNumber} da curadoria: ${batch.description}, ${slotValues.length} Pokémon.
-- Pode ser executada mais de uma vez. Não apaga nenhum registro.
${replaces.length === 0
    ? '-- Não altera registros fora do lote.'
    : `-- Fora do lote, só muda status e notas das versões substituídas: ${replaces.join(', ')}.`}

begin;

${renaming}insert into public.trainer_candidates
  (game_id, media, content, moment, name, title, generation, is_trainer_apex, status, notes)
values
${candidateValues.join(',\n')}
on conflict (media, content, moment, name) do update set
${updates(['game_id', 'title', 'generation', 'is_trainer_apex', 'status', 'notes'])};

insert into public.trainer_pokemon
  (trainer_candidate_id, slot, ${slotColumns.join(', ')})
select
  candidate.id, roster.slot, ${slotColumns.map((column) => `roster.${column}`).join(', ')}
from (values
${slotValues.join(',\n')}
) as roster (game_id, slot, ${slotColumns.join(', ')})
join public.trainer_candidates as candidate on candidate.game_id = roster.game_id
on conflict (trainer_candidate_id, slot) do update set
${updates(slotColumns)};
${replacement}
-- Conferência: desfaz tudo se algum elenco não ficar com o tamanho esperado.
do $$
declare
  mismatches text;
begin
  select string_agg(expected.game_id, ', ')
  into mismatches
  from (values
${moments.map((row) => `    (${text(row.trainer_moment_id)}, ${row.roster_size})`).join(',\n')}
  ) as expected (game_id, roster_size)
  where expected.roster_size <> (
    select count(*)
    from public.trainer_pokemon as pokemon
    join public.trainer_candidates as candidate on candidate.id = pokemon.trainer_candidate_id
    where candidate.game_id = expected.game_id
  );

  if mismatches is not null then
    raise exception 'Elencos com tamanho inesperado: %', mismatches;
  end if;
end;
$$;

commit;
`

const outputPath = path.join(migrationsDir, batch.migration)
await writeFile(outputPath, sql, 'utf8')
console.log(JSON.stringify({
  outputPath,
  moments: moments.length,
  pokemon: slotValues.length,
  replaced: replaces,
  passives: slotValues.filter((value) => value.endsWith('::jsonb)') && !value.endsWith('null::jsonb)')).length,
  skipped: batchMoments.filter((row) => row.status !== 'APROVADO').map((row) => row.trainer_moment_id),
}))
