import type { Pokemon, SlotRole } from '../types/game.ts'
import { SUPPORT_CONFIG } from './config.ts'

/**
 * Soma o bônus de suporte de um time. A regra é a mesma para os dois lados:
 * conta quem ocupa a função Suporte, esteja ou não escalado na partida.
 * Quem não tem efeito próprio cadastrado vale o bônus padrão.
 */
export function getSupportBonus(team: readonly Pokemon[], slotRoles: readonly SlotRole[]): number {
  return team.reduce((total, pokemon, index) => (
    slotRoles[index] === 'Suporte'
      ? total + (pokemon.passive?.value ?? SUPPORT_CONFIG.defaultBonus)
      : total
  ), 0)
}

/** O adversário não escolhe formação: cada Pokémon ocupa a sua função principal. */
export function getOpponentSlotRoles(roster: readonly Pokemon[]): SlotRole[] {
  return roster.map(pokemon => pokemon.primaryRole)
}
