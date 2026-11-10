import type { Pokemon } from '../types/game.ts'

/**
 * O número da Pokédex identifica uma espécie, mas um treinador pode ter
 * vários exemplares dela. A posição no roster identifica cada exemplar.
 */
export function createRosterSlotId(trainerMomentId: string, rosterIndex: number): string {
  return `${trainerMomentId}:${rosterIndex}`
}

export function createDraftCandidate(
  trainerMomentId: string,
  rosterIndex: number,
  pokemon: Pokemon
): Pokemon {
  return {
    ...pokemon,
    rosterSlotId: createRosterSlotId(trainerMomentId, rosterIndex)
  }
}

export function isRosterSlotAlreadyInTeam(
  team: (Pokemon | null)[],
  candidate: Pokemon
): boolean {
  if (!candidate.rosterSlotId) return team.some(pokemon => pokemon === candidate)
  return team.some(pokemon => pokemon?.rosterSlotId === candidate.rosterSlotId)
}
