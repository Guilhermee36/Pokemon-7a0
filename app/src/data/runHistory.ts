import type { SupabaseClient } from '@supabase/supabase-js'
import { summarizeCampaign, type Campaign } from '../engine/campaign.ts'
import type { CampaignRunInsert, CampaignRunRow } from '../types/database.ts'

/** Tempo máximo de espera pela gravação, para nada ficar pendente sem internet. */
const SAVE_TIMEOUT_MS = 15_000
const DUPLICATE_KEY = '23505'

const RUN_COLUMNS = [
  'id',
  'formation_id',
  'difficulty',
  'battle_mode',
  'wins',
  'losses',
  'ko_balance',
  'champion',
  'unbeaten',
  'perfect',
  'team',
  'rounds',
  'created_at',
].join(',')

export type SaveRunResult = { saved: true } | { saved: false; reason: string }

/** Copia o que o histórico mostra, para não depender do catálogo no futuro. */
export function toRunInsert(campaign: Campaign, id: string): CampaignRunInsert {
  const { champion, unbeaten, perfect, wins, losses, koBalance } = summarizeCampaign(campaign)
  return {
    id,
    formation_id: campaign.formation.id,
    difficulty: campaign.difficulty,
    battle_mode: campaign.mode,
    wins,
    losses,
    ko_balance: koBalance,
    champion,
    unbeaten,
    perfect,
    team: campaign.team.map((pokemon, index) => ({
      role: campaign.formation.slots[index],
      pokedexId: pokemon.id,
      name: pokemon.name,
      rating: pokemon.rating,
      sprite: pokemon.sprite,
    })),
    rounds: campaign.rounds.flatMap(({ name, opponent, result }) => (result ? [{
      name,
      opponentId: opponent.id,
      opponentName: opponent.trainerName,
      opponentMoment: opponent.momentName,
      won: result.won,
      playerScore: result.playerScore,
      opponentScore: result.opponentScore,
      tiebreak: result.tiebreak && {
        playerScore: result.tiebreak.playerScore,
        opponentScore: result.tiebreak.opponentScore,
      },
    }] : [])),
  }
}

const describe = (error: unknown) => (error instanceof Error ? error.message : String(error))

export function createRunHistory(client: SupabaseClient, timeoutMs = SAVE_TIMEOUT_MS) {
  const runIds = new WeakMap<Campaign, string>()
  const pending = new WeakMap<Campaign, Promise<SaveRunResult>>()

  /** Reaproveita o jogador deste navegador ou cria um, sem pedir cadastro. */
  async function ensurePlayer() {
    const { data, error } = await client.auth.getSession()
    if (error) throw error
    if (data.session) return
    const signIn = await client.auth.signInAnonymously()
    if (signIn.error) throw signIn.error
  }

  async function insertRun(campaign: Campaign, id: string) {
    await ensurePlayer()
    const { error } = await client.from('campaign_runs').insert(toRunInsert(campaign, id))
    // Repetição de um envio que já tinha chegado ao banco.
    if (error && error.code !== DUPLICATE_KEY) throw new Error(error.message)
  }

  async function trySave(campaign: Campaign): Promise<SaveRunResult> {
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      if (campaign.status === 'em-andamento') throw new Error('A campanha ainda não terminou.')
      const id = runIds.get(campaign) ?? crypto.randomUUID()
      runIds.set(campaign, id)
      await Promise.race([
        insertRun(campaign, id),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('O banco demorou a responder.')), timeoutMs)
        }),
      ])
      return { saved: true }
    } catch (error) {
      pending.delete(campaign)
      const reason = describe(error)
      console.warn(`Partida não salva no histórico: ${reason}`)
      return { saved: false, reason }
    } finally {
      clearTimeout(timer)
    }
  }

  return {
    /**
     * Grava uma campanha terminada. Nunca lança erro, para o jogo continuar sem o banco.
     * Chamar de novo com a mesma campanha não grava em dobro; se falhou, tenta outra vez.
     */
    saveRun(campaign: Campaign): Promise<SaveRunResult> {
      const current = pending.get(campaign)
      if (current) return current
      const attempt = trySave(campaign)
      pending.set(campaign, attempt)
      return attempt
    },

    /** Partidas deste jogador, da mais recente para a mais antiga. Lança erro se a leitura falhar. */
    async loadRuns(limit = 50): Promise<CampaignRunRow[]> {
      const { data: auth, error: authError } = await client.auth.getSession()
      if (authError) throw new Error(`Falha ao carregar o histórico: ${authError.message}`)
      // Quem nunca salvou uma partida ainda não tem jogador criado.
      if (!auth.session) return []

      const { data, error } = await client
        .from('campaign_runs')
        .select(RUN_COLUMNS)
        .order('created_at', { ascending: false })
        .limit(limit)
      if (error) throw new Error(`Falha ao carregar o histórico: ${error.message}`)
      return (data ?? []) as unknown as CampaignRunRow[]
    },
  }
}
