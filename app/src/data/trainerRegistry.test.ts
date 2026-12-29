import assert from 'node:assert/strict'
import test from 'node:test'
import type { Pokemon, TrainerMoment } from '../types/game.ts'
import { createSeededRng } from '../engine/rng.ts'
import { getOpponentForRound, getOpponentPoolForRound, getRosterAverageRating, pickTrainerMoment } from './trainerRegistry.ts'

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

test('sorteia o treinador antes do momento, sem favorecer quem tem mais momentos', () => {
  const [base] = trainers
  const pool = [
    ...Array.from({ length: 10 }, (_, i) => ({ ...base, id: `ash-${i}`, trainerName: 'Ash' })),
    { ...base, id: 'misty', trainerName: 'Misty' },
  ]
  // Percorre uma grade uniforme de sorteios no lugar de números aleatórios.
  const counts = new Map<string, number>()
  for (let trainer = 0; trainer < 10; trainer += 1) {
    for (let moment = 0; moment < 10; moment += 1) {
      const rolls = [(trainer + 0.5) / 10, (moment + 0.5) / 10]
      const { id } = pickTrainerMoment(pool, () => rolls.shift() ?? 0)
      counts.set(id, (counts.get(id) ?? 0) + 1)
    }
  }

  assert.equal(counts.get('misty'), 50)
  for (let i = 0; i < 10; i += 1) assert.equal(counts.get(`ash-${i}`), 5)
  assert.throws(() => pickTrainerMoment([]))
})

test('mantém Lance com seus três Dragonites no grupo final', () => {
  const lance = getOpponentPoolForRound(6, trainers).find(trainer => trainer.id === 'lance-johto')

  if (!lance) assert.fail('Lance deveria estar no grupo final')
  assert.equal(lance.roster.filter(pokemon => pokemon.species === 'Dragonite').length, 3)
  assert.equal(new Set(lance.roster.map(pokemon => pokemon.rosterSlotId)).size, 6)
})


test('adversários são sorteados por treinador, não por momento', () => {
  const pool = [
    ...Array.from({ length: 9 }, (_, i) => ({ ...trainers[0], id: `ash-${i}`, trainerName: 'Ash' })),
    { ...trainers[0], id: 'joey', trainerName: 'Joey' },
  ]
  const rng = createSeededRng('adversarios')
  let ash = 0
  for (let i = 0; i < 2000; i++) if (getOpponentForRound(0, pool, rng).trainerName === 'Ash') ash++
  assert.ok(Math.abs(ash / 2000 - 0.5) < 0.05, `Ash saiu em ${ash} de 2000`)
})
