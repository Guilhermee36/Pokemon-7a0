import fs from 'node:fs/promises'
import path from 'node:path'
import { SpreadsheetFile, Workbook } from 'file:///C:/Users/Guilherme/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs'

const projectRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(.:)/, '$1')), '..', '..')
const dataDir = path.join(projectRoot, 'data', 'curation')
const outputDir = path.join(projectRoot, 'outputs', 'ash-roster-curation-20261110')
const outputPath = path.join(outputDir, 'ash_ketchum_10_momentos_lote_01.xlsx')
const previewProgressPath = path.join(outputDir, 'preview_progresso.png')
const previewSlotsPath = path.join(outputDir, 'preview_slots.png')
const progressCsvPath = path.join(dataDir, 'ash_roster_progress.csv')
const slotsCsvPath = path.join(dataDir, 'ash_roster_slots.csv')

const moments = [
  { id: 'ash_anime_kanto_indigo', order: 1, title: 'Ash Ketchum — Liga Índigo', series: 'The Beginning', arc: 'Kanto e Liga Índigo', battle: 'Campanha da Conferência Índigo', status: 'APROVADO', source: 'https://bulbapedia.bulbagarden.net/wiki/Indigo_Plateau_Conference', notes: 'Capacidade de batalha no fim de Kanto. A desobediência de Charizard fica nas notas e não reduz seu potencial bruto.' },
  { id: 'ash_anime_orange_drake', order: 2, title: 'Ash Ketchum — Final das Ilhas Laranja', series: 'The Beginning', arc: 'Ilhas Laranja', battle: 'Final contra Drake em Pummelo', status: 'APROVADO', source: 'https://bulbapedia.bulbagarden.net/wiki/EP111', notes: 'Time exato da batalha de seis Pokémon contra Drake. A batalha termina em EP112.' },
  { id: 'ash_anime_johto_gary', order: 3, title: 'Ash Ketchum — Conferência Prata contra Gary', series: 'Gold and Silver', arc: 'Johto e Conferência Prata', battle: 'Oitavas contra Gary Oak', status: 'APROVADO', source: 'https://bulbapedia.bulbagarden.net/wiki/Silver_Conference', notes: 'Time exato usado no confronto completo contra Gary.' },
  { id: 'ash_anime_hoenn_tyson', order: 4, title: 'Ash Ketchum — Liga Hoenn contra Tyson', series: 'Ruby and Sapphire', arc: 'Hoenn e Liga Ever Grande', battle: 'Quartas de final contra Tyson', status: 'APROVADO', source: 'https://bulbapedia.bulbagarden.net/wiki/Ever_Grande_Conference', notes: 'Time regional completo usado na eliminação contra Tyson.' },
  { id: 'ash_anime_frontier_brandon', order: 5, title: 'Ash Ketchum — Final da Batalha da Fronteira', series: 'Ruby and Sapphire', arc: 'Battle Frontier de Kanto', battle: 'Terceiro confronto contra Brandon', status: 'APROVADO', source: 'https://bulbapedia.bulbagarden.net/wiki/AG190', notes: 'Batalha canônica 4 contra 4. Não completar artificialmente para seis.' },
  { id: 'ash_anime_sinnoh_paul', order: 6, title: 'Ash Ketchum — Liga Sinnoh contra Paul', series: 'Diamond and Pearl', arc: 'Liga Lily of the Valley', battle: 'Quartas de final contra Paul', status: 'APROVADO', source: 'https://bulbapedia.bulbagarden.net/wiki/DP186', notes: 'Time exato do confronto completo que encerra a rivalidade com Paul. A batalha continua em DP187 e termina em DP188.' },
  { id: 'ash_anime_unova_cameron', order: 7, title: 'Ash Ketchum — Liga Unova contra Cameron', series: 'Black & White', arc: 'Liga Vertress', battle: 'Quartas de final contra Cameron', status: 'APROVADO', source: 'https://bulbapedia.bulbagarden.net/wiki/BW107', notes: 'Time exato de seis Pokémon; Cameron entrou com apenas cinco. A batalha termina em BW108.' },
  { id: 'ash_anime_kalos_alain', order: 8, title: 'Ash Ketchum — Final da Liga Kalos', series: 'XY & XYZ', arc: 'Liga Lumiose', battle: 'Final contra Alain', status: 'APROVADO', source: 'https://bulbapedia.bulbagarden.net/wiki/XY130', notes: 'Ash-Greninja é tratado como forma do Greninja, não como espécie separada. A batalha termina em XY131.' },
  { id: 'ash_anime_alola_gladion', order: 9, title: 'Ash Ketchum — Final da Liga Manalo', series: 'Sun & Moon', arc: 'Liga Manalo', battle: 'Final contra Gladion', status: 'APROVADO', source: 'https://bulbapedia.bulbagarden.net/wiki/Manalo_Conference', notes: 'Final canônica 3 contra 3. Lycanroc Forma Crepúsculo decide o título.' },
  { id: 'ash_anime_journeys_leon', order: 10, title: 'Ash Ketchum — Final dos Oito Mestres', series: 'Journeys', arc: 'World Coronation Series', battle: 'Final mundial contra Leon', status: 'APROVADO', source: 'https://bulbapedia.bulbagarden.net/wiki/Masters_Eight_Tournament', notes: 'Time completo do título mundial. Formas especiais ficam no campo Forma.' },
]

