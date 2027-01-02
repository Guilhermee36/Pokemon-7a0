import assert from 'node:assert/strict'
import test from 'node:test'
import { createCampaign, playRound, getAutoLineup, skipCampaign, type Campaign } from './campaign.ts'
import { addDailyResult, describeDaily, getDailyChallenge, getDailyKey, countDailyDays, getDayKey, restoreDailyLog } from './daily.ts'
import { makeMoment, makePokemon } from './fixtures.ts'
import { createSeededRng } from './rng.ts'

const today = getDailyChallenge('2026-12-31')
const team = [92, 90, 95, 90, 91, 93].map((rating, i) => makePokemon({ rating, speed: 60 + i }))
const trainers = ['a', 'b', 'c', 'd'].flatMap(id => [
  makeMoment(`g${id}`, `Grupo ${id}`, Array.from({ length: 6 }, () => ({ rating: 70 }))),
  makeMoment(`m${id}`, `Meio ${id}`, Array.from({ length: 6 }, () => ({ rating: 86 }))),
  makeMoment(`f${id}`, `Final ${id}`, Array.from({ length: 6 }, () => ({ rating: 93 }))),
])
const start = (extra = {}): Campaign => createCampaign(
  { team, formation: today.formation, trainers, difficulty: today.difficulty, mode: today.mode, seed: today.seed, ...extra },
  createSeededRng(`${today.seed}:campanha`),
)

test('o mesmo dia dá o mesmo desafio e a numeração segue o calendário', () => {
  assert.deepEqual(getDailyChallenge('2026-12-31'), today)
  assert.equal(today.number, 1)
  assert.equal(getDailyChallenge('2027-01-01').number, 2)
  assert.equal(getDayKey(new Date(2027, 0, 5, 23, 59)), '2027-01-05')
})

test('adversários e arenas não dependem do time montado', () => {
  const weak = start({ team: team.map(p => ({ ...p, rating: 60, types: ['bug'] })) })
  const ids = (c: Campaign) => c.rounds.map(r => [r.opponent.id, r.arenaId])
  assert.deepEqual(ids(weak), ids(start()))
})

test('a mesma escalação dá o mesmo resultado, jogando ou pulando', () => {
  let manual = start()
  while (manual.status === 'em-andamento') {
    manual = playRound(manual, getAutoLineup(team, manual.rounds[manual.currentRound].slotsCount), Math.random)
  }
  assert.deepEqual(skipCampaign(start(), Math.random), manual)
})

test('só o primeiro resultado do dia conta, e jogo comum não entra', () => {
  const finished = skipCampaign(start(), Math.random)
  const log = addDailyResult({}, finished)
  assert.equal(log['2026-12-31'].text, describeDaily(finished))
  assert.equal(addDailyResult(log, { ...finished, status: 'campeao' }), log)
  assert.deepEqual(addDailyResult({}, { ...finished, seed: undefined }), {})
  assert.equal(getDailyKey('1735650000-0.42'), null)
})

test('conta dias jogados, e faltar um dia não zera', () => {
  const r = { wins: 1, champion: false, text: '' }
  assert.equal(countDailyDays({}), 0)
  assert.equal(countDailyDays({ '2026-12-29': r, '2026-12-31': r }), 2)
})

test('registro estragado não derruba o jogo', () => {
  assert.deepEqual(restoreDailyLog('x'), {})
  assert.deepEqual(restoreDailyLog([1]), {})
  assert.deepEqual(restoreDailyLog({ '2026-12-31': { wins: 'a' }, abc: {} }), {})
})

test('desafio abandonado no meio vale como a tentativa do dia', () => {
  const { slotsCount } = start().rounds[0]
  const abandoned = playRound(start(), getAutoLineup(team, slotsCount), Math.random)
  const log = addDailyResult({}, abandoned)
  assert.equal(log['2026-12-31'].champion, false)
  assert.equal(addDailyResult(log, skipCampaign(start(), Math.random)), log)
})
