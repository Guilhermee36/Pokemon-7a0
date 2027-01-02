import assert from 'node:assert/strict'
import test from 'node:test'
import { FORMATIONS } from '../types/game.ts'
import { createCampaign, playRound, type Campaign } from './campaign.ts'
import { makeMoment, makePokemon, withRoles } from './fixtures.ts'
import { createSeededRng } from './rng.ts'
import { getSwapOffers, getSwapSlots, getSwapsLeft, getTeamAt, swapPokemon } from './troca.ts'

const [formation] = FORMATIONS // Ofensivo x2, Defensivo x2, Veloz, Suporte

/** Time de rating 99 contra rivais fracos, ou o contrário, até a primeira partida ter o resultado pedido. */
function afterFirstRound(won: boolean, roster = Array.from({ length: 6 }, () => withRoles('Veloz'))): Campaign {
  const team = formation.slots.map(() => makePokemon({ rating: won ? 99 : 50, offense: won ? 99 : 50 }))
  const trainers = Array.from({ length: 8 }, (_, i) => makeMoment(`rival-${i}`, `Rival ${i}`, roster))
  for (let i = 0; i < 200; i++) {
    const rng = createSeededRng(`troca:${i}`)
    const start = createCampaign({ team, formation, trainers, difficulty: 'facil', mode: 'x1' }, rng)
    const next = playRound(start, [0, 1, 2], rng)
    if (next.rounds[0].result?.won === won) return next
  }
  throw new Error('Nenhuma semente deu o resultado pedido.')
}

test('só oferece troca depois de uma vitória, com quem o rival escalou', () => {
  const won = afterFirstRound(true)
  const { opponent, opponentLineup } = won.rounds[0]
  assert.deepEqual(
    getSwapOffers(won).map(offer => offer.rosterSlotId),
    opponentLineup.map(index => `${opponent.id}:${index}`),
  )
  assert.deepEqual(getSwapOffers(afterFirstRound(false)), [])
  assert.deepEqual(getSwapOffers({ ...won, currentRound: 0 }), [])
  assert.deepEqual(getSwapOffers({ ...won, status: 'eliminado' }), [])
})

test('elenco curto não repete a mesma oferta', () => {
  const offers = getSwapOffers(afterFirstRound(true, [withRoles('Veloz')]))
  assert.equal(offers.length, 1)
})

test('troca no slot compatível, uma vez por campanha, sem mudar o que já foi jogado', () => {
  const before = afterFirstRound(true)
  const [offer] = getSwapOffers(before)
  assert.deepEqual(getSwapSlots(before, offer), [4]) // Único slot Veloz da formação.
  assert.deepEqual(swapPokemon(before, offer.rosterSlotId!, 0), { ok: false, reason: 'incompativel' })
  assert.deepEqual(swapPokemon(before, 'outro:0', 4), { ok: false, reason: 'fora-da-oferta' })

  const result = swapPokemon(before, offer.rosterSlotId!, 4)
  assert.ok(result.ok)
  assert.equal(result.campaign.team[4], result.campaign.swaps?.[0].received)
  assert.equal(result.campaign.swaps?.[0].given, before.team[4])
  assert.equal(result.campaign.rounds, before.rounds)
  assert.notEqual(before.team[4], result.campaign.team[4])
  assert.equal(getSwapsLeft(result.campaign), 0)
  assert.deepEqual(swapPokemon(result.campaign, offer.rosterSlotId!, 4), { ok: false, reason: 'indisponivel' })
})

test('a troca continua registrada depois da próxima partida e do salvamento', () => {
  const before = afterFirstRound(true)
  const result = swapPokemon(before, getSwapOffers(before)[0].rosterSlotId!, 4)
  assert.ok(result.ok)
  const saved: Campaign = JSON.parse(JSON.stringify(result.campaign))
  const next: Campaign = playRound(saved, [4, 0, 1], createSeededRng('depois'))
  assert.equal(next.swaps?.length, 1)
  assert.equal(next.rounds[1].result?.duels[0].playerPokemon.rosterSlotId, result.campaign.team[4].rosterSlotId)
  assert.equal(getSwapsLeft(next), 0)
})

test('o time de uma partida antiga não muda com a troca', () => {
  const given = makePokemon({ species: 'Antigo' })
  const received = makePokemon({ species: 'Novo' })
  const campaign = { team: [received], swaps: [{ roundIndex: 1, slotIndex: 0, given, received }] } as unknown as Campaign
  assert.deepEqual([0, 1, 2].map(round => getTeamAt(campaign, round)[0].species), ['Antigo', 'Antigo', 'Novo'])
})