const slots = []
const add = (momentId, species, pokedexId, form, rating, offense, defense, speed, types, roles, primaryRole, isApex, note = '') => {
  const momentSlots = slots.filter(row => row.moment_id === momentId)
  const baseScore = 0.40 * offense + 0.35 * defense + 0.25 * speed
  const performanceBonus = rating - Math.round(baseScore)
  if (performanceBonus < 0 || performanceBonus > 5) {
    throw new Error(`${momentId}/${species}: bônus ${performanceBonus} fora do intervalo 0–5`)
  }
  slots.push({
    moment_id: momentId,
    slot: momentSlots.length + 1,
    pokedex_id: pokedexId,
    species,
    form,
    display_name: form ? `${species} (${form})` : species,
    source_kind: 'CANONICAL',
    rating,
    offense,
    defense,
    speed,
    performance_bonus: performanceBonus,
    types,
    roles,
    primary_role: primaryRole,
    is_apex: isApex,
    canonical_status: 'CONFIRMED',
    notes: note,
  })
}

// 1. Kanto — baseline já aprovado.
add('ash_anime_kanto_indigo', 'Pikachu', 25, '', 84, 82, 70, 91, 'electric', 'Veloz|Ofensivo', 'Veloz', false)
add('ash_anime_kanto_indigo', 'Bulbasaur', 1, '', 80, 76, 80, 72, 'grass|poison', 'Suporte|Defensivo', 'Suporte', false)
add('ash_anime_kanto_indigo', 'Squirtle', 7, '', 79, 74, 82, 72, 'water', 'Defensivo|Suporte', 'Defensivo', false)
add('ash_anime_kanto_indigo', 'Charizard', 6, '', 89, 92, 84, 86, 'fire|flying', 'Ofensivo|Veloz', 'Ofensivo', true, 'Potencial alto, mas baixa confiabilidade em Kanto por desobediência.')
add('ash_anime_kanto_indigo', 'Kingler', 99, '', 82, 86, 78, 70, 'water', 'Ofensivo|Defensivo', 'Ofensivo', false)
add('ash_anime_kanto_indigo', 'Muk', 89, '', 78, 76, 88, 52, 'poison', 'Defensivo|Suporte', 'Defensivo', false)

