export type GamePhase = 'formation' | 'draft' | 'battle-strategy' | 'battle-running' | 'results'

export interface HoveredPassive {
  name: string
  desc: string
  x: number
  y: number
}
