import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { FORMATIONS } from '../../app/src/types/game.ts'
import { getOpponentPoolForRound, getTrainerKey } from '../../app/src/data/trainerRegistry.ts'
import { getArena, getArenaPoints } from '../../app/src/engine/arena.ts'
import { simulateDuel } from '../../app/src/engine/battle.ts'
import { createCampaign, getAutoLineup, playRound } from '../../app/src/engine/campaign.ts'
import { DIFFICULTY_CONFIG, SUPPORT_CONFIG } from '../../app/src/engine/config.ts'
import * as draft from '../../app/src/engine/draft.ts'
import { createSeededRng } from '../../app/src/engine/rng.ts'
import { loadBatches, loadCuration } from '../database/lib/curation.mjs'
import { EXPANDED_TRAINER_ROSTER } from '../database/seed/expandedTrainers.ts'
import { RETIRED_TRAINERS } from '../database/seed/retiredTrainers.ts'
import { POKEMON_DATASET } from '../database/seed/trainers.ts'

// Mede o balanceamento com o motor do jogo e o catálogo local (seed + lotes APROVADO). Não acessa o banco.
// Confere: chance de título, diferença entre formações, repetição de treinadores no draft e adversários por faixa.
// Cada um dos quatro casos (escalação x modo) roda em uma thread própria; o resultado não depende disso.
// Uso: node --experimental-strip-types tools/balance/simulate_titles.mjs [campanhas] [semente] [ajustes em JSON]
// Ajustes: '{"dificil":{"playerBonus":-4}}' troca valores de DIFFICULTY_CONFIG só nesta execução.
// A chave "suporte" faz o mesmo com SUPPORT_CONFIG.

/** Metas do jogo. Para mudar a dificuldade, troque a meta aqui e ajuste `playerBonus` em engine/config.ts. */
const GOALS = {
  /** Medida com quem escala os melhores ratings, em cada modo. */
  titles: { facil: 25, medio: 12, dificil: 5 },
  titleTolerance: 3,
  /** Taxa da melhor formação dividida pela da pior. */
  maxFormationRatio: 1.5,
  /** Fatia máxima dos sorteios do draft para um treinador, em %. */
  maxTrainerShare: 10,
  minOpponentsPerTier: 8,
}

const runs = Number(process.argv[2] ?? 2000)
const seed = process.argv[3] ?? 'titulos'
for (const [name, values] of Object.entries(JSON.parse(process.argv[4] ?? '{}'))) {
  Object.assign(name === 'suporte' ? SUPPORT_CONFIG : DIFFICULTY_CONFIG[name], values)
}

async function loadCatalog() {
  const seedTrainers = [...POKEMON_DATASET, ...EXPANDED_TRAINER_ROSTER]
  const passives = Object.fromEntries(POKEMON_DATASET.find((trainer) => trainer.id === 'ash-kanto').roster
    .map((pokemon) => [pokemon.species, pokemon.passive]))
  const { progress, slots } = await loadCuration()
  // O nome que vai para o banco é o do mapa do lote; o do CSV é o reserva.
  const batchMoments = Object.assign({}, ...(await loadBatches()).map((batch) => batch.moments))
  const curated = progress.filter((row) => row.status === 'APROVADO').map((row) => ({
    id: row.trainer_moment_id,
    trainerName: batchMoments[row.trainer_moment_id]?.name ?? row.trainer_name.split(' — ')[0],
    roster: slots.filter((slot) => slot.trainer_moment_id === row.trainer_moment_id).map((slot) => ({
      id: Number(slot.pokedex_id),
      species: slot.species,
      name: slot.display_name,
      rating: Number(slot.rating),
      offense: Number(slot.offense),
      defense: Number(slot.defense),
      speed: Number(slot.speed),
      types: slot.types.split('|'),
      roles: slot.roles.split('|'),
      primaryRole: slot.primary_role,
      passive: row.batch === '1' ? passives[slot.species] : undefined,
    })),
  }))
  return [...seedTrainers.filter((trainer) => !RETIRED_TRAINERS[trainer.id]), ...curated]
}

