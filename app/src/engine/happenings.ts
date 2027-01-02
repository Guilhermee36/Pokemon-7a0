import { CUPS, getCupOpponent } from '../data/cups.ts'
import { getOpponentForRound, getTrainerKey } from '../data/trainerRegistry.ts'
import type { TrainerMoment } from '../types/game.ts'
import { chooseOpponentTrio } from './ai.ts'
import { getArena } from './arena.ts'
import type { Campaign, CampaignRound } from './campaign.ts'
import { ARENA_CONFIG } from './config.ts'
import { createSeededRng, pickRandom, type Rng } from './rng.ts'

export interface HappeningOption {
  label: string
  /** Muda a arena desta partida, para os dois times. */
  arenaId?: string
  newOpponent?: 'sorteio' | 'vilao'
  /** Pontos de margem do jogador nesta partida. */
  now?: number
  /** Pontos na partida seguinte, que só existe se esta for vencida. */
  next?: number
}

export interface Happening {
  id: string
  title: string
  text: string
  options: readonly [HappeningOption, HappeningOption]
  /** Rodadas (0 a 6) em que pode acontecer. Sem isto, vale nas duas paradas. */
  rounds?: readonly number[]
}

/** Paradas da campanha: antes das oitavas, sempre; antes da semifinal, em metade das campanhas. */
export const HAPPENING_STOPS = [
  { round: 3, chance: 1 },
  { round: 5, chance: 0.5 },
] as const

export const HAPPENINGS: readonly Happening[] = [
  {
    id: 'invasao',
    title: 'Invasão no estádio',
    text: 'As luzes piscam e um uniforme com uma letra enorme ocupa o banco adversário. "Viemos no lugar dele. Algum problema?"',
    rounds: [3],
    options: [
      { label: 'Aceitar o desafio', newOpponent: 'vilao', next: 2 },
      { label: 'Aproveitar a confusão', now: 2, next: -1 },
    ],
  },
  {
    id: 'desistencia',
    title: 'O adversário perdeu o trem',
    text: 'A Liga oferece trocar o jogo. Você já conhece o elenco dele; o do substituto, não.',
    options: [
      { label: 'Pedir o substituto', newOpponent: 'sorteio' },
      { label: 'Esperar o próximo trem', now: 1 },
    ],
  },
  {
    id: 'cobertura',
    title: 'A cobertura emperrou',
    text: 'Chove de um lado e o sol racha do outro. O zelador só consegue empurrar o teto para um deles.',
    options: [
      { label: 'Deixar chover', arenaId: 'mare' },
      { label: 'Deixar o sol', arenaId: 'vulcao' },
    ],
  },
  {
    id: 'blecaute',
    title: 'Blecaute',
    text: 'O estádio inteiro apaga. A torcida acende os celulares e alguém, no escuro, está rindo.',
    options: [
      { label: 'Jogar no escuro', arenaId: 'noite' },
      { label: 'Puxar energia da tempestade', arenaId: 'tempestade' },
    ],
  },
  {
    id: 'tremor',
    title: 'Tremor de terra',
    text: 'O gramado abriu no meio. A organização tem duas soluções, e nenhuma é boa.',
    options: [
      { label: 'Jogar na lama que subiu', arenaId: 'pantano' },
      { label: 'Subir o jogo para a serra', arenaId: 'cordilheira' },
    ],
  },
  {
    id: 'jardim',
    title: 'O gramado criou vida',
    text: 'Alguém exagerou no adubo. Há cipós nas traves e um zumbido vindo do círculo central.',
    options: [
      { label: 'Deixar crescer', arenaId: 'floresta' },
      { label: 'Tacar fogo', arenaId: 'vulcao' },
    ],
  },
  {
    id: 'festival',
    title: 'Dia de festival',
    text: 'A cidade marcou a festa da névoa e a final de artes marciais no mesmo estádio, na mesma hora que você.',
    options: [
      { label: 'Dividir com a festa', arenaId: 'santuario' },
      { label: 'Dividir com o tatame', arenaId: 'dojo' },
    ],
  },
  {
    id: 'ninho',
    title: 'Um dragão no placar',
    text: 'Ele fez um ninho no telão, e o vento das asas já derrubou dois vendedores de pipoca.',
    options: [
      { label: 'Deixar o ninho em paz', arenaId: 'cordilheira' },
      { label: 'Espantar com água gelada', arenaId: 'mare' },
    ],
  },
  {
    id: 'aposta',
    title: 'Aposta no vestiário',
    text: 'O adversário ri do seu time na frente das câmeras e propõe jogar com vantagem para ele.',
    options: [
      { label: 'Aceitar a provocação', now: -3, next: 3 },
      { label: 'Provocar de volta', now: 3, next: -3 },
    ],
  },
  {
    id: 'vitaminas',
    title: 'O vendedor de vitaminas',
    text: '"Totalmente liberado, chefe." O rótulo está em um idioma que ninguém do seu time reconhece.',
    options: [
      { label: 'Tomar agora', now: 4, next: -3 },
      { label: 'Guardar para depois', now: 0, next: 0 },
    ],
  },
]

