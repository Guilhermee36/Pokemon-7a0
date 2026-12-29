/**
 * Regras que estavam dentro do App.tsx, movidas sem alteração.
 * São provisórias: na onda 2 as telas passam a usar o motor em `engine/`.
 */
import { getOpponentForRound } from '../data/trainerRegistry'
import { chooseOpponentTrio } from '../engine/ai'
import { calculateTypeRedundancyPenalty, simulateDuel, type DuelResult } from '../engine/battle'
import type { Formation, Pokemon, SlotRole, TrainerMoment } from '../types/game'
import type { BattleMode, Difficulty, MatchData } from './gameTypes'

const ALL_SLOTS = [0, 1, 2, 3, 4, 5]

const ROUND_NAMES = [
  '1ª Batalha - Fase de Grupos',
  '2ª Batalha - Fase de Grupos',
  '3ª Batalha - Fase de Grupos',
  '4ª Batalha - Oitavas de Final',
  '5ª Batalha - Quartas de Final',
  '6ª Batalha - Semifinal',
  '7ª Batalha - Grande Final da Liga',
]

export interface PlayerSetup {
  team: Pokemon[]
  formation: Formation
  difficulty: Difficulty
}

export function isCompatible(pokemon: Pokemon, slotRole: SlotRole): boolean {
  return pokemon.roles.includes(slotRole)
}

/** Monta as 7 partidas, com oponentes sorteados pela força de cada fase. */
export function createCampaign(
  finalTeam: Pokemon[],
  trainers: TrainerMoment[],
  difficulty: Difficulty,
): MatchData[] {
  return ROUND_NAMES.map((roundName, roundIndex) => {
    const isFinal = roundIndex === 6
    const opponentTrainer = getOpponentForRound(roundIndex, trainers)

    return {
      roundName,
      roundIndex,
      slotsCount: isFinal ? 6 : 3,
      opponentTrainer,
      opponentChosenIndices: isFinal
        ? [...ALL_SLOTS]
        : chooseOpponentTrio(opponentTrainer.roster, finalTeam, difficulty),
      playerChosenIndices: isFinal ? [...ALL_SLOTS] : [],
      duels: [],
      playerScore: 0,
      opponentScore: 0,
      won: false,
    }
  })
}

/** Simula uma partida inteira e devolve a partida com duelos e placar preenchidos. */
export function playMatch(
  match: MatchData,
  selectedIndices: number[],
  battleMode: BattleMode,
  { team, formation, difficulty }: PlayerSetup,
): MatchData {
  const chosenIndices = match.slotsCount === 6 ? [...ALL_SLOTS] : selectedIndices
  const opponentTeam = match.opponentTrainer.roster

  // A passiva do jogador só funciona se o Pokémon estiver no slot "Suporte".
  let playerSupport = 0
  team.forEach((pokemon, index) => {
    if (pokemon?.passive && formation.slots[index] === 'Suporte') {
      playerSupport += pokemon.passive.value
    }
  })
  if (difficulty === 'facil') playerSupport += 2

  let opponentSupport = 0
  opponentTeam.forEach(pokemon => {
    if (pokemon.passive && pokemon.primaryRole === 'Suporte') {
      opponentSupport += pokemon.passive.value
    }
  })

  const playerTypePenalty = calculateTypeRedundancyPenalty(team)
  const opponentTypePenalty = calculateTypeRedundancyPenalty(opponentTeam)

  const duel = (playerStep: number, opponentStep: number, playerFatigue: number, opponentFatigue: number) => {
    const playerSlot = chosenIndices[playerStep]
    const opponentPokemon = opponentTeam[match.opponentChosenIndices[opponentStep] % opponentTeam.length]

    return simulateDuel(
      team[playerSlot],
      opponentPokemon,
      formation.slots[playerSlot],
      opponentPokemon.primaryRole,
      playerSupport,
      opponentSupport,
      playerFatigue,
      opponentFatigue,
      playerTypePenalty,
      opponentTypePenalty,
    )
  }

  const duels: DuelResult[] = []
  let playerScore = 0
  let opponentScore = 0

  if (battleMode === 'x1') {
    for (let step = 0; step < match.slotsCount; step++) {
      const result = duel(step, step, 0, 0)
      duels.push(result)
      if (result.winner === 'player') playerScore++
      else opponentScore++
    }
  } else {
    let playerStep = 0
    let opponentStep = 0
    let playerFatigue = 0
    let opponentFatigue = 0

    while (playerStep < match.slotsCount && opponentStep < match.slotsCount) {
      const result = duel(playerStep, opponentStep, playerFatigue, opponentFatigue)
      duels.push(result)

      if (result.winner === 'player') {
        playerScore++
        opponentStep++
        opponentFatigue = 0
        playerFatigue++
      } else {
        opponentScore++
        playerStep++
        playerFatigue = 0
        opponentFatigue++
      }
    }
  }

  if (playerScore === opponentScore) {
    if (Math.random() > 0.45) playerScore++
    else opponentScore++
  }

  return {
    ...match,
    playerChosenIndices: chosenIndices,
    duels,
    playerScore,
    opponentScore,
    won: playerScore > opponentScore,
  }
}

/** "Pular Campanha Toda": sempre 1v1 e com os 3 primeiros do time, como já era. */
export function playRemainingMatches(matches: MatchData[], setup: PlayerSetup): MatchData[] {
  return matches.map(match => (match.duels.length > 0 ? match : playMatch(match, [0, 1, 2], 'x1', setup)))
}