/** Draft de quem busca os melhores ratings na função certa e troca elencos fracos. */
function draftTeam(catalog, formation, runSeed, rng, onDraw) {
  let state = draft.startDraft(catalog, formation, runSeed)
  let seenDraws = 0
  for (let step = 0; step < 1000 && !draft.isDraftComplete(state); step += 1) {
    if (state.draws > seenDraws) { onDraw(state.current); seenDraws = state.draws }
    if (draft.isDraftStuck(state, catalog)) { state = draft.forceDraw(state, catalog); continue }
    const options = draft.getRosterCandidates(state.current).flatMap((pokemon) => formation.slots
      .map((role, slot) => ({ pokemon, slot, value: pokemon.rating + (pokemon.primaryRole === role ? 8 : 0) }))
      .filter(({ slot }) => draft.placePokemon(state.team, formation, slot, pokemon).ok))
      .sort((a, b) => b.value - a.value)
    const isWeak = options.every(({ pokemon }) => pokemon.rating < 86)
    if (isWeak && draft.canRerollTrainer(state, catalog)) { state = draft.rerollTrainer(state, catalog); continue }
    if (options.length > 0) {
      state = draft.pickPokemon(state, catalog, options[0].pokemon, options[0].slot).state
      continue
    }
    if (draft.canRerollMoment(state, catalog)) { state = draft.rerollMoment(state, catalog); continue }
    // Só cabe abrindo espaço: faz uma mudança de lugar ao acaso e tenta de novo.
    const moves = formation.slots.flatMap((_, from) => formation.slots
      .map((__, to) => (state.team[to] ? { ok: false } : draft.movePokemon(state.team, formation, from, to)))
      .filter((change) => change.ok))
    if (moves.length === 0) return null
    state = { ...state, team: moves[Math.floor(rng() * moves.length)].team }
  }
  return draft.isDraftComplete(state) ? state : null
}

/** Escalação de quem lê o elenco adversário e a arena: os 3 com maior chance média. */
function readOpponent(campaign, { slotsCount, opponent, arenaId }) {
  if (slotsCount === campaign.team.length) return getAutoLineup(campaign.team, slotsCount)
  const chances = campaign.team.map((pokemon, slot) => opponent.roster.reduce((sum, rival) => (
    sum + simulateDuel(pokemon, rival, campaign.formation.slots[slot], rival.primaryRole, 0, 0, 0, 0, 0, 0, undefined, 0,
      getArenaPoints(pokemon, getArena(arenaId)) - getArenaPoints(rival, getArena(arenaId))).playerProb
  ), 0))
  return campaign.team.map((_, slot) => slot).sort((a, b) => chances[b] - chances[a]).slice(0, slotsCount)
}

const GOAL_LINEUP = 'melhores ratings'
const LINEUPS = {
  [GOAL_LINEUP]: (campaign, round) => getAutoLineup(campaign.team, round.slotsCount),
  'lê o adversário': readOpponent,
}

const percent = (part, total) => 100 * part / total
const show = (value) => `${value.toFixed(1).padStart(4)}%`
const check = (ok) => (ok ? 'ok' : 'FORA DA META')

const catalog = await loadCatalog()
const difficulties = Object.keys(DIFFICULTY_CONFIG)
const draws = new Map()
let totalDraws = 0
let failedDrafts = 0
let campaigns = 0
let repeatedOpponents = 0
const countDraw = (moment) => {
  totalDraws += 1
  draws.set(getTrainerKey(moment), (draws.get(getTrainerKey(moment)) ?? 0) + 1)
}

/** Joga `runs` campanhas, com as formações em rodízio, e conta os títulos de cada uma. */
function simulate(lineupName, mode, difficulty) {
  const rng = createSeededRng(`${seed}:${lineupName}:${mode}:${difficulty}`)
  const tally = FORMATIONS.map(() => ({ titles: 0, played: 0 }))
  for (let run = 0; run < runs; run += 1) {
    const index = run % FORMATIONS.length
    const team = draftTeam(catalog, FORMATIONS[index], `${seed}:${run}`, rng, countDraw)
    if (!team) { failedDrafts += 1; continue }
    let campaign = createCampaign({ ...team, trainers: catalog, difficulty, mode }, rng)
    campaigns += 1
    if (new Set(campaign.rounds.map(({ opponent }) => getTrainerKey(opponent))).size < campaign.rounds.length) repeatedOpponents += 1
    while (campaign.status === 'em-andamento') {
      campaign = playRound(campaign, LINEUPS[lineupName](campaign, campaign.rounds[campaign.currentRound]), rng)
    }
    tally[index].played += 1
    if (campaign.status === 'campeao') tally[index].titles += 1
  }
  return tally
}

