import { TYPE_CONFIG } from './config.ts'

/** Tipos contra os quais cada tipo é supereficaz. */
export const TYPE_CHART: Record<string, string[]> = {
  normal: [],
  fire: ['grass', 'ice', 'bug', 'steel'],
  water: ['fire', 'ground', 'rock'],
  electric: ['water', 'flying'],
  grass: ['water', 'ground', 'rock'],
  ice: ['grass', 'ground', 'flying', 'dragon'],
  fighting: ['normal', 'ice', 'rock', 'dark', 'steel'],
  poison: ['grass', 'fairy'],
  ground: ['fire', 'electric', 'poison', 'rock', 'steel'],
  flying: ['grass', 'fighting', 'bug'],
  psychic: ['fighting', 'poison'],
  bug: ['grass', 'psychic', 'dark'],
  rock: ['fire', 'ice', 'flying', 'bug'],
  ghost: ['psychic', 'ghost'],
  dragon: ['dragon'],
  dark: ['psychic', 'ghost'],
  steel: ['ice', 'rock', 'fairy'],
  fairy: ['fighting', 'dragon', 'dark']
}

/** Tipos que resistem a cada tipo atacante (dano pela metade). */
export const TYPE_RESISTED_BY: Record<string, string[]> = {
  normal: ['rock', 'steel'],
  fire: ['fire', 'water', 'rock', 'dragon'],
  water: ['water', 'grass', 'dragon'],
  electric: ['electric', 'grass', 'dragon'],
  grass: ['fire', 'grass', 'poison', 'flying', 'bug', 'dragon', 'steel'],
  ice: ['fire', 'water', 'ice', 'steel'],
  fighting: ['poison', 'flying', 'psychic', 'bug', 'fairy'],
  poison: ['poison', 'ground', 'rock', 'ghost'],
  ground: ['grass', 'bug'],
  flying: ['electric', 'rock', 'steel'],
  psychic: ['psychic', 'steel'],
  bug: ['fire', 'fighting', 'poison', 'flying', 'ghost', 'steel', 'fairy'],
  rock: ['fighting', 'ground', 'steel'],
  ghost: ['dark'],
  dragon: ['steel'],
  dark: ['fighting', 'dark', 'fairy'],
  steel: ['fire', 'water', 'electric', 'steel'],
  fairy: ['fire', 'poison', 'steel']
}

/** Tipos imunes a cada tipo atacante. */
export const TYPE_IMMUNE: Record<string, string[]> = {
  normal: ['ghost'],
  electric: ['ground'],
  fighting: ['ghost'],
  poison: ['steel'],
  ground: ['flying'],
  psychic: ['dark'],
  ghost: ['normal'],
  dragon: ['fairy']
}

const includesType = (chart: Record<string, string[]>, attacker: string, defender: string) =>
  chart[attacker]?.includes(defender) ?? false

/** Multiplicador clássico (0, 0.25, 0.5, 1, 2 ou 4) do melhor tipo do atacante. */
export function getTypeMultiplier(attackerTypes: string[], defenderTypes: string[]): number {
  if (attackerTypes.length === 0) return 1
  return Math.max(...attackerTypes.map(attackerType => {
    const attacker = attackerType.toLowerCase()
    return defenderTypes.reduce((multiplier, defenderType) => {
      const defender = defenderType.toLowerCase()
      if (includesType(TYPE_IMMUNE, attacker, defender)) return 0
      if (includesType(TYPE_CHART, attacker, defender)) return multiplier * 2
      if (includesType(TYPE_RESISTED_BY, attacker, defender)) return multiplier / 2
      return multiplier
    }, 1)
  }))
}

function getAttackPoints(attackerTypes: string[], defenderTypes: string[]): number {
  const multiplier = getTypeMultiplier(attackerTypes, defenderTypes)
  if (multiplier === 0) return -TYPE_CONFIG.immune
  if (multiplier > 1) return TYPE_CONFIG.superEffective
  // 0.5 é um nível de resistência e 0.25 são dois.
  return Math.log2(multiplier) * TYPE_CONFIG.resisted
}

/** Vantagem de tipo do primeiro lado, já descontada a do rival e limitada a `TYPE_CONFIG.cap`. */
export function getTypeMargin(types: string[], rivalTypes: string[]): number {
  const margin = getAttackPoints(types, rivalTypes) - getAttackPoints(rivalTypes, types)
  // `+ 0` evita devolver -0 em duelos neutros.
  return Math.min(TYPE_CONFIG.cap, Math.max(-TYPE_CONFIG.cap, margin)) + 0
}