// 2. Ilhas Laranja — final contra Drake.
add('ash_anime_orange_drake', 'Pikachu', 25, '', 86, 86, 73, 93, 'electric', 'Veloz|Ofensivo', 'Veloz', true, 'Vence Ditto e o duelo decisivo contra Dragonite.')
add('ash_anime_orange_drake', 'Bulbasaur', 1, '', 77, 77, 81, 72, 'grass|poison', 'Suporte|Defensivo', 'Suporte', false, 'Perde para Electabuzz.')
add('ash_anime_orange_drake', 'Squirtle', 7, '', 80, 77, 84, 74, 'water', 'Defensivo|Suporte', 'Defensivo', false, 'Vence Onix.')
add('ash_anime_orange_drake', 'Charizard', 6, '', 91, 94, 85, 89, 'fire|flying', 'Ofensivo|Veloz', 'Ofensivo', false, 'Vence Electabuzz. Já obedece a Ash.')
add('ash_anime_orange_drake', 'Tauros', 128, '', 83, 86, 80, 79, 'normal', 'Ofensivo|Veloz', 'Ofensivo', false, 'Vence Venusaur.')
add('ash_anime_orange_drake', 'Lapras', 131, '', 80, 80, 87, 68, 'water|ice', 'Suporte|Defensivo', 'Suporte', false, 'Nocaute duplo com Gengar.')

// 3. Johto — confronto completo contra Gary.
add('ash_anime_johto_gary', 'Tauros', 128, '', 84, 88, 81, 80, 'normal', 'Ofensivo|Veloz', 'Ofensivo', false, 'Perde para Nidoqueen.')
add('ash_anime_johto_gary', 'Heracross', 214, '', 86, 89, 83, 82, 'bug|fighting', 'Ofensivo|Defensivo', 'Ofensivo', false, 'Vence Magmar.')
add('ash_anime_johto_gary', 'Bayleef', 153, '', 79, 79, 85, 72, 'grass', 'Suporte|Defensivo', 'Suporte', false, 'Perde para Blastoise.')
add('ash_anime_johto_gary', 'Snorlax', 143, '', 87, 92, 98, 54, 'normal', 'Defensivo|Ofensivo', 'Defensivo', false, 'Vence Arcanine e Nidoqueen.')
add('ash_anime_johto_gary', 'Muk', 89, '', 77, 80, 91, 52, 'poison', 'Defensivo|Suporte', 'Defensivo', false, 'Perde para Scizor.')
add('ash_anime_johto_gary', 'Charizard', 6, '', 96, 96, 88, 91, 'fire|flying', 'Ofensivo|Veloz', 'Ofensivo', true, 'Ás do confronto. Vence Scizor, Golem e o duelo decisivo contra Blastoise.')

// 4. Hoenn — quartas contra Tyson.
add('ash_anime_hoenn_tyson', 'Pikachu', 25, '', 87, 90, 76, 94, 'electric', 'Veloz|Ofensivo', 'Veloz', true, 'Vence Metagross e perde o duelo final para Meowth.')
add('ash_anime_hoenn_tyson', 'Grovyle', 253, '', 83, 87, 74, 91, 'grass', 'Veloz|Ofensivo', 'Veloz', false, 'Perde para Metagross.')
add('ash_anime_hoenn_tyson', 'Swellow', 277, '', 88, 88, 76, 95, 'normal|flying', 'Veloz|Ofensivo', 'Veloz', false, 'Vence Hariyama e Donphan.')
add('ash_anime_hoenn_tyson', 'Corphish', 341, '', 81, 84, 81, 76, 'water', 'Ofensivo|Defensivo', 'Ofensivo', false, 'Perde para Hariyama.')
add('ash_anime_hoenn_tyson', 'Torkoal', 324, '', 79, 83, 88, 55, 'fire', 'Defensivo|Suporte', 'Defensivo', false, 'Vence Shiftry.')
add('ash_anime_hoenn_tyson', 'Glalie', 362, '', 85, 88, 84, 78, 'ice', 'Ofensivo|Defensivo', 'Ofensivo', false, 'Nocaute duplo com Sceptile.')

