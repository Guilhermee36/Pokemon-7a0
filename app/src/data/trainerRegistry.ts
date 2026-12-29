import { type TrainerMoment } from '../types/game.ts'
import { OPPONENT_CONFIG, ROUNDS } from '../engine/config.ts'
import { pickRandom, type Rng } from '../engine/rng.ts'

export function getRosterAverageRating(trainer: TrainerMoment): number {
  return trainer.roster.reduce((sum, pokemon) => sum + pokemon.rating, 0) / trainer.roster.length
}

/** Identifica o treinador, que pode ter vários momentos no catálogo. */
export function getTrainerKey(trainer: TrainerMoment): string {
  return trainer.trainerName.trim().toLowerCase()
}

/**
 * Sorteia primeiro o treinador e depois um de seus momentos. Assim, quem tem
 * muitos momentos cadastrados aparece tanto quanto quem tem apenas um.
 * A ordem do catálogo não altera o resultado de uma mesma semente.
 */
export function pickTrainerMoment(trainers: readonly TrainerMoment[], rng: Rng = Math.random): TrainerMoment {
  if (trainers.length === 0) throw new Error('Nenhum treinador disponível para o sorteio.')

  const byTrainer = new Map<string, TrainerMoment[]>()
  for (const trainer of [...trainers].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    const key = getTrainerKey(trainer)
    byTrainer.set(key, [...(byTrainer.get(key) ?? []), trainer])
  }
  return pickRandom(pickRandom([...byTrainer.values()], rng), rng)
}

export function getOpponentPoolForRound(roundIndex: number, trainers: TrainerMoment[]): TrainerMoment[] {
  if (ROUNDS[roundIndex].stage === 'grupo') {
    return trainers.filter(trainer => getRosterAverageRating(trainer) <= OPPONENT_CONFIG.groupMaxRating)
  }

  if (roundIndex <= 4) {
    return trainers.filter(trainer => {
      const average = getRosterAverageRating(trainer)
      return average > OPPONENT_CONFIG.groupMaxRating
        && average < OPPONENT_CONFIG.finalsMinRating
        && trainer.roster.length >= OPPONENT_CONFIG.middleMinRoster
    })
  }

  return trainers.filter(
    trainer => trainer.roster.length === OPPONENT_CONFIG.finalsRosterSize
      && getRosterAverageRating(trainer) >= OPPONENT_CONFIG.finalsMinRating
  )
}

/**
 * Seleciona adversários calibrados por fase da campanha do 7a0:
 * - Rodadas 1 a 3 (Fase de Grupos): Treinadores de menor rating / NPCs ou líderes iniciais (Joey, Recruta, Brock, Misty).
 * - Rodadas 4 e 5 (Oitavas e Quartas): Treinadores intermediários (Giovanni, Volkner, etc.).
 * - Rodadas 6 e 7 (Semifinal e Final): Apenas lendas, campeões e monstros sagrados com 6 Pokémon (Leon, Cynthia, Red, Steven, Lance, Blue).
 *
 * O sorteio escolhe primeiro o treinador e depois o momento. Quem está em
 * `usedTrainers` (chaves de `getTrainerKey`) só volta se a faixa não tiver mais ninguém.
 */
export function getOpponentForRound(
  roundIndex: number,
  trainers: TrainerMoment[],
  rng: Rng = Math.random,
  usedTrainers: ReadonlySet<string> = new Set()
): TrainerMoment {
  if (trainers.length === 0) throw new Error('Nenhum treinador disponível para a campanha.')

  const pool = getOpponentPoolForRound(roundIndex, trainers)

  // Proteção para o cadastro continuar jogável durante futuras edições.
  const candidates = pool.length > 0 ? pool : trainers
  const fresh = candidates.filter(trainer => !usedTrainers.has(getTrainerKey(trainer)))
  return pickTrainerMoment(fresh.length > 0 ? fresh : candidates, rng)
}
