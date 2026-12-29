import type { DuelResult } from '../engine/battle'
import type { TrainerMoment } from '../types/game'

export type GamePhase = 'formation' | 'draft' | 'battle-strategy' | 'battle-running' | 'results'
export type BattleMode = 'x1' | 'continuo'
export type Difficulty = 'facil' | 'medio' | 'dificil'

export interface MatchData {
  roundName: string
  roundIndex: number
  slotsCount: 3 | 6
  opponentTrainer: TrainerMoment
  opponentChosenIndices: number[]
  playerChosenIndices: number[]
  duels: DuelResult[]
  playerScore: number
  opponentScore: number
  won: boolean
}

export interface HoveredPassive {
  name: string
  desc: string
  x: number
  y: number
}
