import assert from 'node:assert/strict'
import test from 'node:test'
import { simulateDuel } from './battle.ts'
import { formatPlayerBonus, SUPPORT_CONFIG, TYPE_CONFIG } from './config.ts'
import { makePokemon } from './fixtures.ts'
import { getOpponentSlotRoles, getSupportBonus } from './support.ts'
import { getTypeMargin, getTypeMultiplier, TYPE_CHART, TYPE_IMMUNE, TYPE_RESISTED_BY } from './types.ts'

const TYPES = Object.keys(TYPE_CHART)

test('multiplicador considera vantagem, resistência, imunidade e o melhor tipo do atacante', () => {
  assert.equal(getTypeMultiplier(['fire'], ['grass', 'steel']), 4)
  assert.equal(getTypeMultiplier(['water'], ['dragon']), 0.5)
  assert.equal(getTypeMultiplier(['electric'], ['water', 'ground']), 0)
  assert.equal(getTypeMultiplier(['ground'], ['fire', 'flying']), 0)
  assert.equal(getTypeMultiplier(['Normal', 'Ghost'], ['ghost']), 2)
})

test('as três tabelas só usam tipos existentes e não se contradizem', () => {
  for (const attacker of TYPES) {
    const relations = [...TYPE_CHART[attacker], ...(TYPE_RESISTED_BY[attacker] ?? []), ...(TYPE_IMMUNE[attacker] ?? [])]
    assert.ok(relations.every(type => TYPES.includes(type)), attacker)
    assert.equal(new Set(relations).size, relations.length, attacker)
  }
})

test('vantagem de tipo fica em até 15 pontos e é simétrica', () => {
  assert.equal(getTypeMargin(['fire'], ['grass', 'steel']), 15)
  assert.equal(getTypeMargin(['water'], ['dragon']), -7.5)
  assert.equal(getTypeMargin(['normal'], ['normal']), 0)
  const pairs = TYPES.flatMap(a => TYPES.map(b => [a, b]))
  for (const mine of pairs) {
    for (const rival of pairs) {
      const margin = getTypeMargin(mine, rival)
      assert.ok(Math.abs(margin) <= TYPE_CONFIG.cap)
      assert.equal(margin + getTypeMargin(rival, mine), 0)
    }
  }
})

test('duelo usa o gerador recebido', () => {
  const duel = (roll: number) => simulateDuel(
    makePokemon(), makePokemon(), undefined, undefined, 0, 0, 0, 0, 0, 0, () => roll
  )
  assert.equal(duel(0).playerProb, 50)
  assert.equal(duel(0.49).winner, 'player')
  assert.equal(duel(0.5).winner, 'opponent')
})

test('suporte segue a mesma regra nos dois lados, e o segundo vale só uma parte', () => {
  const passive = { id: 'p', name: 'p', description: '', effectType: 'team_rating' as const, value: 4 }
  const team = [
    makePokemon({ primaryRole: 'Suporte', passive }),
    makePokemon({ primaryRole: 'Suporte' }), // sem efeito próprio: 3
    makePokemon({ primaryRole: 'Defensivo', passive }), // fora da função: 0
  ]
  const both = 4 + SUPPORT_CONFIG.defaultBonus * SUPPORT_CONFIG.extraSupportShare
  assert.equal(getSupportBonus(team, getOpponentSlotRoles(team)), both)
  assert.equal(getSupportBonus(team, ['Suporte', 'Suporte', 'Defensivo']), both)
  assert.equal(getSupportBonus(team, ['Ofensivo', 'Suporte', 'Ofensivo']), 3)
  assert.equal(getSupportBonus(team, ['Ofensivo', 'Ofensivo', 'Ofensivo']), 0)
  assert.equal(getSupportBonus(team, ['Ofensivo', 'Ofensivo', 'Suporte']), 4)
})

test('ajuste da dificuldade aparece com sinal e vírgula', () => {
  for (const difficulty of ['facil', 'medio', 'dificil'] as const) {
    assert.match(formatPlayerBonus(difficulty), /^(0|[+-]\d+(,\d+)?)$/)
  }
  assert.ok(formatPlayerBonus('facil').startsWith('+'))
})
