import assert from 'node:assert/strict'
import test from 'node:test'
import { getRosterCandidates, isCompatible, pickPokemon, rerollTrainer, startDraft } from '../engine/draft.ts'
import { FORMATIONS, type Pokemon, type SlotRole, type TrainerMoment } from '../types/game.ts'
import { buildReel } from './roulette.ts'
import { restoreDraft, toSavedDraft } from './savedDraft.ts'

const ROLES: SlotRole[] = ['Ofensivo', 'Defensivo', 'Veloz', 'Suporte']

function moment(id: string, trainerName: string): TrainerMoment {
  const roster = ROLES.map((role, index) => ({
    id: index + 1, species: `${id}-${role}`, name: role, rating: 80, offense: 80, defense: 80, speed: 80,
    types: ['normal'], roles: [role], primaryRole: role, sprite: '',
  }) satisfies Pokemon)
  return { id, trainerName, momentName: id, title: '', generation: 1, roster }
}

const catalog = [moment('ash-1', 'Ash'), moment('ash-2', 'Ash'), moment('ash-3', 'Ash'), moment('misty', 'Misty'), moment('brock', 'Brock')]

function draftWithOnePick() {
  const start = startDraft(catalog, FORMATIONS[0], 'semente')
  const candidate = getRosterCandidates(start.current)[0]
  const slot = FORMATIONS[0].slots.findIndex(role => isCompatible(candidate, role))
  const pick = pickPokemon(start, catalog, candidate, slot)
  assert.ok(pick.ok)
  return pick.state
}

test('o draft salvo volta igual e segue com os mesmos sorteios', () => {
  const draft = draftWithOnePick()
  const stored = JSON.parse(JSON.stringify(toSavedDraft({ draft, difficulty: 'dificil', battleMode: 'continuo' })))
  const restored = restoreDraft(stored, catalog)
  assert.deepEqual(restored, { draft, difficulty: 'dificil', battleMode: 'continuo' })
  assert.deepEqual(rerollTrainer(restored!.draft, catalog), rerollTrainer(draft, catalog))
})

test('o draft salvo guarda a copa, e um draft antigo, sem ela, ainda abre', () => {
  const draft = draftWithOnePick()
  const restore = (cupId?: string | null) => (
    restoreDraft(JSON.parse(JSON.stringify(toSavedDraft({ draft, difficulty: 'medio', battleMode: 'x1', cupId }))), catalog)
  )
  assert.equal(restore('kanto')?.cupId, 'kanto')
  assert.equal(restore(null)?.cupId, null)
  assert.ok(restore() && !('cupId' in restore()!))
})

test('o draft salvo é descartado quando não serve para o catálogo atual', () => {
  const draft = draftWithOnePick()
  const saved = toSavedDraft({ draft, difficulty: 'medio', battleMode: 'x1' })
  const pickedFrom = saved.team.find(id => id !== null)!.split(':')[0]
  assert.equal(restoreDraft(saved, catalog.filter(item => item.id !== pickedFrom)), null)
  assert.equal(restoreDraft({ ...saved, currentId: 'sumiu' }, catalog), null)
  assert.equal(restoreDraft({ ...saved, team: [] }, catalog), null)
  assert.equal(restoreDraft({ ...saved, difficulty: 'outra' }, catalog), null)
  for (const broken of [null, 'texto', {}, []]) assert.equal(restoreDraft(broken, catalog), null)
})

test('a roleta para no sorteado e não mostra outro momento dele antes', () => {
  const reel = buildReel(catalog, catalog[0], 'treinador', 's')
  assert.equal(reel.at(-1), catalog[0])
  assert.ok(reel.length > 10)
  assert.ok(reel.every((item, index) => index === 0 || item.id !== reel[index - 1].id))
  assert.ok(!reel.some(item => ['ash-2', 'ash-3'].includes(item.id)))
})

test('a roleta de momento só passa momentos do mesmo treinador', () => {
  assert.ok(buildReel(catalog, catalog[1], 'momento', 's').every(item => item.trainerName === 'Ash'))
  assert.deepEqual(buildReel([catalog[3]], catalog[3], 'treinador', 's'), [catalog[3]])
})
