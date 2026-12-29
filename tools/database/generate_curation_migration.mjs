import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { POKEMON_DATASET } from './seed/trainers.ts'
import { RETIRED_TRAINERS } from './seed/retiredTrainers.ts'

// Gera a migração do lote 1 a partir dos CSVs de curadoria. Só momentos APROVADO entram.
// Uso: node --experimental-strip-types tools/database/generate_curation_migration.mjs

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const dataDir = path.join(projectRoot, 'data', 'curation')
const outputPath = path.join(projectRoot, 'supabase', 'migrations', '202612290001_add_ash_rosters_batch_01.sql')
const BATCH = '1'
const TRAINER = 'Ash Ketchum'
const TRAINER_KEY = 'ash'
const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown'

// Momento curado -> candidato que já existe em trainer_candidates (content + moment).
const CANDIDATES = {
  ash_anime_kanto_indigo: { content: 'The Beginning', moment: 'Kanto e Liga Índigo', generation: 1 },
  ash_anime_orange_drake: { content: 'The Beginning', moment: 'Ilhas Laranja', generation: 1 },
  ash_anime_johto_gary: { content: 'Gold and Silver', moment: 'Johto e Conferência Prata', generation: 2 },
  ash_anime_hoenn_tyson: { content: 'Ruby and Sapphire', moment: 'Hoenn e Grande Festival', generation: 3 },
  ash_anime_frontier_brandon: { content: 'Ruby and Sapphire', moment: 'Battle Frontier de Kanto', generation: 3 },
  ash_anime_sinnoh_paul: { content: 'Diamond and Pearl', moment: 'Sinnoh, Grande Festival e Liga', generation: 4 },
  ash_anime_unova_cameron: { content: 'Black & White', moment: 'Unova e Liga Vertress', generation: 5 },
  ash_anime_kalos_alain: { content: 'XY', moment: 'Kalos e Liga Lumiose', generation: 6 },
  ash_anime_alola_gladion: { content: 'Sun & Moon', moment: 'Liga Manalo', generation: 7 },
  ash_anime_journeys_leon: { content: 'Journeys', moment: 'World Coronation Series', generation: 8, apex: true },
}

// Sprites de formas especiais; as demais usam o número da Pokédex.
const FORM_SPRITES = {
  'Greninja|Ash-Greninja': 10117,
  'Lycanroc|Dusk': 10152,
  'Lucario|Mega': 10059,
  'Gengar|Gigantamax': 10202,
  'Pikachu|Z-Move / G-Max': 25,
}

// Passivas do Ash antigo de Kanto, herdadas pelos mesmos Pokémon nos times curados.
const PASSIVES = Object.fromEntries(
  POKEMON_DATASET.find((trainer) => trainer.id === 'ash-kanto').roster
    .filter((pokemon) => pokemon.passive)
    .map((pokemon) => [pokemon.species, pokemon.passive]),
)

const parseCsv = (text) => {
  const rows = [[]]
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]
    if (quoted && char === '"' && text[i + 1] === '"') { field += '"'; i += 1 }
    else if (char === '"') quoted = !quoted
    else if (!quoted && char === ';') { rows.at(-1).push(field); field = '' }
    else if (!quoted && char === '\n') { rows.at(-1).push(field); field = ''; rows.push([]) }
    else if (quoted || char !== '\r') field += char
  }
  if (field || rows.at(-1).length) rows.at(-1).push(field)
  const [headers, ...data] = rows.filter((row) => row.length)
  return data.map((row) => Object.fromEntries(headers.map((header, i) => [header, row[i] ?? ''])))
}

const text = (value) => `'${String(value).replaceAll("'", "''")}'`
const nullable = (value) => value === '' ? 'null' : text(value)
const textArray = (value) => `array[${value.split('|').map(text).join(', ')}]::text[]`
const integer = (value) => {
  if (!/^\d+$/.test(value)) throw new Error(`Número inválido: ${value}`)
  return value
}

