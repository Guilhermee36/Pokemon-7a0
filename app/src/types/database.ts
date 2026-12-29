import type { BattleMode, Difficulty, SlotRole, SupportPassive } from './game'

export interface TrainerCandidateRow {
  id: number
  game_id: string
  name: string
  moment: string
  title: string
  generation: number
  is_trainer_apex: boolean
}

export interface TrainerPokemonRow {
  id: number
  trainer_candidate_id: number
  slot: number
  pokedex_id: number
  species: string
  display_name: string
  rating: number
  offense: number
  defense: number
  speed: number
  types: string[]
  roles: SlotRole[]
  primary_role: SlotRole
  sprite_url: string
  trainer_key: string | null
  is_apex: boolean
  passive: SupportPassive | null
}

export interface CampaignRunPokemon {
  role: SlotRole
  pokedexId: number
  name: string
  rating: number
  sprite: string
}

export interface CampaignRunRound {
  name: string
  opponentId: string
  opponentName: string
  opponentMoment: string
  won: boolean
  playerScore: number
  opponentScore: number
  tiebreak: { playerScore: number; opponentScore: number } | null
}

/** O que o jogo envia. O banco preenche o dono e a data. */
export interface CampaignRunInsert {
  id: string
  formation_id: string
  difficulty: Difficulty
  battle_mode: BattleMode
  wins: number
  losses: number
  ko_balance: number
  champion: boolean
  unbeaten: boolean
  perfect: boolean
  team: CampaignRunPokemon[]
  rounds: CampaignRunRound[]
}

export interface CampaignRunRow extends CampaignRunInsert {
  created_at: string
}
