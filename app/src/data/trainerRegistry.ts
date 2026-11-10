import { type TrainerMoment } from '../types/game.ts'
import { POKEMON_DATASET as BASE_TRAINERS } from './trainers.ts'
import { EXPANDED_TRAINER_ROSTER } from './expandedTrainers.ts'

// Junção de todos os treinadores catalogados
export const ALL_TRAINERS: TrainerMoment[] = [
  ...BASE_TRAINERS,
  ...EXPANDED_TRAINER_ROSTER
]

export function getRosterAverageRating(trainer: TrainerMoment): number {
  return trainer.roster.reduce((sum, pokemon) => sum + pokemon.rating, 0) / trainer.roster.length
}

export function getOpponentPoolForRound(roundIndex: number): TrainerMoment[] {
  if (roundIndex <= 2) {
    return ALL_TRAINERS.filter(trainer => getRosterAverageRating(trainer) <= 82)
  }

  if (roundIndex <= 4) {
    return ALL_TRAINERS.filter(trainer => {
      const average = getRosterAverageRating(trainer)
      return average > 82 && average < 90.5 && trainer.roster.length >= 4
    })
  }

  return ALL_TRAINERS.filter(
    trainer => trainer.roster.length === 6 && getRosterAverageRating(trainer) >= 90.5
  )
}

/**
 * Seleciona adversários calibrados por fase da campanha do 7a0:
 * - Rodadas 1 a 3 (Fase de Grupos): Treinadores de menor rating / NPCs ou líderes iniciais (Joey, Recruta, Brock, Misty).
 * - Rodadas 4 e 5 (Oitavas e Quartas): Treinadores intermediários (Giovanni, Volkner, etc.).
 * - Rodadas 6 e 7 (Semifinal e Final): Apenas lendas, campeões e monstros sagrados com 6 Pokémon (Leon, Cynthia, Red, Steven, Lance, Blue).
 */
export function getOpponentForRound(roundIndex: number): TrainerMoment {
  const pool = getOpponentPoolForRound(roundIndex)

  // Proteção para o cadastro continuar jogável durante futuras edições.
  const candidates = pool.length > 0 ? pool : ALL_TRAINERS
  return candidates[Math.floor(Math.random() * candidates.length)]
}
