import { isCompatible, isRosterSlotAlreadyInTeam, type Team } from '../engine/draft.ts'
import { TYPE_CONFIG } from '../engine/config.ts'
import { getTypeMargin } from '../engine/types.ts'
import type { Formation, Pokemon } from '../types/game.ts'

/** Vaga livre onde o Pokémon rende mais: a da função ideal ou, sem ela, a primeira que aceita. */
export function getBestSlot(team: Team, formation: Formation, pokemon: Pokemon): number | null {
  if (isRosterSlotAlreadyInTeam(team, pokemon)) return null
  const free = formation.slots.flatMap((role, index) => (!team[index] && isCompatible(pokemon, role) ? [index] : []))
  return free.find(index => formation.slots[index] === pokemon.primaryRole) ?? free[0] ?? null
}

export type Matchup = 'forte' | 'fraco' | null

/** Quem leva a melhor só pelos tipos. Não é a chance de vencer: rating e atributos também contam. */
export function getMatchup(mine: Pick<Pokemon, 'types'>, rival: Pick<Pokemon, 'types'>): Matchup {
  const margin = getTypeMargin(mine.types, rival.types)
  if (Math.abs(margin) < TYPE_CONFIG.superEffective / 2) return null
  return margin > 0 ? 'forte' : 'fraco'
}
