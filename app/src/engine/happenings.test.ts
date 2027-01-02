import assert from 'node:assert/strict'
import test from 'node:test'
import { CUPS, findCup, getCupOpponent } from '../data/cups.ts'
import { FORMATIONS } from '../types/game.ts'
import { ARENAS } from './arena.ts'
import { createCampaign, getAutoLineup, playRound, skipCampaign, type Campaign } from './campaign.ts'
import { makeMoment, makePokemon } from './fixtures.ts'
import {
  chooseHappening, describeOption, getPendingHappening, HAPPENINGS, planHappenings,
} from './happenings.ts'
import { createSeededRng, type Rng } from './rng.ts'

const WIN: Rng = () => 0
const [formation] = FORMATIONS
const team = [70, 75, 95, 90, 85, 80].map(rating => makePokemon({ rating }))
const tier = (prefix: string, count: number, rating: number) => Array.from({ length: count }, (_, i) => (
  makeMoment(`${prefix}-${i}`, `${prefix} ${i}`, Array.from({ length: 6 }, () => ({ rating })))
))
const villain = makeMoment('faba_game_usum_aether', 'Faba', Array.from({ length: 4 }, () => ({ rating: 86 })))
const trainers = [...tier('grupo', 4, 70), ...tier('meio', 6, 86), ...tier('final', 5, 93), villain]
const create = (extra = {}) => createCampaign(
  { team, formation, trainers, difficulty: 'medio', mode: 'x1', withHappenings: true, ...extra }, createSeededRng('a'),
)
const winTo = (campaign: Campaign, round: number) => {
  let current = campaign
  while (current.currentRound < round) {
    current = playRound(current, getAutoLineup(team, current.rounds[current.currentRound].slotsCount), WIN)
  }
  return current
}
/** Campanha parada nas oitavas com um acontecimento escolhido pelo teste. */
const facing = (id: string) => winTo({ ...create(), happenings: [{ id, round: 3, choice: null }] }, 3)

test('acontecimentos: ids únicos, arenas que existem e opções diferentes entre si', () => {
  assert.equal(new Set(HAPPENINGS.map(item => item.id)).size, HAPPENINGS.length)
  for (const { id, options } of HAPPENINGS) {
    const [first, second] = options.map(option => describeOption(option, types => types.join('/')))
    assert.notEqual(first, second, id)
    for (const { arenaId } of options) assert.ok(!arenaId || ARENAS.some(arena => arena.id === arenaId), id)
  }
})

test('sempre há um antes das oitavas, no máximo dois, e nunca o mesmo duas vezes', () => {
  let second = 0
  for (let seed = 0; seed < 400; seed++) {
    const plan = planHappenings(createSeededRng(`p${seed}`))
    assert.equal(plan[0].round, 3)
    assert.ok(planHappenings(createSeededRng(`p${seed}`), 'viloes').every(item => item.id !== 'invasao'))
    if (plan.length === 2) {
      second++
      assert.equal(plan[1].round, 5)
      assert.notEqual(plan[0].id, plan[1].id)
      assert.notEqual(plan[1].id, 'invasao')
    }
  }
  assert.ok(second > 160 && second < 240, `${second}`)
})

test('só aparece na rodada marcada e some depois da escolha', () => {
  const start = { ...create(), happenings: [{ id: 'aposta', round: 3, choice: null }] }
  assert.equal(getPendingHappening(start), null)
  const stop = winTo(start, 3)
  assert.equal(getPendingHappening(stop)?.happening.id, 'aposta')
  const chosen = chooseHappening(stop, 0, trainers, WIN)
  assert.equal(getPendingHappening(chosen), null)
  assert.equal(chooseHappening(chosen, 1, trainers, WIN), chosen)
})

