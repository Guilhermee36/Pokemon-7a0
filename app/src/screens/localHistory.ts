import type { CampaignRunInsert, CampaignRunRow } from '../types/database.ts'
import { readStored, writeStored } from './browserStorage.ts'

const LOCAL_RUNS_KEY = '7a0:historico:v1'
export const HISTORY_LIMIT = 50

/** Partida do histórico e onde ela está guardada. */
export interface HistoryRun extends CampaignRunRow {
  onlyHere: boolean
}

function isRun(value: unknown): value is CampaignRunRow {
  if (typeof value !== 'object' || value === null) return false
  const run = value as Partial<CampaignRunRow>
  return typeof run.id === 'string' && typeof run.created_at === 'string'
    && Array.isArray(run.team) && Array.isArray(run.rounds)
}

export function readLocalRuns(): CampaignRunRow[] {
  const stored = readStored(LOCAL_RUNS_KEY)
  return Array.isArray(stored) ? stored.filter(isRun) : []
}

/** Guarda neste navegador uma partida que o banco ainda não confirmou. */
export function addLocalRun(run: CampaignRunInsert): boolean {
  const runs = [{ ...run, created_at: new Date().toISOString() }, ...readLocalRuns()]
  return writeStored(LOCAL_RUNS_KEY, runs.slice(0, HISTORY_LIMIT))
}

export function removeLocalRun(id: string): void {
  writeStored(LOCAL_RUNS_KEY, readLocalRuns().filter(run => run.id !== id))
}

/** Reconhece a mesma partida nos dois lugares, onde ela tem identificações diferentes. */
function getSignature(run: CampaignRunRow): string {
  return JSON.stringify([
    run.formation_id, run.difficulty, run.battle_mode,
    run.team.map(pokemon => [pokemon.name, pokemon.rating]),
    run.rounds.map(round => [round.opponentId, round.playerScore, round.opponentScore]),
  ])
}

/** Junta o banco e o navegador, da mais recente para a mais antiga. */
export function mergeRuns(remote: readonly CampaignRunRow[], local: readonly CampaignRunRow[]): HistoryRun[] {
  const saved = new Set(remote.map(getSignature))
  return [
    ...remote.map(run => ({ ...run, onlyHere: false })),
    ...local.filter(run => !saved.has(getSignature(run))).map(run => ({ ...run, onlyHere: true })),
  ]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, HISTORY_LIMIT)
}

/** "Campeão da Liga" ou em que fase, e contra quem, a campanha acabou. */
export function describeOutcome(run: CampaignRunRow): string {
  if (run.champion) return 'Campeão da Liga'
  const last = run.rounds.at(-1)
  if (!last) return 'Eliminado'
  const stage = last.name.split(' - ').at(-1)
  return stage === 'Fase de Grupos'
    ? 'Eliminado na fase de grupos'
    : `Eliminado por ${last.opponentName} (${stage})`
}