// 5. Battle Frontier — terceiro confronto contra Brandon.
add('ash_anime_frontier_brandon', 'Pikachu', 25, '', 92, 94, 80, 96, 'electric', 'Veloz|Ofensivo', 'Veloz', true, 'Vence o duelo decisivo contra Regice e garante o Símbolo da Bravura.')
add('ash_anime_frontier_brandon', 'Bulbasaur', 1, '', 84, 82, 86, 75, 'grass|poison', 'Suporte|Defensivo', 'Suporte', false, 'Vence Dusclops e tem nocaute duplo com Solrock.')
add('ash_anime_frontier_brandon', 'Squirtle', 7, '', 83, 81, 88, 76, 'water', 'Defensivo|Suporte', 'Defensivo', false, 'Vence Ninjask.')
add('ash_anime_frontier_brandon', 'Charizard', 6, '', 93, 97, 90, 92, 'fire|flying', 'Ofensivo|Veloz', 'Ofensivo', false, 'Perde para Dusclops. O rating alto reflete capacidade de batalha, não o resultado deste confronto.')

// 6. Sinnoh — quartas contra Paul.
add('ash_anime_sinnoh_paul', 'Pikachu', 25, '', 89, 92, 79, 96, 'electric', 'Veloz|Ofensivo', 'Veloz', false, 'Vence Froslass.')
add('ash_anime_sinnoh_paul', 'Infernape', 392, '', 96, 97, 85, 94, 'fire|fighting', 'Ofensivo|Veloz', 'Ofensivo', true, 'Ás narrativo. Vence Aggron, Ninjask e o duelo decisivo contra Electivire.')
add('ash_anime_sinnoh_paul', 'Torterra', 389, '', 82, 87, 92, 60, 'grass|ground', 'Defensivo|Ofensivo', 'Defensivo', false, 'Perde para Drapion.')
add('ash_anime_sinnoh_paul', 'Staraptor', 398, '', 86, 89, 77, 93, 'normal|flying', 'Veloz|Ofensivo', 'Veloz', false, 'Perde para Drapion.')
add('ash_anime_sinnoh_paul', 'Buizel', 418, '', 85, 87, 79, 88, 'water', 'Veloz|Ofensivo', 'Veloz', false, 'Vence Gastrodon.')
add('ash_anime_sinnoh_paul', 'Gliscor', 472, '', 89, 90, 88, 86, 'ground|flying', 'Defensivo|Veloz', 'Defensivo', false, 'Vence Drapion.')

// 7. Unova — quartas contra Cameron.
add('ash_anime_unova_cameron', 'Pikachu', 25, '', 90, 92, 79, 96, 'electric', 'Veloz|Ofensivo', 'Veloz', true, 'Vence Samurott e Swanna e perde o duelo final para Lucario.')
add('ash_anime_unova_cameron', 'Unfezant', 521, '', 81, 83, 72, 92, 'normal|flying', 'Veloz|Ofensivo', 'Veloz', false, 'Perde para Riolu.')
add('ash_anime_unova_cameron', 'Oshawott', 501, '', 78, 78, 76, 80, 'water', 'Ofensivo|Suporte', 'Ofensivo', false, 'Perde para Hydreigon.')
add('ash_anime_unova_cameron', 'Pignite', 499, '', 84, 88, 82, 73, 'fire|fighting', 'Ofensivo|Defensivo', 'Ofensivo', false, 'Vence Hydreigon e Ferrothorn.')
add('ash_anime_unova_cameron', 'Snivy', 495, '', 80, 80, 77, 86, 'grass', 'Veloz|Suporte', 'Veloz', false, 'Perde para Lucario.')
add('ash_anime_unova_cameron', 'Boldore', 525, '', 78, 85, 91, 50, 'rock', 'Defensivo|Ofensivo', 'Defensivo', false, 'Perde para Hydreigon.')

