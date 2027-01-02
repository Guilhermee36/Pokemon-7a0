import type { BattleMode, Difficulty, Pokemon } from '../types/game.ts'
import { FORMATIONS } from '../types/game.ts'
import type { Campaign, CampaignRound } from './campaign.ts'
import type { DuelResult } from './battle.ts'
import { getTeamAt } from './troca.ts'
import { getTypeMargin } from './types.ts'

/**
 * Carreira: o que fica de uma campanha para a outra. Nunca dá força nos duelos,
 * então a chance de título é a mesma na primeira e na centésima campanha.
 */
export const CAREER_CONFIG = {
  /** Chance máxima, em %, do duelo vencido em "Zebra". */
  upsetMaxChance: 20,
  /** Média máxima do time em "Azarão". */
  underdogMaxRating: 85,
  /** Pokémon do mesmo tipo em "Especialista". */
  sameTypeCount: 4,
  /** Vitórias seguidas do mesmo Pokémon em uma partida, em "Sozinho em campo". */
  sweepWins: 3,
  /** Quanto a média do rival passa da sua em "Derrubou o gigante". */
  giantGap: 5,
  /** Saldo mínimo de KOs em "Rolo compressor". */
  koBalance: 12,
} as const

export interface Career {
  readonly v: 1
  readonly campaigns: number
  readonly titles: number
  /** Treinadores já vencidos (chave do treinador -> vitórias). */
  readonly beaten: Readonly<Record<string, number>>
  /** Formações com que já foi campeão. */
  readonly titleFormations: readonly string[]
  /** Modos de batalha com que já foi campeão. */
  readonly titleModes: readonly BattleMode[]
  /** Quem eliminou o jogador no mata-mata e ainda não foi vencido depois disso. */
  readonly rivals: readonly string[]
  readonly feats: readonly string[]
  readonly bestWins: number
}

export const newCareer = (): Career => ({
  v: 1, campaigns: 0, titles: 0, beaten: {}, titleFormations: [], titleModes: [], rivals: [], feats: [], bestWins: 0,
})

export interface Feat {
  id: string
  name: string
  description: string
  /** Fica como "???" até acontecer. */
  secret?: boolean
  /** Só pode acontecer neste modo ou nesta dificuldade. */
  only?: { mode?: BattleMode; difficulty?: Difficulty }
  /** `before` é a carreira antes desta campanha; `after`, já com ela somada. */
  earned: (campaign: Campaign, after: Career, before: Career) => boolean
}

/** Mesma regra de `getTrainerKey`, a partir do nome. */
export const trainerKey = (name: string) => name.trim().toLowerCase()

const played = (campaign: Campaign) => campaign.rounds.filter(round => round.result)
const won = (campaign: Campaign) => played(campaign).filter(round => round.result?.won)
const duelsOf = (round: CampaignRound): DuelResult[] => [
  ...(round.result?.duels ?? []), ...(round.result?.tiebreak?.duels ?? []),
]
const average = (team: readonly Pokemon[]) => team.reduce((sum, { rating }) => sum + rating, 0) / team.length
const passedGroup = (campaign: Campaign) => (campaign.rounds[3].result ?? null) !== null
const koBalance = (campaign: Campaign) => played(campaign)
  .reduce((sum, { result }) => sum + result!.playerScore - result!.opponentScore, 0)

/** O time daquela partida: a Troca da Fábrica não vale para trás. */
const teamIn = (campaign: Campaign, round: CampaignRound) => getTeamAt(campaign, campaign.rounds.indexOf(round))

/** Ninguém com o maior rating do time foi escalado. */
function isBestBenched(team: readonly Pokemon[], lineup: readonly number[]): boolean {
  const best = Math.max(...team.map(({ rating }) => rating))
  return lineup.every(slot => team[slot].rating < best)
}

function maxSameType(team: readonly Pokemon[]): number {
  const counts = new Map<string, number>()
  for (const { types } of team) for (const type of new Set(types)) counts.set(type, (counts.get(type) ?? 0) + 1)
  return Math.max(0, ...counts.values())
}

