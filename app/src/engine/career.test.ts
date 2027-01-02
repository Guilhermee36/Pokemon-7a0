import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Campaign } from './campaign.ts'
import { addCampaign, FEATS, getNextGoals, newCareer, restoreCareer, type Career } from './career.ts'
import { ELIMINATION_CONFIG, ROUNDS } from './config.ts'
import { makeMoment, makePokemon } from './fixtures.ts'
import { FORMATIONS, type Pokemon } from '../types/game.ts'

type Score = [player: number, opponent: number]

/** Campanha terminada com os placares dados; o que não foi jogado fica sem resultado. */
function makeCampaign(scores: Score[], overrides: Partial<Campaign> = {}, prob = 50): Campaign {
  const team: Pokemon[] = Array.from({ length: 6 }, (_, i) => makePokemon({ rating: 90 - i, types: ['fire'] }))
  const base: Campaign = {
    team, formation: FORMATIONS[0], difficulty: 'medio', mode: 'x1', elimination: ELIMINATION_CONFIG,
    currentRound: scores.length - 1, status: scores.length === 7 && scores[6][0] > scores[6][1] ? 'campeao' : 'eliminado',
    rounds: ROUNDS.map((round, i) => {
      const opponent = makeMoment(`t${i}`, `Treinador ${i}`)
      const score = scores[i]
      if (!score) return { ...round, opponent, opponentLineup: [0, 1, 2], playerLineup: null, result: null }
      const duels = Array.from({ length: score[0] + score[1] }, (_, d) => ({
        winner: d < score[0] ? 'player' as const : 'opponent' as const, playerProb: prob, opponentProb: 100 - prob, playerRoll: 0,
        playerPokemon: team[0], opponentPokemon: makePokemon({ types: ['grass'] }), breakdown: {} as never,
      }))
      return { ...round, opponent, opponentLineup: [0, 1, 2], playerLineup: round.slotsCount === 6 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2],
        result: { duels, playerScore: score[0], opponentScore: score[1], tiebreak: null, won: score[0] > score[1] } }
    }),
  }
  return { ...base, ...overrides }
}
const ids = (campaign: Campaign, career: Career = newCareer()) => addCampaign(career, campaign).newFeats.map(feat => feat.id)
const SEVEN: Score[] = [[2, 1], [2, 1], [2, 1], [2, 1], [2, 1], [2, 1], [4, 2]]

test('campanha eliminada no grupo conta, sem conquista de fase', () => {
  const { career, newBeaten } = addCampaign(newCareer(), makeCampaign([[2, 1], [1, 2], [1, 2]]))
  assert.equal(career.campaigns, 1)
  assert.equal(career.titles, 0)
  assert.deepEqual(newBeaten, ['Treinador 0'])
  assert.deepEqual(career.rivals, [])
  assert.ok(!career.feats.includes('mata-mata'))
})

test('sete vitórias dão título e sete a zero; perder no grupo e ganhar tudo dá fênix', () => {
  const seven = ids(makeCampaign(SEVEN))
  assert.ok(seven.includes('campeao') && seven.includes('sete') && !seven.includes('fenix'))
  const phoenix = ids(makeCampaign([[1, 2], ...SEVEN.slice(1)] as Score[]))
  assert.ok(phoenix.includes('campeao') && phoenix.includes('fenix') && !phoenix.includes('sete'))
})

test('conquista e treinador só são novidade uma vez', () => {
  const first = addCampaign(newCareer(), makeCampaign(SEVEN))
  const second = addCampaign(first.career, makeCampaign(SEVEN))
  assert.equal(first.newBeaten.length, 7)
  assert.deepEqual([second.newBeaten, second.newFeats], [[], []])
  assert.equal(second.career.beaten['treinador 0'], 2)
})

test('zebra respeita o limite de 20%', () => {
  assert.ok(ids(makeCampaign(SEVEN, {}, 20)).includes('zebra'))
  assert.ok(!ids(makeCampaign(SEVEN, {}, 21)).includes('zebra'))
})

test('revanche exige ter sido eliminado antes e some depois de cumprida', () => {
  const lost = addCampaign(newCareer(), makeCampaign([[2, 1], [2, 1], [2, 1], [1, 2]])).career
  assert.deepEqual(lost.rivals, ['treinador 3'])
  const back = addCampaign(lost, makeCampaign(SEVEN))
  assert.ok(back.newFeats.some(({ id }) => id === 'revanche'))
  assert.deepEqual(back.career.rivals, [])
})

test('craque no banco: o melhor rating precisa ficar fora', () => {
  const campaign = makeCampaign(SEVEN)
  assert.ok(!ids(campaign).includes('banco'))
  const rounds = campaign.rounds.map((round, i) => (i === 3 ? { ...round, playerLineup: [1, 2, 3] } : round))
  assert.ok(ids({ ...campaign, rounds }).includes('banco'))
})

test('mestre tático e dois estilos somam títulos de campanhas diferentes', () => {
  let career = newCareer()
  FORMATIONS.forEach((formation, i) => {
    const update = addCampaign(career, makeCampaign(SEVEN, { formation, mode: i % 2 ? 'continuo' : 'x1' }))
    career = update.career
    assert.equal(career.feats.includes('cinco-esquemas'), i === 4)
    assert.equal(career.feats.includes('dois-mundos'), i >= 1)
  })
})

test('campanha em andamento não entra; carreira guardada volta igual e estragada recomeça', () => {
  assert.throws(() => addCampaign(newCareer(), makeCampaign(SEVEN, { status: 'em-andamento' })))
  const { career } = addCampaign(newCareer(), makeCampaign(SEVEN))
  assert.deepEqual(restoreCareer(JSON.parse(JSON.stringify(career))), career)
  for (const bad of [null, 3, {}, { ...career, beaten: { a: 'x' } }, { ...career, rivals: null }]) assert.deepEqual(restoreCareer(bad), newCareer())
})

test('ids das conquistas não se repetem', () => {
  assert.equal(new Set(FEATS.map(({ id }) => id)).size, FEATS.length)
})

test('troca feita depois da última vitória não dá conquista pelo time novo', () => {
  const mixed = Array.from({ length: 6 }, (_, i) => makePokemon({ rating: 80, types: i < 4 ? ['fire'] : ['water'] }))
  const given = makePokemon({ rating: 99, types: ['water'] })
  const lostSemi: Score[] = [[2, 1], [2, 1], [2, 1], [2, 1], [2, 1], [1, 2]]
  const swap = (roundIndex: number) => ({ team: mixed, swaps: [{ roundIndex, slotIndex: 0, given, received: mixed[0] }] })
  assert.ok(ids(makeCampaign(lostSemi, swap(0))).includes('especialista'))
  assert.ok(!ids(makeCampaign(lostSemi, swap(4))).includes('especialista'))
})

test('próximo objetivo combina com o modo e a dificuldade e some quando é cumprido', () => {
  const goals = (feats: string[], ...rules: ['x1' | 'continuo', 'medio' | 'dificil']) => (
    getNextGoals({ ...newCareer(), feats }, ...rules).map(({ id }) => id)
  )
  assert.deepEqual(goals([], 'x1', 'medio'), ['aula-de-tipos', 'mata-mata'])
  assert.deepEqual(goals([], 'continuo', 'dificil'), ['varredura', 'dificil'])
  assert.deepEqual(goals(['aula-de-tipos', 'mata-mata'], 'x1', 'medio'), ['elenco', 'zebra'])
})
