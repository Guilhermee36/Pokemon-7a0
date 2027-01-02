import type { BattleMode, Difficulty, Formation } from '../types/game.ts'
import { FORMATIONS } from '../types/game.ts'
import { summarizeCampaign, type Campaign } from './campaign.ts'
import { createSeededRng, pickRandom } from './rng.ts'

/**
 * Desafio do Dia: a data vira a semente. Com o mesmo catálogo, todos recebem a
 * mesma formação, os mesmos sorteios, adversários, arenas e regras.
 */
const SEED_PREFIX = 'diario:'
const FIRST_DAY = '2026-12-31'
const DAY_MS = 86_400_000
const KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export interface DailyChallenge {
  /** Dia no formato AAAA-MM-DD, no horário de quem joga. */
  key: string
  /** Número do desafio, a partir de 1. */
  number: number
  seed: string
  formation: Formation
  difficulty: Difficulty
  mode: BattleMode
}

export function getDayKey(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Dias inteiros entre duas chaves. Usa UTC para o horário de verão não atrapalhar. */
function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS)
}

export function getDailyChallenge(key: string): DailyChallenge {
  const seed = `${SEED_PREFIX}${key}`
  const rng = createSeededRng(`${seed}:regras`)
  return {
    key,
    number: daysBetween(FIRST_DAY, key) + 1,
    seed,
    formation: pickRandom(FORMATIONS, rng),
    difficulty: 'medio',
    mode: pickRandom(['x1', 'continuo'] as const, rng),
  }
}

/** Dia do desafio a partir da semente, ou `null` em um jogo comum. */
export function getDailyKey(seed: string | undefined): string | null {
  if (!seed?.startsWith(SEED_PREFIX)) return null
  const key = seed.slice(SEED_PREFIX.length)
  return KEY_PATTERN.test(key) ? key : null
}

export interface DailyResult {
  readonly wins: number
  readonly champion: boolean
  readonly text: string
}

/** Resultado de cada dia. Só o primeiro resultado do dia conta. */
export type DailyLog = Readonly<Record<string, DailyResult>>

export function describeDaily(campaign: Campaign): string {
  const challenge = getDailyChallenge(getDailyKey(campaign.seed) ?? FIRST_DAY)
  const { champion, wins, koBalance } = summarizeCampaign(campaign)
  const squares = campaign.rounds.map(({ result }) => (result ? (result.won ? '🟩' : '🟥') : '⬛')).join('')
  const last = campaign.rounds[campaign.currentRound].name.split(' - ').at(-1)
  const [year, month, day] = challenge.key.split('-')
  return [
    `7a0 Pokémon · Desafio #${challenge.number} (${day}/${month}/${year})`,
    squares,
    `${champion ? '🏆 Campeão da Liga' : `Parei em: ${last}`} · ${wins}/7 · KOs ${koBalance > 0 ? '+' : ''}${koBalance}`,
  ].join('\n')
}

export function addDailyResult(log: DailyLog, campaign: Campaign): DailyLog {
  const key = getDailyKey(campaign.seed)
  if (!key || Object.hasOwn(log, key)) return log
  const { wins, champion } = summarizeCampaign(campaign)
  return { ...log, [key]: { wins, champion, text: describeDaily(campaign) } }
}

/** Dias diferentes já jogados. Não zera se a pessoa faltar. */
export const countDailyDays = (log: DailyLog): number => Object.keys(log).length

export function restoreDailyLog(stored: unknown): DailyLog {
  if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) return {}
  return Object.fromEntries(Object.entries(stored).filter(([key, value]) => (
    KEY_PATTERN.test(key) && typeof value === 'object' && value !== null
    && Number.isInteger(value.wins) && typeof value.champion === 'boolean' && typeof value.text === 'string'
  ))) as DailyLog
}
