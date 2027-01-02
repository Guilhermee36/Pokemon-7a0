import assert from 'node:assert/strict'
import test from 'node:test'
import type { DuelBreakdown, DuelResult } from '../engine/battle.ts'
import { getDuelStory } from './duelStory.ts'

function duel(winner: 'player' | 'opponent', playerProb: number, points: Partial<DuelBreakdown> = {}): DuelResult {
  const breakdown = {
    ratingDiff: 0, statDiff: 0, tacticalDiff: 0, speedDiff: 0, positionDiff: 0, typeDiff: 0,
    supportBonus: 0, difficultyBonus: 0, fatiguePenalty: 0, redundancyDiff: 0, totalMargin: 0, reasons: [], ...points,
  }
  return { winner, playerProb, opponentProb: 100 - playerProb, breakdown } as unknown as DuelResult
}

test('mostra os dois maiores motivos de quem venceu, do maior para o menor', () => {
  const story = getDuelStory(duel('player', 80, { ratingDiff: 4, typeDiff: 15, positionDiff: 3.5, speedDiff: -6 }))
  assert.deepEqual(story, { winnerChance: 80, isUpset: false, headline: 'Deu o favorito.', reasons: ['vantagem de tipo', 'rating maior'] })
})

test('troca o lado quando o oponente vence, inclusive na fadiga', () => {
  const story = getDuelStory(duel('opponent', 40, { ratingDiff: 9, speedDiff: -2, fatiguePenalty: 22 }))
  assert.deepEqual(story, { winnerChance: 60, isUpset: false, headline: 'Luta equilibrada.', reasons: ['rival cansado', 'mais velocidade'] })
})

test('zebra sem nenhuma vantagem não inventa motivo', () => {
  const story = getDuelStory(duel('player', 12, { ratingDiff: -14, typeDiff: -15 }))
  assert.deepEqual(story, { winnerChance: 12, isUpset: true, headline: 'Zebra!', reasons: [] })
})

test('a arena entra nos motivos, e a zebra vale até 30%', () => {
  const story = getDuelStory(duel('player', 30, { arenaDiff: 5, ratingDiff: -20 }))
  assert.deepEqual(story, { winnerChance: 30, isUpset: true, headline: 'Zebra!', reasons: ['arena a favor'] })
  assert.equal(getDuelStory(duel('player', 31)).headline, 'Luta equilibrada.')
  assert.equal(getDuelStory(duel('player', 70)).headline, 'Deu o favorito.')
})

test('zebra do rival é contra o jogador', () => {
  assert.equal(getDuelStory(duel('opponent', 85)).headline, 'Zebra contra você.')
})
