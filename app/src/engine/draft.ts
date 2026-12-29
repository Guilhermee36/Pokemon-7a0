import type { Formation, Pokemon, SlotRole, TrainerMoment } from '../types/game.ts'
import { DRAFT_CONFIG } from './config.ts'
import { getTrainerKey, pickTrainerMoment } from '../data/trainerRegistry.ts'
import { createSeededRng } from './rng.ts'

/**
 * O número da Pokédex identifica uma espécie, mas um treinador pode ter
 * vários exemplares dela. A posição no roster identifica cada exemplar.
 */
export function createRosterSlotId(trainerMomentId: string, rosterIndex: number): string {
  return `${trainerMomentId}:${rosterIndex}`
}

export function createDraftCandidate(
  trainerMomentId: string,
  rosterIndex: number,
  pokemon: Pokemon
): Pokemon {
  return {
    ...pokemon,
    rosterSlotId: createRosterSlotId(trainerMomentId, rosterIndex)
  }
}

export function isRosterSlotAlreadyInTeam(
  team: readonly (Pokemon | null)[],
  candidate: Pokemon
): boolean {
  if (!candidate.rosterSlotId) return team.some(pokemon => pokemon === candidate)
  return team.some(pokemon => pokemon?.rosterSlotId === candidate.rosterSlotId)
}

export type Team = readonly (Pokemon | null)[]

export type TeamChange =
  | { ok: true; team: (Pokemon | null)[] }
  | { ok: false; reason: 'repetido' | 'incompativel' | 'ocupado' | 'vazio' }

export function isCompatible(pokemon: Pokemon, slotRole: SlotRole): boolean {
  return pokemon.roles.includes(slotRole)
}

/** Coloca um Pokémon em um slot vazio. Nunca apaga quem já está no time. */
export function placePokemon(
  team: Team,
  formation: Formation,
  slotIndex: number,
  candidate: Pokemon
): TeamChange {
  if (isRosterSlotAlreadyInTeam([...team], candidate)) return { ok: false, reason: 'repetido' }
  if (!isCompatible(candidate, formation.slots[slotIndex])) return { ok: false, reason: 'incompativel' }
  if (team[slotIndex]) return { ok: false, reason: 'ocupado' }
  return { ok: true, team: team.map((pokemon, index) => (index === slotIndex ? candidate : pokemon)) }
}

/** Move um Pokémon para um slot vazio ou troca dois de lugar, se as funções permitirem. */
export function movePokemon(
  team: Team,
  formation: Formation,
  fromIndex: number,
  toIndex: number
): TeamChange {
  const moving = team[fromIndex]
  if (!moving) return { ok: false, reason: 'vazio' }
  const displaced = team[toIndex]
  if (
    !isCompatible(moving, formation.slots[toIndex])
    || (displaced && !isCompatible(displaced, formation.slots[fromIndex]))
  ) {
    return { ok: false, reason: 'incompativel' }
  }
  const next = [...team]
  next[fromIndex] = displaced
  next[toIndex] = moving
  return { ok: true, team: next }
}

/**
 * Diz se o candidato cabe no time, direto em um slot vazio ou depois de
 * remanejar quem já está nele.
 */
export function canFitInTeam(team: Team, formation: Formation, candidate: Pokemon): boolean {
  if (isRosterSlotAlreadyInTeam([...team], candidate)) return false
  const visited = new Set<number>()

  // Procura um slot para o Pokémon; se estiver ocupado, tenta realocar o ocupante.
  const findSlot = (pokemon: Pokemon): boolean => formation.slots.some((role, index) => {
    if (visited.has(index) || !isCompatible(pokemon, role)) return false
    visited.add(index)
    const occupant = team[index]
    return !occupant || findSlot(occupant)
  })

  return findSlot(candidate)
}

/** Estado do draft. É só dado: pode ser salvo e retomado depois. */
export interface DraftState {
  readonly seed: string
  /** Quantos sorteios já aconteceram. Com a semente, define o próximo. */
  readonly draws: number
  readonly formation: Formation
  readonly team: Team
  readonly trainerRerolls: number
  readonly momentRerolls: number
  readonly current: TrainerMoment
}

type Catalog = readonly TrainerMoment[]

