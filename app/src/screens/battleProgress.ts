import type { DuelResult } from '../engine/battle.ts'
import type { DuelSeries, MatchResult } from '../engine/match.ts'
import type { BattleMode } from '../types/game.ts'

export interface Score {
  player: number
  opponent: number
}

export interface BattleProgress {
  duel: DuelResult
  /** Posição da luta dentro da partida ou do desempate, a partir de 1. */
  duelNumber: number
  /** Só existe quando é fixo: onde quem vence continua, o total entregaria o resultado. */
  duelTotal: number | null
  score: Score
  /** Placar do desempate, ou `null` antes dele. */
  tiebreakScore: Score | null
  /** Os mesmos placares antes desta luta, para não entregar quem venceu. */
  scoreBefore: Score
  tiebreakScoreBefore: Score | null
  tiebreakIsNext: boolean
  isLastDuel: boolean
}

function scoreUntil({ duels }: DuelSeries, count: number): Score {
  const shown = duels.slice(0, count)
  const player = shown.filter(duel => duel.winner === 'player').length
  return { player, opponent: shown.length - player }
}

/**
 * O que a tela da luta pode mostrar em cada passo. A partida já foi jogada pelo
 * motor, então o placar conta só até a luta em exibição. `step` percorre os
 * duelos da partida e, em seguida, os do desempate.
 */
export function getBattleProgress(result: MatchResult, step: number, mode: BattleMode): BattleProgress {
  const tiebreakStep = step - result.duels.length
  const tiebreak = tiebreakStep >= 0 ? result.tiebreak : null
  const series = tiebreak ?? result
  const index = tiebreak ? tiebreakStep : step
  const isLastOfSeries = index === series.duels.length - 1
  const tiebreakIsNext = isLastOfSeries && !tiebreak && result.tiebreak !== null

  return {
    duel: series.duels[index],
    duelNumber: index + 1,
    duelTotal: tiebreak || mode === 'continuo' ? null : series.duels.length,
    score: scoreUntil(result, step + 1),
    tiebreakScore: tiebreak && scoreUntil(tiebreak, index + 1),
    scoreBefore: scoreUntil(result, step),
    tiebreakScoreBefore: tiebreak && scoreUntil(tiebreak, index),
    tiebreakIsNext,
    isLastDuel: isLastOfSeries && !tiebreakIsNext,
  }
}