// Nas threads auxiliares: joga um caso, devolve as contagens e termina.
if (!isMainThread) {
  const { lineupName, mode } = workerData
  const tallies = Object.fromEntries(difficulties.map((difficulty) => [difficulty, simulate(lineupName, mode, difficulty)]))
  parentPort.postMessage({ tallies, draws, totalDraws, failedDrafts, campaigns, repeatedOpponents })
  // O resto do arquivo é só do programa principal.
  await new Promise((resolve) => { setImmediate(resolve) })
  process.exit()
}

const runCase = (lineupName, mode) => new Promise((resolve, reject) => {
  const worker = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2), workerData: { lineupName, mode } })
  worker.once('message', (result) => resolve({ lineupName, mode, ...result }))
  worker.once('error', reject)
  worker.once('exit', () => reject(new Error(`O caso ${lineupName}/${mode} terminou sem resultado.`)))
})

const rate = (tallies) => percent(
  tallies.reduce((sum, { titles }) => sum + titles, 0),
  tallies.reduce((sum, { played }) => sum + played, 0),
)

console.log(`${catalog.length} momentos, ${new Set(catalog.map(getTrainerKey)).size} treinadores, ${runs} campanhas por caso, semente "${seed}"`)
console.log(`Ajuste do jogador: ${difficulties.map((name) => `${name} ${DIFFICULTY_CONFIG[name].playerBonus}`).join(', ')}`)

console.log(`\nChance de título (meta conferida em "${GOAL_LINEUP}")`)
const cases = await Promise.all(Object.keys(LINEUPS).flatMap((lineupName) => (
  ['x1', 'continuo'].map((mode) => runCase(lineupName, mode))
)))
for (const result of cases) {
  totalDraws += result.totalDraws
  failedDrafts += result.failedDrafts
  campaigns += result.campaigns
  repeatedOpponents += result.repeatedOpponents
  for (const [trainer, count] of result.draws) draws.set(trainer, (draws.get(trainer) ?? 0) + count)
  console.log(`${result.lineupName.padEnd(17)} ${result.mode.padEnd(8)} ${difficulties.map((difficulty) => {
    const value = rate(result.tallies[difficulty])
    const verdict = result.lineupName === GOAL_LINEUP
      ? ` ${check(Math.abs(value - GOALS.titles[difficulty]) <= GOALS.titleTolerance)}`
      : ''
    return `${difficulty} ${show(value)}${verdict}`
  }).join('  ')}`)
}
const results = cases.map(({ tallies }) => tallies)

console.log('\nTítulos por formação (média dos quatro casos)')
for (const difficulty of difficulties) {
  const rates = FORMATIONS.map((_, index) => rate(results.map((tallies) => tallies[difficulty][index])))
  const ratio = Math.max(...rates) / Math.min(...rates)
  console.log(`${difficulty.padEnd(8)} ${FORMATIONS.map(({ name }, index) => `${name.split(' ')[1]} ${show(rates[index])}`).join('  ')}  razão ${ratio.toFixed(2)} ${check(ratio <= GOALS.maxFormationRatio)}`)
}

console.log('\nSorteios do draft')
const [topTrainer, topCount] = [...draws].sort((a, b) => b[1] - a[1])[0]
const topShare = percent(topCount, totalDraws)
console.log(`Mais frequente: ${topTrainer}, ${show(topShare).trim()} de ${totalDraws} ${check(topShare <= GOALS.maxTrainerShare)}`)
console.log(`Drafts sem saída: ${failedDrafts} ${check(failedDrafts === 0)}`)

console.log('\nAdversários por faixa')
for (const [label, round] of [['grupos', 0], ['oitavas e quartas', 3], ['semifinal e final', 5]]) {
  const pool = getOpponentPoolForRound(round, catalog)
  console.log(`${label}: ${pool.length} momentos, ${new Set(pool.map(getTrainerKey)).size} treinadores ${check(pool.length >= GOALS.minOpponentsPerTier)}`)
}
console.log(`Campanhas com treinador repetido: ${repeatedOpponents} de ${campaigns} ${check(repeatedOpponents === 0)}`)