// 8. Kalos — final contra Alain.
add('ash_anime_kalos_alain', 'Pikachu', 25, '', 94, 95, 83, 98, 'electric', 'Veloz|Ofensivo', 'Veloz', false, 'Vence Tyranitar e Metagross.')
add('ash_anime_kalos_alain', 'Greninja', 658, 'Ash-Greninja', 95, 99, 86, 99, 'water|dark', 'Veloz|Ofensivo', 'Veloz', true, 'Vence Bisharp. Forma de sincronia usada no duelo final, perdido para Mega Charizard X.')
add('ash_anime_kalos_alain', 'Talonflame', 663, '', 88, 90, 78, 96, 'fire|flying', 'Veloz|Ofensivo', 'Veloz', false, 'Nocaute duplo com Unfezant.')
add('ash_anime_kalos_alain', 'Hawlucha', 701, '', 89, 92, 82, 91, 'fighting|flying', 'Ofensivo|Veloz', 'Ofensivo', false, 'Vence Weavile.')
add('ash_anime_kalos_alain', 'Goodra', 706, '', 86, 88, 99, 66, 'dragon', 'Defensivo|Suporte', 'Defensivo', false, 'Perde para Bisharp.')
add('ash_anime_kalos_alain', 'Noivern', 715, '', 87, 90, 78, 94, 'flying|dragon', 'Veloz|Ofensivo', 'Veloz', false, 'Perde para Weavile.')

// 9. Alola — final contra Gladion.
add('ash_anime_alola_gladion', 'Pikachu', 25, '', 95, 96, 86, 98, 'electric', 'Veloz|Ofensivo', 'Veloz', false, 'Vence Silvally e tem nocaute duplo com Zoroark.')
add('ash_anime_alola_gladion', 'Melmetal', 809, '', 91, 97, 99, 70, 'steel', 'Defensivo|Ofensivo', 'Defensivo', false, 'Perde para Silvally.')
add('ash_anime_alola_gladion', 'Lycanroc', 745, 'Dusk', 96, 98, 89, 96, 'rock', 'Ofensivo|Veloz', 'Ofensivo', true, 'Vence o duelo decisivo contra o Lycanroc de Gladion e conquista o título.')

// 10. Jornadas — final mundial contra Leon.
add('ash_anime_journeys_leon', 'Pikachu', 25, 'Z-Move / G-Max', 99, 99, 91, 99, 'electric', 'Veloz|Ofensivo', 'Veloz', true, 'Vence Cinderace e o duelo decisivo contra Charizard, conquistando o título mundial.')
add('ash_anime_journeys_leon', 'Dragonite', 149, '', 93, 95, 92, 87, 'dragon|flying', 'Ofensivo|Defensivo', 'Ofensivo', false, 'Vence Dragapult.')
add('ash_anime_journeys_leon', 'Gengar', 94, 'Gigantamax', 92, 96, 82, 97, 'ghost|poison', 'Ofensivo|Veloz', 'Ofensivo', false, 'Vence Inteleon.')
add('ash_anime_journeys_leon', 'Lucario', 448, 'Mega', 96, 99, 88, 98, 'fighting|steel', 'Ofensivo|Veloz', 'Ofensivo', false, 'Vence Mr. Rime.')
add('ash_anime_journeys_leon', "Sirfetch'd", 865, '', 89, 94, 93, 76, 'fighting', 'Ofensivo|Defensivo', 'Defensivo', false, 'Perde para Rillaboom.')
add('ash_anime_journeys_leon', 'Dracovish', 882, '', 91, 96, 91, 79, 'water|dragon', 'Ofensivo|Defensivo', 'Ofensivo', false, 'Vence Rillaboom.')

for (const moment of moments) {
  const count = slots.filter(row => row.moment_id === moment.id).length
  if (count < 3) throw new Error(`${moment.id}: somente ${count} Pokémon`)
  moment.roster_size = count
}

