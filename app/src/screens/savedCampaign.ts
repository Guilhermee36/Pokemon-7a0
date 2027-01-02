import type { Campaign } from '../engine/campaign.ts'
import { ROUNDS } from '../engine/config.ts'
import { FORMATIONS } from '../types/game.ts'

export const SAVED_CAMPAIGN_KEY = '7a0:campanha:v1'

/** Campanha em andamento e o ponto em que a tela estava. */
export interface SavedCampaign {
  campaign: Campaign
  phase: 'battle-strategy' | 'battle-running'
  shownRound: number
  currentDuelStep: number
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null
const isIndex = (value: unknown, length: number): value is number => (
  Number.isInteger(value) && (value as number) >= 0 && (value as number) < length
)
const isPokemon = (value: unknown) => isObject(value) && typeof value.species === 'string'
  && typeof value.rating === 'number' && Array.isArray(value.types) && Array.isArray(value.roles)

function isRound(value: unknown): boolean {
  return isObject(value) && isObject(value.opponent) && Array.isArray(value.opponentLineup)
    && Array.isArray(value.opponent.roster) && value.opponent.roster.length > 0 && value.opponent.roster.every(isPokemon)
    && (value.result === null || (isObject(value.result) && Array.isArray(value.result.duels)))
}

/**
 * Confere a campanha guardada no navegador. Ela vai inteira, com times e
 * resultados: recarregar a página não muda adversários nem refaz uma luta.
 */
export function restoreCampaign(stored: unknown): SavedCampaign | null {
  if (!isObject(stored) || !isObject(stored.campaign)) return null
  const { campaign: raw, phase, shownRound, currentDuelStep } = stored
  const formation = FORMATIONS.find(item => isObject(raw.formation) && item.id === raw.formation.id)
  const isValid = formation !== undefined
    && Array.isArray(raw.team) && raw.team.length === formation.slots.length && raw.team.every(isPokemon)
    && ['facil', 'medio', 'dificil'].includes(raw.difficulty as string)
    && ['x1', 'continuo'].includes(raw.mode as string)
    && ['em-andamento', 'campeao', 'eliminado'].includes(raw.status as string)
    && isObject(raw.elimination)
    && Array.isArray(raw.rounds) && raw.rounds.length === ROUNDS.length && raw.rounds.every(isRound)
    && isIndex(raw.currentRound, ROUNDS.length)
    && (raw.swaps === undefined || (Array.isArray(raw.swaps) && raw.swaps.every(swap => isObject(swap) && isPokemon(swap.given))))
    && (raw.seed === undefined || typeof raw.seed === 'string')
  if (!isValid) return null

  const campaign = raw as unknown as Campaign
  if (phase === 'battle-strategy') {
    return campaign.status === 'em-andamento' ? { campaign, phase, shownRound: 0, currentDuelStep: 0 } : null
  }
  if (phase !== 'battle-running' || !isIndex(shownRound, ROUNDS.length)) return null
  const result = campaign.rounds[shownRound].result
  const duelCount = result ? result.duels.length + (result.tiebreak?.duels.length ?? 0) : 0
  return isIndex(currentDuelStep, duelCount) ? { campaign, phase, shownRound, currentDuelStep } : null
}
