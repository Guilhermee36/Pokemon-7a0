import { getCupOpponent, type Cup } from '../data/cups.ts'
import { getTrainerKey } from '../data/trainerRegistry.ts'
import type { BattleMode, Difficulty, Formation, Pokemon, TrainerMoment } from '../types/game.ts'
import { chooseOpponentTrio } from './ai.ts'
import { getArena, pickArena } from './arena.ts'
import { ELIMINATION_CONFIG, ROUNDS, type EliminationConfig, type RoundConfig } from './config.ts'
import { planHappenings, type PlannedHappening } from './happenings.ts'
import { playMatch, type MatchResult } from './match.ts'
import { createSeededRng, type Rng } from './rng.ts'
import type { SwapRecord } from './troca.ts'

export interface CampaignRound extends RoundConfig {
  readonly opponent: TrainerMoment
  readonly opponentLineup: readonly number[]
  /** Ausente nas campanhas salvas antes das arenas. */
  readonly arenaId?: string
  /** Pontos que um acontecimento deu ou tirou do jogador nesta partida. */
  readonly happeningBonus?: number
  /** Preenchidos quando a partida é jogada. */
  readonly playerLineup: readonly number[] | null
  readonly result: MatchResult | null
}

export type CampaignStatus = 'em-andamento' | 'campeao' | 'eliminado'

/** Dificuldade e modo são definidos na criação e valem até o fim. */
export interface Campaign {
  readonly team: readonly Pokemon[]
  readonly formation: Formation
  readonly difficulty: Difficulty
  readonly mode: BattleMode
  readonly elimination: EliminationConfig
  readonly rounds: readonly CampaignRound[]
  /** Próxima partida, ou a última jogada quando a campanha acabou. */
  readonly currentRound: number
  readonly status: CampaignStatus
  /** Semente do Desafio do Dia. Sem ela, a campanha usa sorteio comum. */
  readonly seed?: string
  /** Trocas da Fábrica já feitas. Ausente nas campanhas salvas antes da regra. */
  readonly swaps?: readonly SwapRecord[]
  /** Copa escolhida. Ausente na Liga Aberta. */
  readonly cupId?: string
  /** Ausente nas campanhas salvas antes dos acontecimentos. */
  readonly happenings?: readonly PlannedHappening[]
}

export interface CampaignSetup {
  team: readonly Pokemon[]
  formation: Formation
  trainers: TrainerMoment[]
  difficulty: Difficulty
  mode: BattleMode
  elimination?: EliminationConfig
  seed?: string
  cup?: Cup
  /** Liga os acontecimentos entre as partidas. */
  withHappenings?: boolean
}

/** Completa a escalação de elencos curtos repetindo a ordem, para o adversário nunca faltar. */
function fillLineup(lineup: number[], size: number): number[] {
  return Array.from({ length: size }, (_, index) => lineup[index % lineup.length])
}

export function createCampaign(setup: CampaignSetup, rng: Rng): Campaign {
  const { team, formation, trainers, difficulty, mode, elimination = ELIMINATION_CONFIG, seed, cup, withHappenings = false } = setup
  if (team.length !== formation.slots.length) throw new Error('O time precisa estar completo.')

  const usedTrainers = new Set<string>()
  const rounds = ROUNDS.map((round, index): CampaignRound => {
    const opponent = getCupOpponent(cup, index, trainers, rng, usedTrainers)
    usedTrainers.add(getTrainerKey(opponent))
    const arena = pickArena(rng)
    const lineup = round.slotsCount === 6
      ? opponent.roster.map((_, slot) => slot)
      : chooseOpponentTrio(opponent.roster, [...team], difficulty, rng, arena)
    return {
      ...round,
      opponent,
      opponentLineup: fillLineup(lineup, round.slotsCount),
      arenaId: arena.id,
      playerLineup: null,
      result: null,
    }
  })

  return {
    team, formation, difficulty, mode, elimination, rounds, currentRound: 0, status: 'em-andamento',
    ...(seed && { seed }),
    ...(cup && { cupId: cup.id }),
    ...(withHappenings && { happenings: planHappenings(rng, cup?.id) }),
  }
}

