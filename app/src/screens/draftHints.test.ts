import assert from 'node:assert/strict'
import test from 'node:test'
import { FORMATIONS, type Pokemon, type SlotRole } from '../types/game.ts'
import { getBestSlot, getMatchup } from './draftHints.ts'

const poke = (id: string, roles: SlotRole[], primaryRole = roles[0]): Pokemon => ({
  id: 1, rosterSlotId: id, species: id, name: id, rating: 80, offense: 80, defense: 80, speed: 80,
  types: ['fire'], roles, primaryRole, sprite: '',
})
// Ofensivo, Ofensivo, Defensivo, Defensivo, Veloz, Suporte
const [formation] = FORMATIONS
const empty = formation.slots.map(() => null)

test('sugere a função ideal antes da primeira vaga que aceita', () => {
  assert.equal(getBestSlot(empty, formation, poke('a', ['Ofensivo', 'Veloz'], 'Veloz')), 4)
})

test('sem a vaga ideal, sugere outra que aceita; sem vaga livre, nenhuma', () => {
  const team = empty.map((_, index) => (index === 4 ? poke('x', ['Veloz']) : null))
  assert.equal(getBestSlot(team, formation, poke('a', ['Ofensivo', 'Veloz'], 'Veloz')), 0)
  assert.equal(getBestSlot(team, formation, poke('a', ['Veloz'])), null)
  assert.equal(getBestSlot(team, formation, poke('x', ['Ofensivo'])), null)
})

test('marca só vantagem de tipo de verdade, para os dois lados', () => {
  assert.equal(getMatchup({ types: ['water'] }, { types: ['fire'] }), 'forte')
  assert.equal(getMatchup({ types: ['fire'] }, { types: ['water'] }), 'fraco')
  assert.equal(getMatchup({ types: ['normal'] }, { types: ['normal'] }), null)
})
