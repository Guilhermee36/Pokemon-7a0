import type { SlotRole, SupportPassive } from './game'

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