/** Maior sequência de vitórias nos duelos da partida, sem contar o desempate. */
function longestStreak(round: CampaignRound): number {
  let best = 0
  let current = 0
  for (const { winner } of round.result?.duels ?? []) {
    current = winner === 'player' ? current + 1 : 0
    best = Math.max(best, current)
  }
  return best
}

export const FEATS: readonly Feat[] = [
  { id: 'mata-mata', name: 'Passou de fase', description: 'Chegue às oitavas de final.', earned: passedGroup },
  { id: 'elenco', name: 'Todo mundo joga', description: 'Passe do grupo tendo escalado os 6 Pokémon nas 3 partidas.',
    earned: c => passedGroup(c) && new Set(c.rounds.slice(0, 3).flatMap(r => r.playerLineup ?? [])).size === 6 },
  { id: 'zebra', name: 'Zebra histórica', description: `Vença um duelo com até ${CAREER_CONFIG.upsetMaxChance}% de chance.`,
    earned: c => played(c).some(r => duelsOf(r).some(d => d.winner === 'player' && d.playerProb <= CAREER_CONFIG.upsetMaxChance)) },
  { id: 'varredura', name: 'Sozinho em campo', description: 'No Contínuo, vença uma partida só com o primeiro Pokémon.', only: { mode: 'continuo' },
    earned: c => c.mode === 'continuo' && played(c).some(r => r.slotsCount === 3 && longestStreak(r) >= CAREER_CONFIG.sweepWins && r.result!.opponentScore === 0) },
  { id: 'especialista', name: 'Especialista', description: `Vença uma partida de mata-mata com ${CAREER_CONFIG.sameTypeCount} Pokémon do mesmo tipo.`,
    earned: c => won(c).some(r => r.stage === 'mata-mata' && maxSameType(teamIn(c, r)) >= CAREER_CONFIG.sameTypeCount) },
  { id: 'azarao', name: 'Azarão', description: `Chegue à semifinal com um time de média até ${CAREER_CONFIG.underdogMaxRating}.`,
    earned: c => c.rounds[5].result !== null && average(teamIn(c, c.rounds[5])) <= CAREER_CONFIG.underdogMaxRating },
  { id: 'campeao', name: 'Campeão da Liga', description: 'Vença a final.', earned: c => c.status === 'campeao' },
  { id: 'sete', name: 'Sete a zero', description: 'Vença as 7 partidas da mesma campanha.', earned: c => won(c).length === 7 },
  { id: 'rolo', name: 'Rolo compressor', description: `Termine com saldo de ${CAREER_CONFIG.koBalance} KOs ou mais.`,
    earned: c => koBalance(c) >= CAREER_CONFIG.koBalance },
  { id: 'dificil', name: 'Liga dos Mestres', description: 'Seja campeão no Difícil.', only: { difficulty: 'dificil' },
    earned: c => c.status === 'campeao' && c.difficulty === 'dificil' },
  { id: 'cinco-esquemas', name: 'Mestre tático', description: 'Seja campeão com as 5 formações.',
    earned: (_, after) => after.titleFormations.length === FORMATIONS.length },
  { id: 'dois-mundos', name: 'Dois estilos', description: 'Seja campeão no 1v1 e no Contínuo.', earned: (_, after) => after.titleModes.length === 2 },
  { id: 'aula-de-tipos', name: 'Aula de tipos', description: 'Vença uma partida do 1v1 com vantagem de tipo nos 3 duelos.', only: { mode: 'x1' },
    earned: c => c.mode === 'x1' && won(c).some(r => r.slotsCount === 3 && r.result!.duels.every(d => getTypeMargin(d.playerPokemon.types, d.opponentPokemon.types) > 0)) },
  { id: 'banco', name: 'Craque no banco', description: 'Vença uma partida de mata-mata de 3 duelos sem escalar o seu melhor rating.',
    earned: c => won(c).some(r => r.stage === 'mata-mata' && r.slotsCount === 3 && isBestBenched(teamIn(c, r), r.playerLineup ?? [])) },
  { id: 'gigante', name: 'Derrubou o gigante', description: `Vença um rival com média ${CAREER_CONFIG.giantGap} pontos acima da sua.`,
    earned: c => won(c).some(r => average(r.opponent.roster) - average(teamIn(c, r)) >= CAREER_CONFIG.giantGap) },
  { id: 'revanche', name: 'Revanche', description: 'Vença um treinador que já eliminou você no mata-mata.',
    earned: (c, _, before) => won(c).some(r => before.rivals.includes(trainerKey(r.opponent.trainerName))) },
  { id: 'fenix', name: 'Fênix', description: 'Perca no grupo e seja campeão assim mesmo.', secret: true,
    earned: c => c.status === 'campeao' && c.rounds.slice(0, 3).some(r => !r.result?.won) },
  { id: 'fio', name: 'Por um fio', description: 'Vença a final no desempate.', secret: true,
    earned: c => c.status === 'campeao' && (c.rounds[6].result?.tiebreak ?? null) !== null },
]