const progress = parseCsv(await readFile(path.join(dataDir, 'ash_roster_progress.csv'), 'utf8'))
const allSlots = parseCsv(await readFile(path.join(dataDir, 'ash_roster_slots.csv'), 'utf8'))
const moments = progress.filter((row) => row.batch === BATCH && row.status === 'APROVADO')
if (moments.length === 0) throw new Error('Nenhum momento APROVADO no lote.')

const ids = moments.map((row) => row.trainer_moment_id)
const slots = allSlots.filter((row) => ids.includes(row.trainer_moment_id))

const candidateValues = moments.map((row) => {
  const target = CANDIDATES[row.trainer_moment_id]
  if (!target) throw new Error(`Momento sem candidato mapeado: ${row.trainer_moment_id}`)
  return `  (${[
    text(row.trainer_moment_id), text(row.media), text(target.content), text(target.moment), text(TRAINER),
    text(row.battle), target.generation, target.apex ? 'true' : 'false', "'approved'",
    text(`${row.notes} Fonte: ${row.source_url}`),
  ].join(', ')})`
})

const slotValues = slots.map((row) => {
  const sprite = row.form ? FORM_SPRITES[`${row.species}|${row.form}`] : row.pokedex_id
  if (!sprite) throw new Error(`Forma sem sprite mapeado: ${row.species} ${row.form}`)
  return `  (${[
    text(row.trainer_moment_id), integer(row.slot), integer(row.pokedex_id), text(row.species), text(row.display_name),
    nullable(row.form), text(row.source_kind.toLowerCase()), integer(row.rating), integer(row.offense),
    integer(row.defense), integer(row.speed), textArray(row.types), textArray(row.roles), text(row.primary_role),
    text(`${SPRITES}/${sprite}.gif`), text(TRAINER_KEY), row.is_apex === 'true' ? 'true' : 'false', nullable(row.notes),
    PASSIVES[row.species] ? `${text(JSON.stringify(PASSIVES[row.species]))}::jsonb` : 'null::jsonb',
  ].join(', ')})`
})

const updates = (columns) => columns.map((column) => `  ${column} = excluded.${column}`).join(',\n')
const slotColumns = [
  'pokedex_id', 'species', 'display_name', 'form', 'source_kind', 'rating', 'offense', 'defense', 'speed',
  'types', 'roles', 'primary_role', 'sprite_url', 'trainer_key', 'is_apex', 'notes', 'passive',
]

const sql = `-- Gerado por tools/database/generate_curation_migration.mjs. Não editar manualmente.
-- Lote ${BATCH} da curadoria: ${moments.length} momentos de ${TRAINER}, ${slots.length} Pokémon.
-- Pode ser executada mais de uma vez. Não apaga registros.
-- Fora do lote, só aposenta (status rejected) os treinadores antigos que ele substitui.

begin;

insert into public.trainer_candidates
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

-- Treinadores antigos substituídos pelo lote: saem do jogo, mas os elencos ficam no banco.
update public.trainer_candidates as candidate
set status = 'rejected', notes = retired.notes
from (values
${Object.entries(RETIRED_TRAINERS).map(([id, note]) => `  (${text(id)}, ${text(note)})`).join(',\n')}
) as retired (game_id, notes)
where candidate.game_id = retired.game_id;

-- Conferência: desfaz tudo se algum elenco não ficar com o tamanho esperado.
do $$
declare
  mismatches text;
begin
  select string_agg(expected.game_id, ', ')
  into mismatches
  from (values
${moments.map((row) => `    (${text(row.trainer_moment_id)}, ${integer(row.roster_size)})`).join(',\n')}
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

await writeFile(outputPath, sql, 'utf8')
console.log(JSON.stringify({ outputPath, moments: moments.length, pokemon: slots.length, passives: slots.filter((row) => PASSIVES[row.species]).length }))
