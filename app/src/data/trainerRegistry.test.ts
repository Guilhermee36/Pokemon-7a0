import assert from 'node:assert/strict'
import test from 'node:test'
import { getOpponentPoolForRound, getRosterAverageRating } from './trainerRegistry.ts'

test('separa os adversários pela força média do elenco', () => {
  const grupos = getOpponentPoolForRound(0)
  const intermediarios = getOpponentPoolForRound(3)
  const finais = getOpponentPoolForRound(6)

  assert.ok(grupos.length > 0)
  assert.ok(intermediarios.length > 0)
  assert.ok(finais.length > 0)
  assert.ok(grupos.every(trainer => getRosterAverageRating(trainer) <= 82))
  assert.ok(intermediarios.every(trainer => {
    const average = getRosterAverageRating(trainer)
    return average > 82 && average < 90.5
  }))
  assert.ok(finais.every(trainer => (
    trainer.roster.length === 6 && getRosterAverageRating(trainer) >= 90.5
  )))
})

test('mantém Lance com seus três Dragonites no grupo final', () => {
  const lance = getOpponentPoolForRound(6).find(trainer => trainer.id === 'lance-johto')

  if (!lance) assert.fail('Lance deveria estar no grupo final')
  assert.equal(lance.roster.filter(pokemon => pokemon.species === 'Dragonite').length, 3)
})
