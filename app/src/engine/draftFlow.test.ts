import assert from 'node:assert/strict'
import test from 'node:test'
import { FORMATIONS, type TrainerMoment } from '../types/game.ts'
import {
  canFitInTeam, canRerollMoment, forceDraw, getRosterCandidates, isDraftComplete, isDraftStuck, movePokemon,
  pickPokemon, placePokemon, rerollMoment, rerollTrainer, startDraft, type DraftState,
} from './draft.ts'
import { pickTrainerMoment } from '../data/trainerRegistry.ts'
import { makeMoment, makePokemon, withRoles } from './fixtures.ts'
import { createSeededRng } from './rng.ts'

const [formation] = FORMATIONS // Ofensivo x2, Defensivo x2, Veloz, Suporte
const ash = Array.from({ length: 10 }, (_, i) => makeMoment(`ash-${i}`, 'Ash Ketchum'))
const catalog = [...ash, makeMoment('red', 'Red'), makeMoment('misty', 'Misty'), makeMoment('brock', 'Brock')]

function playDraft(seed: string, moments: TrainerMoment[]): DraftState {
  let state = rerollMoment(rerollTrainer(startDraft(moments, formation, seed), moments), moments)
  while (!isDraftComplete(state)) {
    const slot = state.team.indexOf(null)
    const candidate = getRosterCandidates(state.current).find(p => !state.team.some(t => t?.rosterSlotId === p.rosterSlotId))
    assert.ok(candidate)
    const picked = pickPokemon(state, moments, candidate, slot)
    assert.ok(picked.ok)
    state = picked.state
  }
  return state
}

test('sorteia por treinador, não por momento', () => {
  const rng = createSeededRng('sorteio')
  let ashDraws = 0
  for (let i = 0; i < 4000; i++) if (pickTrainerMoment(catalog, rng).trainerName === 'Ash Ketchum') ashDraws++
  // São 4 treinadores: espera 25%, embora o Ash tenha 10 dos 13 momentos.
  assert.ok(Math.abs(ashDraws / 4000 - 0.25) < 0.03, `Ash saiu em ${ashDraws} de 4000`)
})

test('a mesma semente repete o draft inteiro, em qualquer ordem do catálogo', () => {
  assert.deepEqual(playDraft('abc', catalog), playDraft('abc', [...catalog].reverse()))
  const starts = new Set(Array.from({ length: 20 }, (_, i) => startDraft(catalog, formation, `s${i}`).current.id))
  assert.ok(starts.size > 1)
})

test('outro momento é sorteado entre todos os do mesmo treinador', () => {
  const seen = new Set<string>()
  for (let i = 0; i < 200; i++) {
    const state: DraftState = { ...startDraft(catalog, formation, `m${i}`), current: ash[3] }
    const next = rerollMoment(state, catalog)
    assert.equal(next.current.trainerName, 'Ash Ketchum')
    assert.equal(next.momentRerolls, state.momentRerolls - 1)
    seen.add(next.current.id)
  }
  assert.equal(seen.has('ash-3'), false)
  assert.equal(seen.size, 9)
})

test('trocar treinador nunca devolve o mesmo treinador e respeita o limite', () => {
  for (let i = 0; i < 50; i++) {
    const state = startDraft(catalog, formation, `t${i}`)
    assert.notEqual(rerollTrainer(state, catalog).current.trainerName, state.current.trainerName)
  }
  const empty = { ...startDraft(catalog, formation, 'x'), trainerRerolls: 0 }
  assert.equal(rerollTrainer(empty, catalog), empty)
  assert.equal(canRerollMoment({ ...empty, current: makeMoment('red', 'Red') }, catalog), false)
})

test('encaixar em slot ocupado, incompatível ou repetido não altera o time', () => {
  const placed = placePokemon([null, null, null, null, null, null], formation, 0, makePokemon({ rosterSlotId: 'a:0' }))
  assert.ok(placed.ok)
  assert.deepEqual(placePokemon(placed.team, formation, 0, makePokemon({ rosterSlotId: 'b:0' })), { ok: false, reason: 'ocupado' })
  assert.deepEqual(placePokemon(placed.team, formation, 1, makePokemon({ rosterSlotId: 'a:0' })), { ok: false, reason: 'repetido' })
  assert.deepEqual(
    placePokemon(placed.team, formation, 4, makePokemon({ rosterSlotId: 'c:0', ...withRoles('Suporte') })),
    { ok: false, reason: 'incompativel' }
  )
})

test('move para slot vazio e troca dois Pokémon compatíveis', () => {
  const flexible = makePokemon({ species: 'Flexível', ...withRoles('Ofensivo', 'Defensivo') })
  const attacker = makePokemon({ species: 'Atacante', ...withRoles('Ofensivo') })
  const team = [flexible, attacker, null, null, null, null]

  const moved = movePokemon(team, formation, 0, 2)
  assert.ok(moved.ok)
  assert.deepEqual(moved.team, [null, attacker, flexible, null, null, null])
  const swapped = movePokemon(team, formation, 0, 1)
  assert.ok(swapped.ok)
  assert.deepEqual(swapped.team.slice(0, 2), [attacker, flexible])
  // O atacante não pode ir para o slot Defensivo do flexível.
  assert.equal(movePokemon([null, attacker, flexible, null, null, null], formation, 2, 1).ok, false)
  assert.equal(movePokemon(team, formation, 5, 0).ok, false)
})

test('reconhece quem só cabe depois de remanejar o time', () => {
  const flexible = makePokemon({ rosterSlotId: 'a:0', ...withRoles('Ofensivo', 'Defensivo') })
  const attacker = makePokemon({ rosterSlotId: 'a:1', ...withRoles('Ofensivo') })
  const candidate = makePokemon({ rosterSlotId: 'b:0', ...withRoles('Ofensivo') })
  assert.equal(canFitInTeam([flexible, attacker, null, null, null, null], formation, candidate), true)
  assert.equal(canFitInTeam([attacker, makePokemon({ rosterSlotId: 'a:2', ...withRoles('Ofensivo') }), null, null, null, null], formation, candidate), false)
})

test('draft travado libera um sorteio só com quem cabe, e apenas nesse caso', () => {
  const attackers = makeMoment('atacantes', 'Atacantes', [withRoles('Ofensivo')])
  const supporters = makeMoment('suportes', 'Suportes', [withRoles('Suporte')])
  const filled = (role: 'Ofensivo' | 'Defensivo' | 'Veloz', i: number) => makePokemon({ rosterSlotId: `t:${i}`, ...withRoles(role) })
  const state: DraftState = {
    ...startDraft([attackers], formation, 'trava'),
    team: [filled('Ofensivo', 0), filled('Ofensivo', 1), filled('Defensivo', 2), filled('Defensivo', 3), filled('Veloz', 4), null],
    trainerRerolls: 0,
    momentRerolls: 0,
  }
  const moments = [attackers, supporters]

  assert.equal(isDraftStuck(state, moments), true)
  for (let i = 0; i < 20; i++) assert.equal(forceDraw({ ...state, seed: `f${i}` }, moments).current.id, 'suportes')

  const withReroll = { ...state, trainerRerolls: 1 }
  assert.equal(isDraftStuck(withReroll, moments), false)
  assert.equal(forceDraw(withReroll, moments), withReroll)
  assert.throws(() => forceDraw(state, [attackers]))
})
