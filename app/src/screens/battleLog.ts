import type { Formation, Pokemon } from '../types/game'
import type { BattleMode, Difficulty, MatchData } from './gameTypes'

interface BattleLogInput {
  formation: Formation
  battleMode: BattleMode
  difficulty: Difficulty
  team: (Pokemon | null)[]
  matches: MatchData[]
}

/** Baixa um JSON com todas as batalhas e as justificativas detalhadas. */
export function exportBattleLog({ formation, battleMode, difficulty, team, matches }: BattleLogInput): void {
  const logData = {
    timestamp: new Date().toISOString(),
    formation: formation.name,
    battleMode,
    difficulty,
    playerTeam: team.map((p, idx) => ({
      slot: idx + 1,
      role: formation.slots[idx],
      pokemon: p ? { species: p.species, rating: p.rating, types: p.types, primaryRole: p.primaryRole } : null
    })),
    campaignMatches: matches.map(m => ({
      round: m.roundName,
      opponent: m.opponentTrainer.trainerName,
      opponentMoment: m.opponentTrainer.momentName,
      score: `${m.playerScore} x ${m.opponentScore}`,
      winner: m.won ? 'Jogador' : 'Oponente',
      duels: m.duels.map(d => ({
        playerPokemon: `${d.playerPokemon.species} (Rating ${d.playerPokemon.rating})`,
        opponentPokemon: `${d.opponentPokemon.species} (Rating ${d.opponentPokemon.rating})`,
        winner: d.winner === 'player' ? 'Jogador' : 'Oponente',
        playerProbability: `${d.playerProb}%`,
        opponentProbability: `${d.opponentProb}%`,
        rngRoll: d.playerRoll,
        formulaBreakdown: d.breakdown
      }))
    }))
  }

  const blob = new Blob([JSON.stringify(logData, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `pokemon_7a0_log_${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
}
