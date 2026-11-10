import assert from 'node:assert/strict'
import test from 'node:test'
import type { Pokemon, TrainerMoment } from '../types/game.ts'
import { getOpponentPoolForRound, getRosterAverageRating } from './trainerRegistry.ts'

function pokemon(species: string, rating: number, slot: number): Pokemon {
  return {
    id: 149,
    rosterSlotId: `fixture:${slot}`,
    species,
    name: species,
    rating,
    offense: rating,
    defense: rating,
    speed: rating,
    types: ['normal'],
    roles: ['Ofensivo'],
    primaryRole: 'Ofensivo',
    sprite: '',
  }
}

const trainers: TrainerMoment[] = [
  {
    id: 'inicio',
    trainerName: 'Início',
    momentName: 'Grupo',
    title: 'Iniciante',
    generation: 1,
    roster: [pokemon('Rattata', 70, 1), pokemon('Pidgey', 72, 2), pokemon('Caterpie', 68, 3)],
  },
  {
    id: 'intermediario',
    trainerName: 'Intermediário',
    momentName: 'Quartas',
    title: 'Líder',
    generation: 4,
    roster: [pokemon('Luxray', 86, 1), pokemon('Raichu', 86, 2), pokemon('Electivire', 88, 3), pokemon('Rotom', 86, 4)],
  },
  {
    id: 'lance-johto',
    trainerName: 'Lance',
    momentName: 'Liga Johto',
    title: 'Campeão',
    generation: 2,
    roster: [
      pokemon('Gyarados', 92, 1),
      pokemon('Aerodactyl', 91, 2),
      pokemon('Charizard', 93, 3),
      pokemon('Dragonite', 94, 4),
      pokemon('Dragonite', 95, 5),
      pokemon('Dragonite', 96, 6),
    ],
  },
]

test('separa os adversários pela força média do elenco', () => {
  const grupos = getOpponentPoolForRound(0, trainers)
  const intermediarios = getOpponentPoolForRound(3, trainers)
  const finais = getOpponentPoolForRound(6, trainers)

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
  const lance = getOpponentPoolForRound(6, trainers).find(trainer => trainer.id === 'lance-johto')

  if (!lance) assert.fail('Lance deveria estar no grupo final')
  assert.equal(lance.roster.filter(pokemon => pokemon.species === 'Dragonite').length, 3)
  assert.equal(new Set(lance.roster.map(pokemon => pokemon.rosterSlotId)).size, 6)
})

