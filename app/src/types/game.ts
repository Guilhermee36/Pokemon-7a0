export interface SupportPassive {
  id: string
  name: string
  description: string
  effectType: 'team_rating' | 'type_shield' | 'speed_boost' | 'heal_fatigue'
  value: number
}

export type SlotRole = 'Ofensivo' | 'Defensivo' | 'Veloz' | 'Suporte'

export type Difficulty = 'facil' | 'medio' | 'dificil'

export type BattleMode = 'x1' | 'continuo'

export interface Pokemon {
  id: number
  /** Identifica a vaga do Pokémon dentro de um elenco, não a espécie da Pokédex. */
  rosterSlotId?: string
  species: string
  name: string
  rating: number // 50 - 99
  offense: number // 50 - 99
  defense: number // 50 - 99
  speed: number // 50 - 99
  types: string[]
  roles: SlotRole[]
  primaryRole: SlotRole // Posição favorita/natural que concede o BUFF de +3% se colocado exatamente nela!
  sprite: string
  trainerId?: string
  isApex?: boolean
  passive?: SupportPassive
}

export interface TrainerMoment {
  id: string
  trainerName: string
  momentName: string
  title: string
  generation: number
  isTrainerApex?: boolean
  roster: Pokemon[]
}

export interface Formation {
  id: string
  name: string
  slots: SlotRole[] // Sem slot Livre! Apenas Ofensivo, Defensivo, Veloz e Suporte
}

export const FORMATIONS: Formation[] = [
  {
    id: 'f-equilibrada',
    name: '2-2-1-1 Equilibrada',
    slots: ['Ofensivo', 'Ofensivo', 'Defensivo', 'Defensivo', 'Veloz', 'Suporte']
  },
  {
    id: 'f-agressiva',
    name: '3-1-1-1 Agressiva',
    slots: ['Ofensivo', 'Ofensivo', 'Ofensivo', 'Defensivo', 'Veloz', 'Suporte']
  },
  {
    id: 'f-defensiva',
    name: '1-3-1-1 Muralha',
    slots: ['Ofensivo', 'Defensivo', 'Defensivo', 'Defensivo', 'Veloz', 'Suporte']
  },
  {
    id: 'f-velocidade',
    name: '2-1-2-1 Relâmpago',
    slots: ['Ofensivo', 'Ofensivo', 'Defensivo', 'Veloz', 'Veloz', 'Suporte']
  },
  {
    id: 'f-controle',
    name: '1-2-1-2 Tática',
    slots: ['Ofensivo', 'Defensivo', 'Defensivo', 'Veloz', 'Suporte', 'Suporte']
  }
]
