export type GamePhase = 'formation' | 'draft' | 'battle-strategy' | 'battle-running' | 'results' | 'history' | 'career'

export interface HoveredPassive {
  name: string
  desc: string
  /** Pontos que a habilidade soma de verdade nos duelos. */
  value: number
  x: number
  y: number
}

/** Onde a campanha terminada ficou guardada. */
export type SaveStatus = 'salvando' | 'salva' | 'local' | 'falhou'