/** O que está marcado na campanha. `choice` fica `null` até o jogador decidir. */
export interface PlannedHappening {
  readonly id: string
  readonly round: number
  readonly choice: 0 | 1 | null
}

export const findHappening = (id: string): Happening | undefined => HAPPENINGS.find(item => item.id === id)

/** Na copa dos vilões a invasão não faz sentido: eles já estão lá. */
export function planHappenings(rng: Rng, cupId?: string): PlannedHappening[] {
  const planned: PlannedHappening[] = []
  for (const { round, chance } of HAPPENING_STOPS) {
    if (rng() >= chance) continue
    const pool = HAPPENINGS.filter(item => (
      (item.rounds?.includes(round) ?? true) && !(item.id === 'invasao' && cupId === 'viloes') && !planned.some(other => other.id === item.id)
    ))
    planned.push({ id: pickRandom(pool, rng).id, round, choice: null })
  }
  return planned
}

/** O acontecimento que espera uma decisão antes da partida atual, se houver. */
export function getPendingHappening(campaign: Campaign): { plan: PlannedHappening; happening: Happening } | null {
  if (campaign.status !== 'em-andamento') return null
  const plan = campaign.happenings?.find(item => item.round === campaign.currentRound && item.choice === null)
  const happening = plan && findHappening(plan.id)
  return plan && happening ? { plan, happening } : null
}

/** Aplica a escolha e devolve a campanha nova. Sem acontecimento pendente, devolve a mesma. No Desafio do Dia, o sorteio é igual para todos. */
export function chooseHappening(campaign: Campaign, choice: 0 | 1, trainers: TrainerMoment[], fallbackRng: Rng): Campaign {
  const pending = getPendingHappening(campaign)
  if (!pending) return campaign
  const index = campaign.currentRound
  const rng = campaign.seed ? createSeededRng(`${campaign.seed}:acontecimento:${index}`) : fallbackRng
  const { now = 0, next = 0, arenaId, newOpponent } = pending.happening.options[choice]

  const rounds: CampaignRound[] = campaign.rounds.map((round, i) => {
    const extra = i === index ? now : i === index + 1 ? next : 0
    return extra === 0 ? round : { ...round, happeningBonus: (round.happeningBonus ?? 0) + extra }
  })

  if (arenaId || newOpponent) {
    const round = rounds[index]
    const arena = arenaId ?? round.arenaId
    let { opponent } = round
    if (newOpponent) {
      const used = new Set(rounds.map(item => getTrainerKey(item.opponent)))
      const villains = newOpponent === 'vilao' ? CUPS.find(cup => cup.id === 'viloes') : CUPS.find(cup => cup.id === campaign.cupId)
      opponent = villains ? getCupOpponent(villains, index, trainers, rng, used) : getOpponentForRound(index, trainers, rng, used)
    }
    // O rival também fica sabendo: escala de novo, para a arena nova.
    const trio = chooseOpponentTrio(opponent.roster, [...campaign.team], campaign.difficulty, rng, getArena(arena))
    const opponentLineup = Array.from({ length: round.slotsCount }, (_, i) => trio[i % trio.length])
    rounds[index] = { ...round, opponent, arenaId: arena, opponentLineup }
  }

  return {
    ...campaign,
    rounds,
    happenings: campaign.happenings?.map(item => (item === pending.plan ? { ...item, choice } : item)),
  }
}

const points = (value: number) => `${value > 0 ? '+' : ''}${value} ${Math.abs(value) === 1 ? 'ponto' : 'pontos'}`

/** O que a opção muda, com os números, para o cartão. */
export function describeOption(option: HappeningOption, formatTypes: (types: readonly string[]) => string): string {
  const arena = getArena(option.arenaId)
  const parts = [
    ...(arena ? [`${arena.name}: ${formatTypes(arena.favored)} +${ARENA_CONFIG.points}, ${formatTypes(arena.hindered)} -${ARENA_CONFIG.points}, para os dois times.`] : []),
    ...(option.newOpponent === 'vilao' ? ['O adversário vira um vilão da mesma faixa de força.'] : []),
    ...(option.newOpponent === 'sorteio' ? ['Sorteia outro adversário da mesma faixa de força.'] : []),
    ...(option.now ? [`${points(option.now)} por duelo nesta partida.`] : []),
    ...(option.next ? [`${points(option.next)} por duelo na próxima.`] : []),
  ]
  return parts.join(' ') || 'Nada muda.'
}