test('bônus de agora e da próxima entram nos duelos certos', () => {
  const chosen = chooseHappening(facing('aposta'), 0, trainers, WIN)
  const played = winTo(chosen, 5)
  assert.equal(played.rounds[3].result?.duels[0].breakdown.happeningBonus, -3)
  assert.equal(played.rounds[4].result?.duels[0].breakdown.happeningBonus, 3)
  assert.equal(played.rounds[2].result?.duels[0].breakdown.happeningBonus, 0)
})

test('no Desafio do Dia, o substituto é o mesmo para todos', () => {
  const daily = { ...facing('desistencia'), seed: 'dia:2026-12-31' }
  const [a, b] = ['x', 'y'].map(seed => chooseHappening(daily, 0, trainers, createSeededRng(seed)))
  assert.deepEqual(a.rounds[3], b.rounds[3])
})

test('dois ajustes na mesma partida se somam', () => {
  const plans = [{ id: 'aposta', round: 3, choice: null }, { id: 'vitaminas', round: 4, choice: null }]
  let campaign = winTo({ ...create(), happenings: plans }, 3)
  campaign = winTo(chooseHappening(campaign, 0, trainers, WIN), 4)
  assert.equal(chooseHappening(campaign, 0, trainers, WIN).rounds[4].happeningBonus, 7)
})

test('trocar a arena vale para os dois times e só nesta partida', () => {
  const before = facing('cobertura')
  const [rain, sun] = [0, 1].map(choice => chooseHappening(before, choice as 0 | 1, trainers, createSeededRng('t')))
  assert.equal(rain.rounds[3].arenaId, 'mare')
  assert.equal(sun.rounds[3].arenaId, 'vulcao')
  assert.equal(rain.rounds[3].opponent, before.rounds[3].opponent)
  assert.equal(new Set(rain.rounds[3].opponentLineup).size, 3)
  assert.equal(rain.rounds[4], before.rounds[4])

  const water = team.map(pokemon => ({ ...pokemon, types: ['water'] }))
  const wet = { ...rain, team: water }
  assert.equal(winTo(wet, 4).rounds[3].result?.duels[0].breakdown.arenaDiff, 5)
  assert.equal(winTo({ ...sun, team: water }, 4).rounds[3].result?.duels[0].breakdown.arenaDiff, 0)
  assert.equal(
    describeOption({ label: '', arenaId: 'mare' }, types => types.join('/')),
    'Maré Gelada: water/ice +5, fire -5, para os dois times.',
  )
})

test('invasão traz um vilão e a desistência traz outro treinador, sem repetir ninguém', () => {
  const invaded = chooseHappening(facing('invasao'), 0, trainers, createSeededRng('v'))
  assert.equal(invaded.rounds[3].opponent.trainerName, 'Faba')
  assert.equal(invaded.rounds[3].opponentLineup.length, 3)
  const before = facing('desistencia')
  const swapped = chooseHappening(before, 0, trainers, createSeededRng('s'))
  assert.notEqual(swapped.rounds[3].opponent.id, before.rounds[3].opponent.id)
  assert.equal(new Set(swapped.rounds.map(round => round.opponent.trainerName)).size, 7)
})

test('desligados, a campanha é idêntica à de antes, e pular funciona com um pendente', () => {
  const plain = create({ withHappenings: false })
  assert.equal(plain.happenings, undefined)
  assert.deepEqual(plain.rounds, create().rounds)
  assert.equal(skipCampaign(facing('blecaute'), WIN).status, 'campeao')
})

test('copa filtra adversários e completa com o catálogo quando falta alguém', () => {
  const cup = findCup('viloes')
  assert.ok(cup)
  assert.equal(getCupOpponent(cup, 3, trainers, WIN, new Set()).trainerName, 'Faba')
  assert.match(getCupOpponent(cup, 3, trainers, WIN, new Set(['faba'])).id, /^meio/)
  assert.match(getCupOpponent(cup, 0, trainers, WIN, new Set()).id, /^grupo/)
  assert.equal(create({ cup }).cupId, 'viloes')
  assert.equal(new Set(CUPS.map(item => item.id)).size, CUPS.length)
})
