import type { DuelBreakdown, DuelResult } from '../engine/battle.ts'

export interface DuelStory {
  /** Chance que o vencedor tinha antes da luta, em %. */
  winnerChance: number
  isUpset: boolean
  headline: string
  /** Até dois motivos que mais pesaram a favor de quem venceu, do maior para o menor. */
  reasons: string[]
}

/** Até esta chance a vitória é zebra; a partir de 100 menos isto, é de favorito. */
const UPSET_UP_TO = 30
/** Vantagens menores que isto não mudam a leitura da luta. */
const MIN_POINTS = 1

const REASONS: [label: string, points: (breakdown: DuelBreakdown) => number][] = [
  ['vantagem de tipo', b => b.typeDiff],
  ['rating maior', b => b.ratingDiff],
  ['ataque contra defesa', b => b.statDiff],
  ['mais velocidade', b => b.speedDiff],
  ['iniciativa sobre atacante frágil', b => b.tacticalDiff],
  ['função ideal', b => b.positionDiff],
  ['arena a favor', b => b.arenaDiff ?? 0],
  ['suporte do time', b => b.supportBonus],
  ['rival cansado', b => -b.fatiguePenalty],
  ['rival com tipos repetidos', b => b.redundancyDiff],
  ['ajuste da dificuldade', b => b.difficultyBonus],
]

/** Conta a luta com os números que o motor já calculou. Não decide nem altera resultado. */
export function getDuelStory({ winner, playerProb, opponentProb, breakdown }: DuelResult): DuelStory {
  const winnerChance = winner === 'player' ? playerProb : opponentProb
  const side = winner === 'player' ? 1 : -1
  const reasons = REASONS
    .map(([label, points]) => ({ label, points: points(breakdown) * side }))
    .filter(({ points }) => points >= MIN_POINTS)
    .sort((a, b) => b.points - a.points)
    .slice(0, 2)
    .map(({ label }) => label)

  const isUpset = winnerChance <= UPSET_UP_TO
  const headline = isUpset ? (winner === 'player' ? 'Zebra!' : 'Zebra contra você.')
    : winnerChance >= 100 - UPSET_UP_TO ? 'Deu o favorito.'
    : 'Luta equilibrada.'
  return { winnerChance, isUpset, headline, reasons }
}
