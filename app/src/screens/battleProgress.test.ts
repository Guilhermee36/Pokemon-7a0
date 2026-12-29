import assert from 'node:assert/strict'
import test from 'node:test'
import type { DuelResult } from '../engine/battle.ts'
import type { DuelSeries } from '../engine/match.ts'
import { getBattleProgress } from './battleProgress.ts'

/** Monta uma série a partir das vitórias (V) e derrotas (D) do jogador. */
function series(results: string): DuelSeries {
  const duels = [...results].map(r => ({ winner: r === 'V' ? 'player' : 'opponent' }) as DuelResult)
  const playerScore = [...results].filter(r => r === 'V').length
  return { duels, playerScore, opponentScore: duels.length - playerScore }
}

test('o placar soma uma luta por vez, sem adiantar o resultado', () => {
  const result = { ...series('VDV'), tiebreak: null, won: true }
  const steps = [0, 1, 2].map(step => getBattleProgress(result, step, 'x1'))
  assert.deepEqual(steps.map(step => step.score), [
    { player: 1, opponent: 0 }, { player: 1, opponent: 1 }, { player: 2, opponent: 1 },
  ])
  assert.deepEqual(steps.map(step => step.scoreBefore), [
    { player: 0, opponent: 0 }, { player: 1, opponent: 0 }, { player: 1, opponent: 1 },
  ])
  assert.deepEqual(steps.map(step => step.isLastDuel), [false, false, true])
  assert.equal(steps[0].duelTotal, 3)
})

test('no Contínuo o total de lutas não é informado', () => {
  const result = { ...series('VVV'), tiebreak: null, won: true }
  assert.equal(getBattleProgress(result, 0, 'continuo').duelTotal, null)
})

test('o desempate tem placar próprio e mantém o empate da partida', () => {
  const result = { ...series('VVVDDD'), tiebreak: series('DV'), won: false }
  const before = getBattleProgress(result, 5, 'x1')
  assert.equal(before.tiebreakIsNext, true)
  assert.equal(before.isLastDuel, false)
  assert.equal(before.tiebreakScore, null)

  const first = getBattleProgress(result, 6, 'x1')
  assert.deepEqual(first.score, { player: 3, opponent: 3 })
  assert.deepEqual(first.tiebreakScore, { player: 0, opponent: 1 })
  assert.deepEqual(first.scoreBefore, { player: 3, opponent: 3 })
  assert.deepEqual(first.tiebreakScoreBefore, { player: 0, opponent: 0 })
  assert.equal(first.duelNumber, 1)
  assert.equal(first.duelTotal, null)
  assert.equal(getBattleProgress(result, 7, 'x1').isLastDuel, true)
})
