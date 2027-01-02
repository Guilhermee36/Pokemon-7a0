import assert from 'node:assert/strict'
import test from 'node:test'
import { makeMoment } from '../engine/fixtures.ts'
import { CUPS, findCup, getCupOpponent } from './cups.ts'

const tier = (prefix: string, rating: number) => Array.from({ length: 4 }, (_, i) => (
  makeMoment(`${prefix}-${i}`, `${prefix} ${i}`, Array.from({ length: 6 }, () => ({ rating })))
))
const villain = makeMoment('faba_game_usum_aether', 'Faba', Array.from({ length: 6 }, () => ({ rating: 86 })))
const trainers = [...tier('grupo', 70), ...tier('meio', 86), villain]

test('a copa filtra os adversários e completa com o catálogo quando falta alguém', () => {
  const cup = findCup('viloes')
  assert.ok(cup)
  const first = () => 0
  assert.equal(getCupOpponent(cup, 3, trainers, first, new Set()).trainerName, 'Faba')
  assert.match(getCupOpponent(cup, 3, trainers, first, new Set(['faba'])).id, /^meio/)
  assert.match(getCupOpponent(cup, 0, trainers, first, new Set()).id, /^grupo/)
})

test('copas têm ids únicos e id desconhecido vira Liga Aberta', () => {
  assert.equal(new Set(CUPS.map(({ id }) => id)).size, CUPS.length)
  assert.equal(findCup('nao-existe'), undefined)
})
