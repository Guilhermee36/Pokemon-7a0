import type { Difficulty } from '../types/game.ts'

/**
 * Todos os pesos do jogo ficam aqui. Os valores estão em pontos de margem:
 * o duelo soma a margem dos dois lados e a converte em chance de vitória
 * pela curva logística `1 / (1 + e^(-margem / logisticScale))`.
 */

export const DUEL_CONFIG = {
  logisticScale: 14,
  ratingWeight: 0.45,
  attackVsDefenseWeight: 0.25,
  speedWeight: 0.15,
  /** Peso da velocidade contra um defensor com `tankDefense` ou mais. */
  speedWeightAgainstTank: 0.05,
  tankDefense: 92,
  /** Veloz sobre atacante frágil. */
  initiative: { bonus: 3.5, minSpeed: 88, minTargetOffense: 90, maxTargetDefense: 85 },
  /** Pokémon na sua função principal. */
  positionBonus: 3.5,
  /** Desgaste por vitória seguida, no modo Contínuo e no desempate. */
  fatiguePerWin: 22,
  /** Limites da chance exibida, em %. */
  minChance: 1,
  maxChance: 99,
} as const

export const TYPE_CONFIG = {
  /** Golpe do próprio tipo supereficaz. */
  superEffective: 15,
  /** Cada nível de resistência do defensor. */
  resisted: 7.5,
  immune: 15,
  /** Limite da vantagem final, somando os dois lados. */
  cap: 15,
  /** Repetição de tipos: a partir de `repeatedFrom` Pokémon do mesmo tipo. */
  repeatedFrom: 3,
  penaltyPerRepeated: 1.5,
} as const

export const SUPPORT_CONFIG = {
  /** Suporte sem efeito próprio cadastrado. */
  defaultBonus: 3,
  /** Parte do bônus que vale a partir do segundo suporte do time. O maior bônus conta inteiro. */
  extraSupportShare: 0.25,
}

export const ARENA_CONFIG = {
  /** Pontos que um tipo favorecido ganha, ou um prejudicado perde, na arena da partida. */
  points: 5,
} as const

export const DRAFT_CONFIG = {
  trainerRerolls: 2,
  momentRerolls: 2,
} as const

export interface DifficultyConfig {
  /** Pontos de margem somados ao jogador em todos os duelos (negativo favorece o adversário). */
  playerBonus: number
  /** `false`: o adversário escala ao acaso e os pesos abaixo não são usados. */
  smartLineup: boolean
  /** Peso de cada vantagem de tipo contra o time do jogador. */
  counterWeight: number
  /** Extras quando o jogador tem `offensiveThreshold` ou mais Pokémon muito ofensivos. */
  fastBonus: number
  tankBonus: number
  supportBonus: number
  /** Quanto o adversário leva em conta os pontos da arena ao escalar. */
  arenaWeight: number
  /** Variação ao acaso na nota de cada Pokémon, para o trio não ser previsível. */
  surprise: number
}

/**
 * Calibrado para cerca de 25%, 12% e 5% de título (fácil, médio e difícil).
 * Ao mudar pesos ou catálogo, meça de novo com `tools/balance/simulate_titles.mjs`.
 */
export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  facil: { playerBonus: 3, smartLineup: false, counterWeight: 0, fastBonus: 0, tankBonus: 0, supportBonus: 0, arenaWeight: 0, surprise: 0 },
  medio: { playerBonus: -1, smartLineup: true, counterWeight: 6, fastBonus: 0, tankBonus: 0, supportBonus: 0, arenaWeight: 0.5, surprise: 6 },
  dificil: { playerBonus: -6, smartLineup: true, counterWeight: 10, fastBonus: 6, tankBonus: 5, supportBonus: 4, arenaWeight: 2, surprise: 8 },
}

export const AI_CONFIG = {
  offensiveThreshold: 3,
  offensiveMinOffense: 90,
  fastMinSpeed: 88,
  tankMinDefense: 90,
} as const

/** Ajuste da dificuldade como aparece nas telas: "+3", "-6". */
export function formatPlayerBonus(difficulty: Difficulty): string {
  const { playerBonus } = DIFFICULTY_CONFIG[difficulty]
  return `${playerBonus > 0 ? '+' : ''}${playerBonus}`.replace('.', ',')
}

export interface EliminationConfig {
  /** Vitórias necessárias nas 3 partidas de grupo. 0 desliga a eliminação no grupo. */
  groupWinsNeeded: number
  /** Se uma derrota no mata-mata encerra a campanha. */
  knockoutLossEnds: boolean
}

export const ELIMINATION_CONFIG: EliminationConfig = {
  groupWinsNeeded: 2,
  knockoutLossEnds: true,
}

export type RoundStage = 'grupo' | 'mata-mata'

export interface RoundConfig {
  name: string
  stage: RoundStage
  slotsCount: 3 | 6
}

export const ROUNDS: readonly RoundConfig[] = [
  { name: '1ª Batalha - Fase de Grupos', stage: 'grupo', slotsCount: 3 },
  { name: '2ª Batalha - Fase de Grupos', stage: 'grupo', slotsCount: 3 },
  { name: '3ª Batalha - Fase de Grupos', stage: 'grupo', slotsCount: 3 },
  { name: '4ª Batalha - Oitavas de Final', stage: 'mata-mata', slotsCount: 3 },
  { name: '5ª Batalha - Quartas de Final', stage: 'mata-mata', slotsCount: 3 },
  { name: '6ª Batalha - Semifinal', stage: 'mata-mata', slotsCount: 3 },
  { name: '7ª Batalha - Grande Final da Liga', stage: 'mata-mata', slotsCount: 6 },
]

/** Faixas de força média do elenco adversário por fase. */
export const OPPONENT_CONFIG = {
  groupMaxRating: 82,
  finalsMinRating: 90.5,
  middleMinRoster: 4,
  finalsRosterSize: 6,
} as const
