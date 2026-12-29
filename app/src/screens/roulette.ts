import { getTrainerKey, pickTrainerMoment } from '../data/trainerRegistry.ts'
import { createSeededRng } from '../engine/rng.ts'
import type { TrainerMoment } from '../types/game.ts'

/** O que está girando: todos os treinadores ou só os momentos do atual. */
export type RouletteKind = 'treinador' | 'momento'

export const ROULETTE_MS = 1800
const REEL_LENGTH = 16

/**
 * Nomes que passam na roleta, terminando no que já foi sorteado pelo motor.
 * É só efeito visual: não muda nem repete o sorteio.
 */
export function buildReel(
  catalog: readonly TrainerMoment[],
  current: TrainerMoment,
  kind: RouletteKind,
  seed: string
): TrainerMoment[] {
  const rng = createSeededRng(`roleta:${seed}`)
  const isSameTrainer = (moment: TrainerMoment) => getTrainerKey(moment) === getTrainerKey(current)
  const pool = catalog.filter(moment => (
    kind === 'momento' ? isSameTrainer(moment) : isSameTrainer(moment) === (moment.id === current.id)
  ))

  // Monta de trás para a frente, sem repetir o vizinho.
  const reel = [current]
  while (reel.length < REEL_LENGTH) {
    const others = pool.filter(moment => moment.id !== reel[0].id)
    if (others.length === 0) break
    reel.unshift(pickTrainerMoment(others, rng))
  }
  return reel
}
