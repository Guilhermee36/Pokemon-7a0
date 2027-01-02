import assert from 'node:assert/strict'
import test from 'node:test'
import { chooseOpponentTrio } from './ai.ts'
import { ARENAS, getArena, getArenaPoints } from './arena.ts'
import { simulateDuel } from './battle.ts'
import { ARENA_CONFIG } from './config.ts'
import { makePokemon } from './fixtures.ts'
import { createSeededRng } from './rng.ts'
import { TYPE_CHART } from './types.ts'

test('cada tipo é favorecido em exatamente uma arena', () => {
  assert.deepEqual(ARENAS.flatMap(arena => arena.favored).sort(), Object.keys(TYPE_CHART).sort())
  assert.ok(ARENAS.every(arena => arena.hindered.every(type => type in TYPE_CHART && !arena.favored.includes(type))))
})

test('a arena soma, tira ou se anula, e campanha antiga segue sem arena', () => {
  const volcano = getArena('vulcao')
  assert.equal(getArenaPoints({ types: ['fire', 'rock'] }, volcano), ARENA_CONFIG.points)
  assert.equal(getArenaPoints({ types: ['ice'] }, volcano), -ARENA_CONFIG.points)
  assert.equal(getArenaPoints({ types: ['rock', 'ice'] }, volcano), 0)
  assert.equal(getArenaPoints({ types: ['fire'] }, getArena(undefined)), 0)
})

test('os pontos da arena entram na chance do duelo', () => {
  const a = makePokemon({}), b = makePokemon({})
  const duel = (arena: number) => simulateDuel(a, b, undefined, undefined, 0, 0, 0, 0, 0, 0, () => 0, 0, arena)
  assert.ok(duel(5).playerProb > duel(0).playerProb)
  assert.equal(duel(5).breakdown.totalMargin - duel(0).breakdown.totalMargin, 5)
})

test('no médio, o trio do rival e a ordem de entrada variam, mas quem é muito melhor joga sempre', () => {
  const roster = [99, 84, 83, 83, 82, 60].map(rating => makePokemon({ rating }))
  const trios = Array.from({ length: 60 }, (_, i) => chooseOpponentTrio(roster, [], 'medio', createSeededRng(`t${i}`)))
  assert.ok(new Set(trios.map(trio => trio.join())).size > 5)
  assert.ok(trios.every(trio => trio.includes(0) && !trio.includes(5)))
})
