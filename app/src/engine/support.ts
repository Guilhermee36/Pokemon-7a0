import type { Pokemon, SlotRole } from '../types/game.ts'
import { SUPPORT_CONFIG } from './config.ts'

/**
 * Soma o bônus de suporte de um time. A regra é a mesma para os dois lados:
 * conta quem ocupa a função Suporte, esteja ou não escalado na partida.
 * Quem não tem efeito próprio cadastrado vale o bônus padrão. Do segundo
 * suporte em diante, só uma parte do bônus conta.
 */
export function getSupportBonus(team: readonly Pokemon[], slotRoles: readonly SlotRole[]): number {
  const { defaultBonus, extraSupportShare } = SUPPORT_CONFIG
  const [strongest = 0, ...others] = team
    .filter((_, index) => slotRoles[index] === 'Suporte')
    .map(pokemon => pokemon.passive?.value ?? defaultBonus)
    .sort((a, b) => b - a)
  return strongest + others.reduce((sum, bonus) => sum + bonus, 0) * extraSupportShare
}

/** O adversário não escolhe formação: cada Pokémon ocupa a sua função principal. */
export function getOpponentSlotRoles(roster: readonly Pokemon[]): SlotRole[] {
  return roster.map(pokemon => pokemon.primaryRole)
}