const csvEscape = value => {
  const text = String(value ?? '')
  return /[;"\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}
const toCsv = (headers, rows) => [headers.join(';'), ...rows.map(row => headers.map(header => csvEscape(row[header])).join(';'))].join('\n') + '\n'

const progressRows = moments.map(moment => ({
  batch: 1,
  order: moment.order,
  trainer_moment_id: moment.id,
  trainer_name: moment.title,
  media: 'Anime',
  series: moment.series,
  arc: moment.arc,
  battle: moment.battle,
  roster_size: moment.roster_size,
  status: moment.status,
  rule: moment.roster_size < 6 ? 'CANONICAL_SHORT' : 'CANONICAL_FULL',
  source_url: moment.source,
  notes: moment.notes,
}))

const slotRows = slots.map(row => {
  const moment = moments.find(item => item.id === row.moment_id)
  return {
    batch: 1,
    trainer_moment_id: row.moment_id,
    trainer_name: moment.title,
    slot: row.slot,
    pokedex_id: row.pokedex_id,
    species: row.species,
    form: row.form,
    display_name: row.display_name,
    source_kind: row.source_kind,
    rating: row.rating,
    offense: row.offense,
    defense: row.defense,
    speed: row.speed,
    performance_bonus: row.performance_bonus,
    types: row.types,
    roles: row.roles,
    primary_role: row.primary_role,
    is_apex: row.is_apex,
    canonical_status: row.canonical_status,
    source_url: moment.source,
    notes: row.notes,
  }
})

const progressHeaders = Object.keys(progressRows[0])
const slotHeaders = Object.keys(slotRows[0])
await fs.mkdir(dataDir, { recursive: true })
await fs.mkdir(outputDir, { recursive: true })
await fs.writeFile(progressCsvPath, toCsv(progressHeaders, progressRows), 'utf8')
await fs.writeFile(slotsCsvPath, toCsv(slotHeaders, slotRows), 'utf8')

const workbook = Workbook.create()
const progressSheet = workbook.worksheets.add('Progresso')
const slotsSheet = workbook.worksheets.add('Slots Pokémon')
const scaleSheet = workbook.worksheets.add('Escala e regras')

const titleStyle = { font: { name: 'Arial', size: 15, bold: true, color: '#1F1F1F' }, verticalAlignment: 'center' }
const headerStyle = { fill: '#8E2F27', font: { name: 'Arial', size: 10, bold: true, color: '#FFFFFF' }, horizontalAlignment: 'center', verticalAlignment: 'center' }

progressSheet.showGridLines = false
progressSheet.tabColor = '#8E2F27'
progressSheet.getRange('A2:M2').merge()
progressSheet.getRange('A2').values = [['Curadoria de times do Ash Ketchum — lote 01']]
progressSheet.getRange('A3:M3').merge()
progressSheet.getRange('A3').values = [['Dez momentos canônicos, todos aprovados.']]
progressSheet.getRange('A5:M5').values = [progressHeaders.map(header => ({
  batch: 'Lote', order: 'Ordem', trainer_moment_id: 'ID do momento', trainer_name: 'Treinador e momento', media: 'Mídia', series: 'Série', arc: 'Arco', battle: 'Batalha', roster_size: 'Tamanho', status: 'Status', rule: 'Regra', source_url: 'Fonte', notes: 'Notas'
}[header]))]
progressSheet.getRangeByIndexes(5, 0, progressRows.length, progressHeaders.length).values = progressRows.map(row => progressHeaders.map(header => row[header]))
const progressTable = progressSheet.tables.add(`A5:M${progressRows.length + 5}`, true, 'AshRosterProgressTable')
progressTable.style = 'TableStyleMedium2'
progressTable.showBandedRows = true
progressTable.showFilterButton = true
progressSheet.getRange('A2:M2').format = titleStyle
progressSheet.getRange('A3:M3').format = { font: { name: 'Arial', size: 10, italic: true, color: '#666666' } }
progressSheet.getRange('A5:M5').format = headerStyle
progressSheet.getRange(`A5:M${progressRows.length + 5}`).format.font = { name: 'Arial', size: 10 }
progressSheet.getRange(`A6:M${progressRows.length + 5}`).format.verticalAlignment = 'center'
progressSheet.getRange(`M6:M${progressRows.length + 5}`).format.wrapText = true
progressSheet.freezePanes.freezeRows(5)
progressSheet.freezePanes.freezeColumns(2)
for (const [column, width] of Object.entries({ A: 8, B: 8, C: 30, D: 43, E: 11, F: 24, G: 28, H: 35, I: 10, J: 13, K: 20, L: 72, M: 76 })) progressSheet.getRange(`${column}:${column}`).format.columnWidth = width
progressSheet.getRange(`J6:J${progressRows.length + 5}`).conditionalFormats.add('containsText', { text: 'PROPOSTO', format: { fill: '#FFF2CC', font: { color: '#7F6000', bold: true } } })
progressSheet.getRange(`J6:J${progressRows.length + 5}`).conditionalFormats.add('containsText', { text: 'APROVADO', format: { fill: '#E2F0D9', font: { color: '#375623', bold: true } } })

slotsSheet.showGridLines = false
slotsSheet.tabColor = '#C55A11'
slotsSheet.getRange('A2:V2').merge()
slotsSheet.getRange('A2').values = [['Slots de Pokémon — atributos e função tática']]
slotsSheet.getRange('A3:V3').merge()
slotsSheet.getRange('A3').values = [['Rating = arredondamento de 40% ataque + 35% defesa + 25% velocidade + bônus de desempenho canônico (0–5): 1 por nocaute, inclusive duplo, +1 por vencer o duelo decisivo. Kanto mantém os valores já aprovados.']]
const slotLabels = {
  batch: 'Lote', trainer_moment_id: 'ID do momento', trainer_name: 'Treinador e momento', slot: 'Slot', pokedex_id: 'Pokédex', species: 'Espécie', form: 'Forma', display_name: 'Nome exibido', source_kind: 'Origem', rating: 'Rating', offense: 'Ataque', defense: 'Defesa', speed: 'Velocidade', performance_bonus: 'Bônus', types: 'Tipos', roles: 'Funções', primary_role: 'Função principal', is_apex: 'Ás', canonical_status: 'Status canônico', source_url: 'Fonte', notes: 'Notas'
}
slotsSheet.getRange('A5:U5').values = [slotHeaders.map(header => slotLabels[header])]
slotsSheet.getRangeByIndexes(5, 0, slotRows.length, slotHeaders.length).values = slotRows.map(row => slotHeaders.map(header => row[header]))
const slotsTable = slotsSheet.tables.add(`A5:U${slotRows.length + 5}`, true, 'AshRosterSlotsTable')
slotsTable.style = 'TableStyleMedium9'
slotsTable.showBandedRows = true
slotsTable.showFilterButton = true
slotsSheet.getRange('A2:U2').format = titleStyle
slotsSheet.getRange('A3:U3').format = { font: { name: 'Arial', size: 10, italic: true, color: '#666666' } }
slotsSheet.getRange('A5:U5').format = headerStyle
slotsSheet.getRange(`A5:U${slotRows.length + 5}`).format.font = { name: 'Arial', size: 10 }
slotsSheet.getRange(`A6:U${slotRows.length + 5}`).format.verticalAlignment = 'center'
slotsSheet.getRange(`U6:U${slotRows.length + 5}`).format.wrapText = true
slotsSheet.freezePanes.freezeRows(5)
slotsSheet.freezePanes.freezeColumns(4)
for (const [column, width] of Object.entries({ A: 7, B: 29, C: 42, D: 7, E: 9, F: 17, G: 17, H: 25, I: 13, J: 9, K: 9, L: 9, M: 11, N: 8, O: 18, P: 24, Q: 18, R: 8, S: 18, T: 68, U: 68 })) slotsSheet.getRange(`${column}:${column}`).format.columnWidth = width
slotsSheet.getRange(`J6:J${slotRows.length + 5}`).conditionalFormats.add('colorScale', { colors: ['#FEE2E2', '#FEF3C7', '#DCFCE7'], thresholds: ['min', { type: 'percentile', value: 50 }, 'max'] })
slotsSheet.getRange(`R6:R${slotRows.length + 5}`).conditionalFormats.add('cellIs', { operator: 'equal', formula: 1, format: { fill: '#FCE4D6', font: { color: '#9C0006', bold: true } } })

scaleSheet.showGridLines = false
scaleSheet.tabColor = '#6B7280'
scaleSheet.getRange('A2:D2').merge()
scaleSheet.getRange('A2').values = [['Escala de rating e regras de curadoria']]
scaleSheet.getRange('A4:D4').values = [['Faixa', 'Interpretação', 'Regra', 'Observação']]
scaleSheet.getRange('A5:D10').values = [
  ['60–69', 'Em desenvolvimento', 'Rating bruto', 'Ainda inconsistente em nível de torneio.'],
  ['70–79', 'Competitivo regional', 'Rating bruto', 'Consegue contribuir em confrontos regionais.'],
  ['80–86', 'Nível de Liga', 'Rating bruto', 'Pokémon confiável em fases de Liga.'],
  ['87–92', 'Elite regional', 'Rating bruto', 'Decide batalhas contra rivais e líderes fortes.'],
  ['93–96', 'Nível de campeão', 'Rating bruto', 'Desempenho de topo regional ou nacional.'],
  ['97–99', 'Mundial / ápice', 'Rating bruto', 'Capaz de decidir confrontos entre campeões.'],
]
scaleSheet.getRange('A13:B13').values = [['Regra', 'Definição']]
scaleSheet.getRange('A14:B19').values = [
  ['Mínimo', 'Usar pelo menos três Pokémon por momento, salvo evidência canônica de apenas um ou dois.'],
  ['Time curto', 'Batalhas canônicas 3v3 ou 4v4 permanecem curtas; não completar artificialmente para seis.'],
  ['Momento', 'Não incluir Pokémon obtidos apenas depois do momento selecionado.'],
  ['Duplicidade', 'O mesmo Pokémon pode reaparecer em momentos diferentes com rating atualizado.'],
  ['Projeção', 'Pokémon projetado deve ficar separado de Pokémon confirmado pelo cânone.'],
  ['Aprovação', 'Somente momentos aprovados devem virar SQL.'],
]
scaleSheet.getRange('A2:D2').format = titleStyle
scaleSheet.getRange('A4:D4').format = headerStyle
scaleSheet.getRange('A13:B13').format = headerStyle
scaleSheet.getRange('A5:D10').format.font = { name: 'Arial', size: 10 }
scaleSheet.getRange('A14:B19').format.font = { name: 'Arial', size: 10 }
scaleSheet.getRange('A5:D10').format.verticalAlignment = 'center'
scaleSheet.getRange('A14:B19').format.verticalAlignment = 'center'
scaleSheet.getRange('B5:D10').format.wrapText = true
scaleSheet.getRange('B14:B19').format.wrapText = true
scaleSheet.getRange('A:A').format.columnWidth = 18
scaleSheet.getRange('B:B').format.columnWidth = 34
scaleSheet.getRange('C:C').format.columnWidth = 21
scaleSheet.getRange('D:D').format.columnWidth = 58
scaleSheet.freezePanes.freezeRows(4)

workbook.recalculate()
const progressPreview = await workbook.render({ sheetName: 'Progresso', range: 'A1:M15', scale: 1.1, format: 'png' })
await fs.writeFile(previewProgressPath, new Uint8Array(await progressPreview.arrayBuffer()))
const slotsPreview = await workbook.render({ sheetName: 'Slots Pokémon', range: 'A1:U22', scale: 0.8, format: 'png' })
await fs.writeFile(previewSlotsPath, new Uint8Array(await slotsPreview.arrayBuffer()))
const exported = await SpreadsheetFile.exportXlsx(workbook)
await exported.save(outputPath)

const progressInspection = await workbook.inspect({ kind: 'table', range: 'Progresso!A1:M15', include: 'values,formulas', tableMaxRows: 15, tableMaxCols: 13, maxChars: 8000 })
const slotsInspection = await workbook.inspect({ kind: 'table', range: 'Slots Pokémon!A1:U15', include: 'values,formulas', tableMaxRows: 15, tableMaxCols: 21, maxChars: 10000 })
const errors = await workbook.inspect({ kind: 'match', searchTerm: '#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!', options: { useRegex: true, maxResults: 100 }, summary: 'final formula error scan' })

console.log(JSON.stringify({ outputPath, progressCsvPath, slotsCsvPath, moments: moments.length, slots: slots.length }))
console.log(progressInspection.ndjson)
console.log(slotsInspection.ndjson)
console.log(errors.ndjson)
