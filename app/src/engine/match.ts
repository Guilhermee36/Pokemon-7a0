import type { BattleMode, Difficulty, Formation, Pokemon, SlotRole, TrainerMoment } from '../types/game.ts'
import { calculateTypeRedundancyPenalty, simulateDuel, type DuelResult } from './battle.ts'
import { DIFFICULTY_CONFIG } from './config.ts'
import { getArenaPoints, type Arena } from './arena.ts'
import type { Rng } from './rng.ts'
import { getOpponentSlotRoles, getSupportBonus } from './support.ts'

export interface MatchInput {
  playerTeam: readonly Pokemon[]
  formation: Formation
  /** Índices do time, na ordem de entrada. */
  playerLineup: readonly number[]
  opponent: TrainerMoment
  opponentLineup: readonly number[]
  mode: BattleMode
  difficulty: Difficulty
  arena?: Arena | null
  happeningBonus?: number
}

export interface DuelSeries {
  duels: DuelResult[]
  playerScore: number
  opponentScore: number
}

export interface MatchResult extends DuelSeries {
  /** Confronto extra, só quando a partida empata. O placar da partida não muda. */
  tiebreak: DuelSeries | null
  won: boolean
}

interface Fighter {
  pokemon: Pokemon
  role: SlotRole
}

type Fight = (player: Fighter, opponent: Fighter, playerWins: number, opponentWins: number) => DuelResult

function createFight(input: MatchInput, rng: Rng): Fight {
  const roster = input.opponent.roster
  const playerSupport = getSupportBonus(input.playerTeam, input.formation.slots)
  const opponentSupport = getSupportBonus(roster, getOpponentSlotRoles(roster))
  const playerPenalty = calculateTypeRedundancyPenalty([...input.playerTeam])
  const opponentPenalty = calculateTypeRedundancyPenalty(roster)
  const { playerBonus } = DIFFICULTY_CONFIG[input.difficulty]

  return (player, opponent, playerWins, opponentWins) => simulateDuel(
    player.pokemon, opponent.pokemon, player.role, opponent.role,
    playerSupport, opponentSupport, playerWins, opponentWins,
    playerPenalty, opponentPenalty, rng, playerBonus,
    getArenaPoints(player.pokemon, input.arena ?? null) - getArenaPoints(opponent.pokemon, input.arena ?? null),
    input.happeningBonus ?? 0
  )
}

/** Um contra um: cada Pokémon luta uma vez. */
function playPairs(players: Fighter[], opponents: Fighter[], fight: Fight): DuelSeries {
  const duels = players.map((player, index) => fight(player, opponents[index], 0, 0))
  const playerScore = duels.filter(duel => duel.winner === 'player').length
  return { duels, playerScore, opponentScore: duels.length - playerScore }
}

/** Quem vence continua, com fadiga, até um dos lados ficar sem Pokémon. */
function playSurvival(players: Fighter[], opponents: Fighter[], fight: Fight): DuelSeries {
  const duels: DuelResult[] = []
  let playerScore = 0
  let opponentScore = 0
  let playerWins = 0
  let opponentWins = 0

  while (playerScore < opponents.length && opponentScore < players.length) {
    const duel = fight(players[opponentScore], opponents[playerScore], playerWins, opponentWins)
    duels.push(duel)
    if (duel.winner === 'player') {
      playerScore++
      playerWins++
      opponentWins = 0
    } else {
      opponentScore++
      opponentWins++
      playerWins = 0
    }
  }
  return { duels, playerScore, opponentScore }
}

function bySpeed(fighters: Fighter[]): Fighter[] {
  return [...fighters].sort((a, b) => (
    b.pokemon.speed - a.pokemon.speed || b.pokemon.rating - a.pokemon.rating
  ))
}

/** Desempate: os mesmos Pokémon da partida, do mais veloz ao mais lento, até eliminar um dos times. */
function playTiebreak(players: Fighter[], opponents: Fighter[], fight: Fight): DuelSeries {
  return playSurvival(bySpeed(players), bySpeed(opponents), fight)
}

/** Joga uma partida completa. É a única função que decide partidas, inclusive ao pular. */
export function playMatch(input: MatchInput, rng: Rng): MatchResult {
  const { playerTeam, playerLineup, opponentLineup, formation, opponent } = input
  if (playerLineup.length === 0 || playerLineup.length !== opponentLineup.length) {
    throw new Error('Os dois lados precisam escalar a mesma quantidade de Pokémon.')
  }

  const players = playerLineup.map(index => ({ pokemon: playerTeam[index], role: formation.slots[index] }))
  const opponents = opponentLineup.map(index => {
    const pokemon = opponent.roster[index]
    return { pokemon, role: pokemon.primaryRole }
  })
  const fight = createFight(input, rng)

  const series = input.mode === 'x1'
    ? playPairs(players, opponents, fight)
    : playSurvival(players, opponents, fight)
  const tiebreak = series.playerScore === series.opponentScore
    ? playTiebreak(players, opponents, fight)
    : null
  const decisive = tiebreak ?? series

  return { ...series, tiebreak, won: decisive.playerScore > decisive.opponentScore }
}
