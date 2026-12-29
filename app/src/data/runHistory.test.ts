import assert from 'node:assert/strict'
import test from 'node:test'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createCampaign, skipCampaign, summarizeCampaign, type Campaign } from '../engine/campaign.ts'
import { makeMoment, makePokemon } from '../engine/fixtures.ts'
import { createSeededRng } from '../engine/rng.ts'
import { FORMATIONS } from '../types/game.ts'
import type { CampaignRunInsert } from '../types/database.ts'
import { createRunHistory, toRunInsert } from './runHistory.ts'

const newCampaign = (seed: string) => createCampaign({
  team: Array.from({ length: 6 }, (_, index) => makePokemon({ id: index + 1, name: `Pokémon ${index + 1}` })),
  formation: FORMATIONS[0],
  trainers: [makeMoment('rival')],
  difficulty: 'medio',
  mode: 'x1',
}, createSeededRng(seed))
const finish = (seed: string): Campaign => skipCampaign(newCampaign(seed), createSeededRng(seed))

type Reply = { error: { message: string; code?: string } | null }

/** Supabase de mentira: guarda o que foi enviado e responde o que o teste mandar. */
function fakeClient(reply: () => Promise<Reply>, signInError: Error | null = null) {
  const sent: CampaignRunInsert[] = []
  let session: object | null = null
  let signIns = 0
  const client = {
    auth: {
      getSession: async () => ({ data: { session }, error: null }),
      signInAnonymously: async () => {
        signIns++
        if (!signInError) session = {}
        return { error: signInError }
      },
    },
    from: () => ({
      insert: (row: CampaignRunInsert) => {
        sent.push(row)
        return reply()
      },
    }),
  }
  return { client: client as unknown as SupabaseClient, sent, signIns: () => signIns }
}
const ok = async (): Promise<Reply> => ({ error: null })

test('o registro traz time, partidas jogadas e conquistas', () => {
  const campaign = finish('registro')
  const run = toRunInsert(campaign, 'id')
  const summary = summarizeCampaign(campaign)

  assert.equal(run.team.length, 6)
  assert.deepEqual(run.team.map(pokemon => pokemon.role), FORMATIONS[0].slots)
  assert.equal(run.rounds.length, summary.wins + summary.losses)
  assert.equal(run.rounds.filter(round => round.won).length, summary.wins)
  assert.equal(run.champion, summary.champion)
  assert.equal(run.ko_balance, summary.koBalance)
})

test('a mesma campanha é gravada uma vez e o jogador é reaproveitado', async () => {
  const { client, sent, signIns } = fakeClient(ok)
  const { saveRun } = createRunHistory(client)
  const campaign = finish('a')

  await Promise.all([saveRun(campaign), saveRun(campaign)])
  assert.deepEqual(await saveRun(campaign), { saved: true })
  assert.equal(sent.length, 1)

  await saveRun(finish('b'))
  assert.equal(sent.length, 2)
  assert.notEqual(sent[0].id, sent[1].id)
  assert.equal(signIns(), 1)
})

test('falhas não lançam erro, e a nova tentativa usa o mesmo id', async () => {
  const replies: (() => Promise<Reply>)[] = [
    async () => ({ error: { message: 'tabela ausente' } }),
    async () => { throw new TypeError('sem internet') },
    async () => ({ error: { message: 'duplicate key', code: '23505' } }),
  ]
  const { client, sent } = fakeClient(() => replies[sent.length - 1]())
  const { saveRun } = createRunHistory(client)
  const campaign = finish('falha')

  assert.deepEqual(await saveRun(campaign), { saved: false, reason: 'tabela ausente' })
  assert.deepEqual(await saveRun(campaign), { saved: false, reason: 'sem internet' })
  assert.deepEqual(await saveRun(campaign), { saved: true })
  assert.equal(new Set(sent.map(run => run.id)).size, 1)
})

test('login recusado, demora e campanha em andamento não gravam', async () => {
  const refused = fakeClient(ok, new Error('login anônimo desligado'))
  assert.deepEqual(
    await createRunHistory(refused.client).saveRun(finish('c')),
    { saved: false, reason: 'login anônimo desligado' },
  )
  assert.equal(refused.sent.length, 0)

  const slow = fakeClient(() => new Promise(() => {}))
  assert.equal((await createRunHistory(slow.client, 10).saveRun(finish('d'))).saved, false)

  const running = fakeClient(ok)
  assert.equal((await createRunHistory(running.client).saveRun(newCampaign('e'))).saved, false)
  assert.equal(running.sent.length, 0)
})
