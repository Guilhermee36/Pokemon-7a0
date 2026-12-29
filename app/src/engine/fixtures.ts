import type { Pokemon, SlotRole, TrainerMoment } from '../types/game.ts'

/** Dados de exemplo dos testes. Não são usados pelo jogo. */
export function makePokemon(overrides: Partial<Pokemon> = {}): Pokemon {
  return {
    id: 1,
    species: 'Exemplo',
    name: 'Exemplo',
    rating: 80,
    offense: 80,
    defense: 80,
    speed: 80,
    types: [],
    roles: ['Ofensivo', 'Defensivo', 'Veloz', 'Suporte'],
    primaryRole: 'Ofensivo',
    sprite: '',
    ...overrides,
  }
}

export function makeMoment(
  id: string,
  trainerName = id,
  roster: Partial<Pokemon>[] = Array.from({ length: 6 }, () => ({}))
): TrainerMoment {
  return { id, trainerName, momentName: id, title: id, generation: 1, roster: roster.map(makePokemon) }
}

export function withRoles(...roles: SlotRole[]): Partial<Pokemon> {
  return { roles, primaryRole: roles[0] }
}
