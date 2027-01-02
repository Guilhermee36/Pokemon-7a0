import type { Pokemon } from '../types/game.ts'
import type { Campaign } from './campaign.ts'
import { createRosterSlotId, isCompatible, isRosterSlotAlreadyInTeam } from './draft.ts'

/**
 * Troca da Fábrica: depois de vencer uma partida, o jogador pode dar um
 * Pokémon do time e ficar com um dos que o rival derrotado escalou.
 * Inspirada na Battle Factory de Pokémon Emerald.
 */
export const SWAP_CONFIG = {
  /** Trocas por campanha. */
  perCampaign: 1,
} as const

export interface SwapRecord {
  /** Partida vencida que deu direito à troca. */
  readonly roundIndex: number
  readonly slotIndex: number
  readonly given: Pokemon
  readonly received: Pokemon
}

export type SwapFailure = 'indisponivel' | 'fora-da-oferta' | 'incompativel'
export type SwapResult =
  | { ok: true; campaign: Campaign }
  | { ok: false; reason: SwapFailure }

export function getSwapsLeft(campaign: Campaign): number {
  return Math.max(0, SWAP_CONFIG.perCampaign - (campaign.swaps?.length ?? 0))
}

/** Quem o rival da última partida escalou. Vazio se não houver direito à troca agora. */
export function getSwapOffers(campaign: Campaign): Pokemon[] {
  const last = campaign.rounds[campaign.currentRound - 1]
  if (campaign.status !== 'em-andamento' || !last?.result?.won || getSwapsLeft(campaign) === 0) return []
  // Elencos curtos repetem a escalação: cada Pokémon aparece uma vez só.
  return [...new Set(last.opponentLineup)]
    .map(index => ({ ...last.opponent.roster[index], rosterSlotId: createRosterSlotId(last.opponent.id, index) }))
    .filter(offer => !isRosterSlotAlreadyInTeam(campaign.team, offer))
}

/** Slots do time em que a oferta pode entrar. */
export function getSwapSlots(campaign: Campaign, offer: Pokemon): number[] {
  return campaign.formation.slots.flatMap((role, index) => (isCompatible(offer, role) ? [index] : []))
}

/** Faz a troca. Não altera a campanha recebida nem as partidas já jogadas. */
export function swapPokemon(campaign: Campaign, rosterSlotId: string, slotIndex: number): SwapResult {
  const offers = getSwapOffers(campaign)
  if (offers.length === 0) return { ok: false, reason: 'indisponivel' }
  const received = offers.find(offer => offer.rosterSlotId === rosterSlotId)
  if (!received) return { ok: false, reason: 'fora-da-oferta' }
  if (!getSwapSlots(campaign, received).includes(slotIndex)) return { ok: false, reason: 'incompativel' }
  const record: SwapRecord = {
    roundIndex: campaign.currentRound - 1, slotIndex, given: campaign.team[slotIndex], received,
  }
  return {
    ok: true,
    campaign: {
      ...campaign,
      team: campaign.team.map((pokemon, index) => (index === slotIndex ? received : pokemon)),
      swaps: [...(campaign.swaps ?? []), record],
    },
  }
}

/** O time como estava em uma partida já jogada, antes das trocas feitas depois dela. */
export function getTeamAt(campaign: Campaign, roundIndex: number): readonly Pokemon[] {
  const team = [...campaign.team]
  for (const swap of [...(campaign.swaps ?? [])].reverse()) {
    if (swap.roundIndex >= roundIndex) team[swap.slotIndex] = swap.given
  }
  return team
}
