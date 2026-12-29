import assert from 'node:assert/strict'
import test from 'node:test'
import type { CampaignRunRow } from '../types/database.ts'
import { addLocalRun, describeOutcome, HISTORY_LIMIT, mergeRuns, readLocalRuns, removeLocalRun } from './localHistory.ts'

function run(id: string, createdAt: string, score = 2): CampaignRunRow {
  return {
    id, created_at: createdAt, formation_id: 'f-equilibrada', difficulty: 'medio', battle_mode: 'x1',
    wins: 1, losses: 0, ko_balance: 1, champion: false, unbeaten: false, perfect: false,
    team: [{ role: 'Veloz', pokedexId: 25, name: 'Pikachu', rating: 83, sprite: '' }],
    rounds: [{
      name: '4ª Batalha - Oitavas de Final', opponentId: 'giovanni', opponentName: 'Giovanni', opponentMoment: 'Viridian',
      won: false, playerScore: score, opponentScore: 1, tiebreak: null,
    }],
  }
}

/** Troca o `localStorage` do navegador por um em memória. */
function useStorage(storage: Partial<Storage>) {
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true })
}

function memoryStorage(): Partial<Storage> {
  const items = new Map<string, string>()
  return {
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: key => void items.delete(key),
  }
}

test('junta banco e navegador, em ordem de data e sem repetir a mesma partida', () => {
  const remote = [run('a', '2026-12-02T10:00:00Z')]
  const local = [run('copia-de-a', '2026-12-02T10:00:01Z'), run('b', '2026-12-03T10:00:00Z', 3)]
  assert.deepEqual(mergeRuns(remote, local).map(item => [item.id, item.onlyHere]), [['b', true], ['a', false]])
})

test('guarda, limita e apaga partidas no navegador', () => {
  useStorage(memoryStorage())
  for (let i = 0; i < HISTORY_LIMIT + 5; i++) assert.equal(addLocalRun(run(`r${i}`, '')), true)
  assert.equal(readLocalRuns().length, HISTORY_LIMIT)
  assert.equal(readLocalRuns()[0].id, `r${HISTORY_LIMIT + 4}`)
  removeLocalRun(`r${HISTORY_LIMIT + 4}`)
  assert.equal(readLocalRuns()[0].id, `r${HISTORY_LIMIT + 3}`)
})

test('dado estragado ou navegador sem espaço não derruba o jogo', () => {
  useStorage({ getItem: () => '{quebrado', setItem: () => { throw new Error('cheio') } })
  assert.deepEqual(readLocalRuns(), [])
  assert.equal(addLocalRun(run('a', '')), false)
  useStorage({ getItem: () => '[null, 1, {"id": "x"}]' })
  assert.deepEqual(readLocalRuns(), [])
})

test('diz onde a campanha acabou', () => {
  const lost = run('a', '')
  assert.equal(describeOutcome(lost), 'Eliminado por Giovanni (Oitavas de Final)')
  assert.equal(describeOutcome({ ...lost, champion: true }), 'Campeão da Liga')
  const group = { ...lost.rounds[0], name: '3ª Batalha - Fase de Grupos' }
  assert.equal(describeOutcome({ ...lost, rounds: [group] }), 'Eliminado na fase de grupos')
})
