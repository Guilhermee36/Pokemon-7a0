import { CUPS, findCup } from '../../app/src/data/cups.ts'
import { getOpponentPoolForRound, getTrainerKey } from '../../app/src/data/trainerRegistry.ts'
import { chooseHappening, getPendingHappening, HAPPENINGS } from '../../app/src/engine/happenings.ts'
import { simulateDuel } from '../../app/src/engine/battle.ts'
import { getArena, getArenaPoints } from '../../app/src/engine/arena.ts'
import { DIFFICULTY_CONFIG } from '../../app/src/engine/config.ts'
import { createCampaign, getAutoLineup, playRound } from '../../app/src/engine/campaign.ts'
import { getSwapOffers, getSwapSlots, swapPokemon } from '../../app/src/engine/troca.ts'
import * as draft from '../../app/src/engine/draft.ts'
import { createSeededRng } from '../../app/src/engine/rng.ts'
import { FORMATIONS } from '../../app/src/types/game.ts'
import { loadBatches, loadCuration } from '../database/lib/curation.mjs'
import { EXPANDED_TRAINER_ROSTER } from '../database/seed/expandedTrainers.ts'
import { RETIRED_TRAINERS } from '../database/seed/retiredTrainers.ts'
import { POKEMON_DATASET } from '../database/seed/trainers.ts'

// Mede copas e acontecimentos com o motor do jogo e o catálogo local. Não acessa o banco.
// Uso: node --experimental-strip-types tools/balance/simulate_events.mjs [campanhas] [semente] [parte]
// Partes, para rodar em processos paralelos: acontecimentos, copas-1 a copas-3, junto (com a Troca), tudo-1 a tudo-4 (copa, Troca e acontecimentos). Sem parte, roda tudo.
const runs = Number(process.argv[2] ?? 1000)
const seed = process.argv[3] ?? 'eventos'
const part = process.argv[4] ?? ''