function drawNext(state: Pick<DraftState, 'seed' | 'draws'>, pool: Catalog) {
  return {
    current: pickTrainerMoment(pool, createSeededRng(`${state.seed}:${state.draws}`)),
    draws: state.draws + 1,
  }
}

/** Momentos com pelo menos um Pokémon que ainda cabe no time. */
function getPlayableMoments(state: Pick<DraftState, 'team' | 'formation'>, catalog: Catalog): TrainerMoment[] {
  return catalog.filter(moment => getRosterCandidates(moment)
    .some(candidate => canFitInTeam(state.team, state.formation, candidate)))
}

/** Elenco do momento com a identificação de vaga que o draft usa. */
export function getRosterCandidates(moment: TrainerMoment): Pokemon[] {
  return moment.roster.map((pokemon, index) => createDraftCandidate(moment.id, index, pokemon))
}

export function isDraftComplete(state: DraftState): boolean {
  return state.team.every(pokemon => pokemon !== null)
}

export function startDraft(catalog: Catalog, formation: Formation, seed: string): DraftState {
  return {
    seed,
    formation,
    team: formation.slots.map(() => null),
    trainerRerolls: DRAFT_CONFIG.trainerRerolls,
    momentRerolls: DRAFT_CONFIG.momentRerolls,
    ...drawNext({ seed, draws: 0 }, catalog),
  }
}

function getOtherTrainers(state: DraftState, catalog: Catalog): TrainerMoment[] {
  return catalog.filter(moment => getTrainerKey(moment) !== getTrainerKey(state.current))
}

function getOtherMoments(state: DraftState, catalog: Catalog): TrainerMoment[] {
  return catalog.filter(moment => (
    getTrainerKey(moment) === getTrainerKey(state.current) && moment.id !== state.current.id
  ))
}

export function canRerollTrainer(state: DraftState, catalog: Catalog): boolean {
  return state.trainerRerolls > 0 && getOtherTrainers(state, catalog).length > 0
}

export function canRerollMoment(state: DraftState, catalog: Catalog): boolean {
  return state.momentRerolls > 0 && getOtherMoments(state, catalog).length > 0
}

/** Troca de treinador. Sem troca disponível, devolve o mesmo estado. */
export function rerollTrainer(state: DraftState, catalog: Catalog): DraftState {
  if (!canRerollTrainer(state, catalog)) return state
  return {
    ...state,
    ...drawNext(state, getOtherTrainers(state, catalog)),
    trainerRerolls: state.trainerRerolls - 1,
  }
}

/** Sorteia outro momento do mesmo treinador. Sem troca disponível, devolve o mesmo estado. */
export function rerollMoment(state: DraftState, catalog: Catalog): DraftState {
  if (!canRerollMoment(state, catalog)) return state
  return {
    ...state,
    ...drawNext(state, getOtherMoments(state, catalog)),
    momentRerolls: state.momentRerolls - 1,
  }
}

/** Encaixa um Pokémon do momento atual e, se ainda houver vaga, sorteia o próximo treinador. */
export function pickPokemon(
  state: DraftState,
  catalog: Catalog,
  candidate: Pokemon,
  slotIndex: number
): { ok: true; state: DraftState } | Extract<TeamChange, { ok: false }> {
  const change = placePokemon(state.team, state.formation, slotIndex, candidate)
  if (!change.ok) return change
  const next = { ...state, team: change.team }
  return { ok: true, state: isDraftComplete(next) ? next : { ...next, ...drawNext(next, catalog) } }
}

/** Nada do momento atual cabe, nem remanejando o time, e não há troca disponível. */
export function isDraftStuck(state: DraftState, catalog: Catalog): boolean {
  return !isDraftComplete(state)
    && !canRerollTrainer(state, catalog)
    && !canRerollMoment(state, catalog)
    && getPlayableMoments(state, [state.current]).length === 0
}

/**
 * Saída para o draft travado: sorteio sem custo, só entre momentos que têm
 * alguém que cabe. Fora da trava, devolve o mesmo estado.
 */
export function forceDraw(state: DraftState, catalog: Catalog): DraftState {
  if (!isDraftStuck(state, catalog)) return state
  const playable = getPlayableMoments(state, catalog)
  if (playable.length === 0) throw new Error('Nenhum Pokémon do catálogo cabe nos slots restantes.')
  return { ...state, ...drawNext(state, playable) }
}