/** Escalação automática: os melhores ratings, ou o time todo na ordem dos slots na final. */
export function getAutoLineup(team: readonly Pokemon[], slotsCount: number): number[] {
  const indices = team.map((_, index) => index)
  if (slotsCount >= team.length) return indices
  return indices.sort((a, b) => team[b].rating - team[a].rating).slice(0, slotsCount)
}

function isEliminated(rounds: readonly CampaignRound[], playedIndex: number, rules: EliminationConfig): boolean {
  const played = rounds[playedIndex]
  if (played.stage === 'mata-mata') return rules.knockoutLossEnds && !played.result?.won

  // O grupo só é decidido depois da última partida dele.
  if (rounds[playedIndex + 1]?.stage === 'grupo') return false
  const groupWins = rounds.filter(round => round.stage === 'grupo' && round.result?.won).length
  return groupWins < rules.groupWinsNeeded
}

/**
 * Joga a partida atual com a escalação recebida e devolve a campanha atualizada.
 * No Desafio do Dia, a sorte de cada partida vem da semente: recarregar não muda o resultado.
 */
export function playRound(campaign: Campaign, playerLineup: readonly number[], fallbackRng: Rng): Campaign {
  if (campaign.status !== 'em-andamento') throw new Error('A campanha já terminou.')
  const index = campaign.currentRound
  const round = campaign.rounds[index]
  const isValid = playerLineup.length === round.slotsCount
    && new Set(playerLineup).size === playerLineup.length
    && playerLineup.every(slot => campaign.team[slot] !== undefined)
  if (!isValid) throw new Error(`Escale ${round.slotsCount} Pokémon diferentes do time.`)

  const rng = campaign.seed ? createSeededRng(`${campaign.seed}:partida:${index}`) : fallbackRng
  const result = playMatch({
    playerTeam: campaign.team,
    formation: campaign.formation,
    playerLineup,
    opponent: round.opponent,
    opponentLineup: round.opponentLineup,
    mode: campaign.mode,
    difficulty: campaign.difficulty,
    arena: getArena(round.arenaId),
    happeningBonus: round.happeningBonus,
  }, rng)
  const rounds = campaign.rounds.map((item, i) => (i === index ? { ...item, playerLineup, result } : item))

  if (isEliminated(rounds, index, campaign.elimination)) return { ...campaign, rounds, status: 'eliminado' }
  if (index === rounds.length - 1) {
    return { ...campaign, rounds, status: result.won ? 'campeao' : 'eliminado' }
  }
  return { ...campaign, rounds, currentRound: index + 1 }
}

/** "Pular Campanha Toda": joga o que falta com as mesmas regras da partida normal. */
export function skipCampaign(campaign: Campaign, rng: Rng): Campaign {
  let current = campaign
  while (current.status === 'em-andamento') {
    const { slotsCount } = current.rounds[current.currentRound]
    current = playRound(current, getAutoLineup(current.team, slotsCount), rng)
  }
  return current
}

export interface CampaignSummary {
  champion: boolean
  wins: number
  losses: number
  /** Venceu as 7 partidas. */
  unbeaten: boolean
  /** Venceu as 7 sem perder nenhum duelo. */
  perfect: boolean
  /** Saldo de KOs das partidas, sem contar o desempate. */
  koBalance: number
}

export function summarizeCampaign(campaign: Campaign): CampaignSummary {
  const results = campaign.rounds.flatMap(round => (round.result ? [round.result] : []))
  const wins = results.filter(result => result.won).length
  const kosFor = results.reduce((sum, result) => sum + result.playerScore, 0)
  const kosAgainst = results.reduce((sum, result) => sum + result.opponentScore, 0)
  const unbeaten = wins === campaign.rounds.length
  return {
    champion: campaign.status === 'campeao',
    wins,
    losses: results.length - wins,
    unbeaten,
    perfect: unbeaten && kosAgainst === 0,
    koBalance: kosFor - kosAgainst,
  }
}
