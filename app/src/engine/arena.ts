import type { Pokemon } from '../types/game.ts'
import { ARENA_CONFIG } from './config.ts'
import { pickRandom, type Rng } from './rng.ts'

export interface Arena {
  id: string
  name: string
  description: string
  /** Tipos que ganham pontos nesta arena. */
  favored: readonly string[]
  /** Tipos que perdem pontos nesta arena. */
  hindered: readonly string[]
}

/** Cada um dos 18 tipos é favorecido em exatamente uma arena, para nenhum tipo valer mais que outro. */
export const ARENAS: readonly Arena[] = [
  { id: 'vulcao', name: 'Cratera Ardente', description: 'Lava dos dois lados do campo e pedra quente no meio.', favored: ['fire', 'rock'], hindered: ['ice'] },
  { id: 'mare', name: 'Maré Gelada', description: 'O campo alaga e as bordas congelam.', favored: ['water', 'ice'], hindered: ['fire'] },
  { id: 'tempestade', name: 'Olho da Tempestade', description: 'Vento forte, raios e quase nada de chão firme.', favored: ['electric', 'flying'], hindered: ['ground'] },
  { id: 'floresta', name: 'Mata Fechada', description: 'Raízes e copas cobrem o campo inteiro.', favored: ['grass', 'bug'], hindered: ['rock'] },
  { id: 'noite', name: 'Noite Sem Lua', description: 'Os refletores apagam. Alguém está gostando.', favored: ['ghost', 'dark'], hindered: ['psychic'] },
  { id: 'santuario', name: 'Santuário da Névoa', description: 'Silêncio, névoa e uma energia estranha.', favored: ['psychic', 'fairy'], hindered: ['fighting'] },
  { id: 'dojo', name: 'Dojo Lotado', description: 'Tatame, torcida e briga limpa.', favored: ['fighting', 'normal'], hindered: ['ghost'] },
  { id: 'pantano', name: 'Pântano Tóxico', description: 'Lama funda e um cheiro que ninguém explica.', favored: ['poison', 'ground'], hindered: ['fairy'] },
  { id: 'cordilheira', name: 'Cordilheira de Ferro', description: 'Altitude, minério e ninhos de dragão.', favored: ['dragon', 'steel'], hindered: ['bug'] },
]

export function pickArena(rng: Rng): Arena {
  return pickRandom(ARENAS, rng)
}

/** Campanhas salvas antes das arenas não têm arena: devolve `null` e nada muda nelas. */
export function getArena(id: string | undefined): Arena | null {
  return ARENAS.find(arena => arena.id === id) ?? null
}

/** Pontos que a arena dá ou tira do Pokémon. Tipo favorecido e prejudicado juntos se anulam. */
export function getArenaPoints(pokemon: Pick<Pokemon, 'types'>, arena: Arena | null): number {
  if (!arena) return 0
  const has = (list: readonly string[]) => pokemon.types.some(type => list.includes(type.toLowerCase()))
  return (has(arena.favored) ? ARENA_CONFIG.points : 0) - (has(arena.hindered) ? ARENA_CONFIG.points : 0)
}
