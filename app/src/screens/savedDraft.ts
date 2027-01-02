import { getRosterCandidates, isCompatible, isDraftComplete, type DraftState } from '../engine/draft.ts'
import { FORMATIONS, type BattleMode, type Difficulty, type TrainerMoment } from '../types/game.ts'

export const SAVED_DRAFT_KEY = '7a0:draft:v1'

/** Guarda só identificações: os atributos voltam do catálogo atual. */
interface SavedDraft {
  seed: string
  draws: number
  formationId: string
  team: (string | null)[]
  trainerRerolls: number
  momentRerolls: number
  currentId: string
  difficulty: Difficulty
  battleMode: BattleMode
  cupId?: string | null
}

export interface ResumableDraft {
  draft: DraftState
  difficulty: Difficulty
  battleMode: BattleMode
  /** Copa do draft, ou `null` na Liga Aberta. Ausente nos drafts salvos antes desta regra. */
  cupId?: string | null
}

export function toSavedDraft({ draft, difficulty, battleMode, cupId }: ResumableDraft): SavedDraft {
  return {
    seed: draft.seed,
    draws: draft.draws,
    formationId: draft.formation.id,
    team: draft.team.map(pokemon => pokemon?.rosterSlotId ?? null),
    trainerRerolls: draft.trainerRerolls,
    momentRerolls: draft.momentRerolls,
    currentId: draft.current.id,
    difficulty,
    battleMode,
    cupId,
  }
}

const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0

/** Remonta o draft salvo, ou devolve `null` se ele não serve mais para o catálogo atual. */
export function restoreDraft(stored: unknown, catalog: readonly TrainerMoment[]): ResumableDraft | null {
  if (typeof stored !== 'object' || stored === null) return null
  const saved = stored as Partial<SavedDraft>
  const formation = FORMATIONS.find(item => item.id === saved.formationId)
  const current = catalog.find(moment => moment.id === saved.currentId)
  if (
    !formation || !current || typeof saved.seed !== 'string'
    || !isCount(saved.draws) || !isCount(saved.trainerRerolls) || !isCount(saved.momentRerolls)
    || !Array.isArray(saved.team) || saved.team.length !== formation.slots.length
    || !['facil', 'medio', 'dificil'].includes(saved.difficulty ?? '')
    || !['x1', 'continuo'].includes(saved.battleMode ?? '')
  ) return null

  const candidates = new Map(catalog.flatMap(getRosterCandidates).map(pokemon => [pokemon.rosterSlotId, pokemon]))
  const team = saved.team.map(id => (id === null ? null : candidates.get(id)))
  const isTeamValid = team.every((pokemon, index) => (
    pokemon === null || (pokemon !== undefined && isCompatible(pokemon, formation.slots[index]))
  ))
  if (!isTeamValid) return null

  const draft: DraftState = {
    seed: saved.seed,
    draws: saved.draws,
    formation,
    team: team.map(pokemon => pokemon ?? null),
    trainerRerolls: saved.trainerRerolls,
    momentRerolls: saved.momentRerolls,
    current,
  }
  if (isDraftComplete(draft)) return null
  const hasCup = saved.cupId === null || typeof saved.cupId === 'string'
  return { draft, difficulty: saved.difficulty!, battleMode: saved.battleMode!, ...(hasCup && { cupId: saved.cupId }) }
}
