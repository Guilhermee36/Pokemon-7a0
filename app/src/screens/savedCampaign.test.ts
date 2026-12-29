import assert from 'node:assert/strict'
import test from 'node:test'
import { createCampaign, playRound, skipCampaign } from '../engine/campaign.ts'
import { createSeededRng } from '../engine/rng.ts'
import { FORMATIONS, type Pokemon, type TrainerMoment } from '../types/game.ts'
import { describeCatalogError, formatTypes } from './labels.ts'
import { restoreCampaign } from './savedCampaign.ts'

const formation = FORMATIONS[0]
const team = formation.slots.map((role, index): Pokemon => ({
  id: index, species: `P${index}`, name: `P${index}`, rating: 80, offense: 80, defense: 80, speed: 80,
  types: ['normal'], roles: [role], primaryRole: role, sprite: '',
}))
const trainers: TrainerMoment[] = [
  { id: 't', trainerName: 'Teste', momentName: 'm', title: '', generation: 1, roster: team },
]
const start = createCampaign({ team, formation, trainers, difficulty: 'medio', mode: 'x1' }, createSeededRng('a'))
const roundTrip = (value: unknown): unknown => JSON.parse(JSON.stringify(value))

test('a campanha volta igual e segue com os mesmos resultados', () => {
  const played = playRound(start, [0, 1, 2], createSeededRng('b'))
  const saved = { campaign: played, phase: 'battle-running', shownRound: 0, currentDuelStep: 1 }
  const restored = restoreCampaign(roundTrip(saved))
  assert.deepEqual(restored, saved)
  assert.deepEqual(
    skipCampaign(restored!.campaign, createSeededRng('c')),
    skipCampaign(played, createSeededRng('c'))
  )
})

test('campanha estragada ou em ponto impossível é descartada', () => {
  const saved = { campaign: start, phase: 'battle-strategy', shownRound: 0, currentDuelStep: 0 }
  assert.ok(restoreCampaign(roundTrip(saved)))
  for (const broken of [
    null, 'x', {}, { ...saved, campaign: {} },
    { ...saved, phase: 'results' },
    { ...saved, phase: 'battle-running' }, // a luta ainda não aconteceu
    { ...saved, campaign: { ...start, status: 'eliminado' } },
    { ...saved, campaign: { ...start, rounds: [] } },
    { ...saved, campaign: { ...start, team: [null] } },
  ]) assert.equal(restoreCampaign(roundTrip(broken)), null)
})

test('textos: tipos em português e erro de rede sem trecho técnico', () => {
  assert.equal(formatTypes(['dragon', 'Flying', 'novo']), 'Dragão / Voador / novo')
  assert.doesNotMatch(describeCatalogError(new Error('Falha ao carregar treinadores: TypeError: Failed to fetch')), /fetch/i)
  assert.equal(describeCatalogError(new Error('O banco não possui treinadores.')), 'O banco não possui treinadores.')
})