async function loadCatalog() {
  const seedTrainers = [...POKEMON_DATASET, ...EXPANDED_TRAINER_ROSTER]
  const passives = Object.fromEntries(POKEMON_DATASET.find((trainer) => trainer.id === 'ash-kanto').roster
    .map((pokemon) => [pokemon.species, pokemon.passive]))
  const { progress, slots } = await loadCuration()
  // O nome que vai para o banco é o do mapa do lote; o do CSV é o reserva.
  const batchMoments = Object.assign({}, ...(await loadBatches()).map((batch) => batch.moments))
  const curated = progress.filter((row) => row.status === 'APROVADO').map((row) => ({
    id: row.trainer_moment_id,
    generation: batchMoments[row.trainer_moment_id]?.generation,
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


/** Quem escala os melhores ratings, mas lê a arena: soma os pontos dela ao rating. */
function arenaLineup(campaign, index = campaign.currentRound) {
  const round = campaign.rounds[index]
  if (round.slotsCount === campaign.team.length) return getAutoLineup(campaign.team, 6)
  const value = campaign.team.map((p) => p.rating * 0.45 + getArenaPoints(p, getArena(round.arenaId)))
  return campaign.team.map((_, i) => i).sort((a, b) => value[b] - value[a]).slice(0, 3)
}

/** Chance estimada de vencer uma partida: média dos duelos possíveis, levada para melhor de 3 ou de 6. */
function matchChance(campaign, index, rosterOwner = campaign.rounds[index].opponent) {
  const round = campaign.rounds[index]
  const lineup = arenaLineup(campaign, index)
  const arena = getArena(round.arenaId)
  let sum = 0
  for (const i of lineup) for (const rival of rosterOwner.roster) {
    const p = campaign.team[i]
    sum += simulateDuel(p, rival, campaign.formation.slots[i], rival.primaryRole, 0, 0, 0, 0, 0, 0, () => 0,
      DIFFICULTY_CONFIG[campaign.difficulty].playerBonus, getArenaPoints(p, arena) - getArenaPoints(rival, arena), round.happeningBonus ?? 0).playerProb
  }
  const p = sum / (lineup.length * rosterOwner.roster.length) / 100
  const q = 1 - p
  if (round.slotsCount === 3) return p * p * (3 - 2 * p)
  return p ** 6 + 6 * p ** 5 * q + 15 * p ** 4 * q * q + 10 * p ** 3 * q ** 3
}

/** Título pede vencer esta e a próxima, então a opção vale o produto das duas chances. */
function worth(option, newOpponent) {
  const at = option.currentRound
  let now = matchChance(option, at)
  if (newOpponent) {
    // O substituto é uma surpresa: vale a média de quem pode vir.
    const pool = getOpponentPoolForRound(at, catalog).filter((t) => newOpponent !== 'vilao' || findCup('viloes').includes(t))
    const sample = pool.filter((_, i) => i % Math.ceil(pool.length / 12) === 0)
    now = sample.reduce((sum, t) => sum + matchChance(option, at, t), 0) / sample.length
  }
  return now * (option.rounds[at + 1] ? matchChance(option, at + 1) : 1)
}

const lineupOf = { atento: arenaLineup, comum: (c) => getAutoLineup(c.team, c.rounds[c.currentRound].slotsCount) }
lineupOf.sem = lineupOf.ignora = lineupOf.acaso = lineupOf.comum
lineupOf.arena = lineupOf.atento

/** Troca da Fábrica de quem olha só o rating: usa a troca na primeira oferta que melhora um lugar em 5 ou mais. */
function swapIfWorth(campaign) {
  const [best] = getSwapOffers(campaign).flatMap((offer) => getSwapSlots(campaign, offer)
    .map((slot) => ({ offer, slot, gain: offer.rating - campaign.team[slot].rating }))).sort((a, b) => b.gain - a.gain)
  if (!best || best.gain < 5) return campaign
  const change = swapPokemon(campaign, best.offer.rosterSlotId, best.slot)
  return change.ok ? change.campaign : campaign
}

const catalog = await loadCatalog()
const taken = {}
function titles({ difficulty, mode, chooser, cup, swap = false }) {
  const rng = createSeededRng(`${seed}:${difficulty}:${mode}`)
  let won = 0
  for (let run = 0; run < runs; run += 1) {
    const state = draftTeam(catalog, FORMATIONS[run % FORMATIONS.length], `${seed}:${run}`, rng, () => {})
    let campaign = createCampaign({ ...state, trainers: catalog, difficulty, mode, cup, withHappenings: chooser !== 'sem' && chooser !== 'arena' }, rng)
    while (campaign.status === 'em-andamento') {
      if (swap) campaign = swapIfWorth(campaign)
      const pending = chooser !== 'ignora' && getPendingHappening(campaign)
      if (pending) {
        const options = [0, 1].map((choice) => chooseHappening(campaign, choice, catalog, rng))
        const best = options.map((option, i) => worth(option, pending.happening.options[i].newOpponent))
        const pick = chooser === 'acaso' ? Number(rng() < 0.5) : Number(best[1] > best[0])
        const key = pending.happening.id
        if (chooser === 'atento') { taken[key] ??= [0, 0]; taken[key][pick] += 1 }
        campaign = options[pick]
      }
      campaign = playRound(campaign, lineupOf[chooser](campaign), rng)
    }
    won += campaign.status === 'campeao'
  }
  return (100 * won / runs).toFixed(1).padStart(5)
}

const levels = ['facil', 'medio', 'dificil']
const row = (options) => levels.map((difficulty) => (
  `${difficulty} ${['x1', 'continuo'].map((mode) => titles({ ...options, difficulty, mode })).join(' /')}`)).join('   ')
console.log(`${catalog.length} momentos, ${runs} campanhas por caso, semente "${seed}". Título em % (1v1 / Contínuo)`)
if (!part || part === 'acontecimentos') {
console.log('\nAcontecimentos')
for (const chooser of ['sem', 'acaso', 'arena', 'atento']) console.log(chooser.padEnd(8), row({ chooser }))
console.log('\nOpção escolhida pelo jogador atento (primeira / segunda)')
for (const { id } of HAPPENINGS) console.log(id.padEnd(12), (taken[id] ?? [0, 0]).join(' / '), `${Math.round(100 * Math.max(...(taken[id] ?? [1])) / (taken[id] ?? [1]).reduce((a, b) => a + b))}%`)
}
if (part === 'junto') {
  console.log('\nTroca da Fábrica com acontecimentos')
  console.log('so-troca ', row({ chooser: 'arena', swap: true }))
  console.log('troca+acont', row({ chooser: 'atento', swap: true }))
  console.log('troca, sem ler', row({ chooser: 'sem', swap: true }))
  console.log('troca+acaso', row({ chooser: 'acaso', swap: true }))
}
if (part.startsWith('tudo-')) {
  console.log('\nCopa, troca e acontecimentos')
  for (const [i, { id }] of CUPS.entries()) {
    if (part === `tudo-${i % 4 + 1}`) console.log(id.padEnd(17), row({ chooser: 'atento', swap: true, cup: findCup(id) }))
  }
}
if (!part || part.startsWith('copas')) {
console.log('\nCopas (sem acontecimentos) e treinadores por faixa: grupos, oitavas e quartas, finais')
for (const [i, { id }] of CUPS.entries()) {
  if (part && part !== `copas-${i % 3 + 1}`) continue
  const cup = findCup(id)
  const pools = [0, 3, 5].map((round) => new Set(getOpponentPoolForRound(round, catalog).filter(cup.includes).map(getTrainerKey)).size)
  console.log(id.padEnd(17), pools.join(', ').padEnd(11), row({ chooser: 'sem', cup }))
}
}
