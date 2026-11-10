import assert from 'node:assert/strict'
import test from 'node:test'
import { createDraftCandidate, isRosterSlotAlreadyInTeam } from './draft.ts'
import type { Pokemon } from '../types/game'

const dragonite: Pokemon = {
  id: 149,
  species: 'Dragonite',
  name: 'Dragonite do Lance',
  rating: 93,
  offense: 94,
  defense: 88,
  speed: 80,
  types: ['dragon', 'flying'],
  roles: ['Ofensivo', 'Defensivo'],
  primaryRole: 'Ofensivo',
  trainerId: 'lance',
  sprite: ''
}

test('permite exemplares repetidos da mesma espécie em vagas diferentes', () => {
  const primeiro = createDraftCandidate('lance-johto', 0, dragonite)
  const segundo = createDraftCandidate('lance-johto', 4, dragonite)
  const terceiro = createDraftCandidate('lance-johto', 5, dragonite)

  assert.notEqual(primeiro.rosterSlotId, segundo.rosterSlotId)
  assert.notEqual(segundo.rosterSlotId, terceiro.rosterSlotId)
  assert.equal(isRosterSlotAlreadyInTeam([primeiro], segundo), false)
  assert.equal(isRosterSlotAlreadyInTeam([primeiro, segundo], terceiro), false)
})

test('bloqueia apenas a mesma vaga do roster selecionada duas vezes', () => {
  const primeiro = createDraftCandidate('lance-johto', 0, dragonite)
  const mesmaVaga = createDraftCandidate('lance-johto', 0, dragonite)

  assert.equal(isRosterSlotAlreadyInTeam([primeiro], mesmaVaga), true)
})