/** Próximas conquistas abertas que cabem neste modo e dificuldade. As exclusivas deles vêm primeiro. */
export function getNextGoals(career: Career, mode: BattleMode, difficulty: Difficulty, count = 2): Feat[] {
  const open = FEATS.filter(({ id, secret, only }) => !secret && !career.feats.includes(id)
    && (only?.mode ?? mode) === mode && (only?.difficulty ?? difficulty) === difficulty)
  return [...open.filter(({ only }) => only), ...open.filter(({ only }) => !only)].slice(0, count)
}

export interface CareerUpdate {
  career: Career
  /** Treinadores vencidos pela primeira vez nesta campanha. */
  newBeaten: string[]
  newFeats: Feat[]
}

/** Soma uma campanha terminada à carreira. Não altera o que recebeu. */
export function addCampaign(career: Career, campaign: Campaign): CareerUpdate {
  if (campaign.status === 'em-andamento') throw new Error('A campanha ainda não terminou.')
  const beaten = { ...career.beaten }
  const newBeaten: string[] = []
  const wins = won(campaign)
  for (const { opponent } of wins) {
    const key = trainerKey(opponent.trainerName)
    if (!Object.hasOwn(beaten, key)) newBeaten.push(opponent.trainerName)
    beaten[key] = (Object.hasOwn(beaten, key) ? beaten[key] : 0) + 1
  }
  const champion = campaign.status === 'campeao'
  const lost = played(campaign).at(-1)
  const eliminatedBy = lost?.stage === 'mata-mata' && !lost.result?.won ? [trainerKey(lost.opponent.trainerName)] : []
  const beatenNow = new Set(wins.map(({ opponent }) => trainerKey(opponent.trainerName)))
  const next: Career = {
    v: 1,
    campaigns: career.campaigns + 1,
    titles: career.titles + (champion ? 1 : 0),
    beaten,
    titleFormations: champion ? [...new Set([...career.titleFormations, campaign.formation.id])] : career.titleFormations,
    titleModes: champion ? [...new Set([...career.titleModes, campaign.mode])] : career.titleModes,
    rivals: [...new Set([...career.rivals.filter(key => !beatenNow.has(key)), ...eliminatedBy])],
    feats: career.feats,
    bestWins: Math.max(career.bestWins, wins.length),
  }
  const newFeats = FEATS.filter(feat => !career.feats.includes(feat.id) && feat.earned(campaign, next, career))
  return { career: { ...next, feats: [...career.feats, ...newFeats.map(({ id }) => id)] }, newBeaten, newFeats }
}

const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0
const isTexts = (value: unknown): value is string[] => Array.isArray(value) && value.every(item => typeof item === 'string')

/** Lê a carreira guardada; dado ausente ou estragado vira uma carreira nova. */
export function restoreCareer(stored: unknown): Career {
  const raw = stored as Partial<Career> | null
  const isValid = typeof raw === 'object' && raw !== null && raw.v === 1
    && isCount(raw.campaigns) && isCount(raw.titles) && isCount(raw.bestWins)
    && isTexts(raw.feats) && isTexts(raw.titleFormations)
    && isTexts(raw.titleModes) && isTexts(raw.rivals)
    && typeof raw.beaten === 'object' && raw.beaten !== null && Object.values(raw.beaten).every(isCount)
  return isValid ? raw as Career : newCareer()
}
