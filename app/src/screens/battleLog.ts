import { summarizeCampaign, type Campaign } from '../engine/campaign'
import type { DuelResult } from '../engine/battle'

function describeDuel(duel: DuelResult) {
  return {
    playerPokemon: `${duel.playerPokemon.species} (Rating ${duel.playerPokemon.rating})`,
    opponentPokemon: `${duel.opponentPokemon.species} (Rating ${duel.opponentPokemon.rating})`,
    winner: duel.winner === 'player' ? 'Jogador' : 'Oponente',
    playerProbability: `${duel.playerProb}%`,
    opponentProbability: `${duel.opponentProb}%`,
    rngRoll: duel.playerRoll,
    formulaBreakdown: duel.breakdown,
  }
}

/** Baixa um JSON com todas as batalhas jogadas e as justificativas detalhadas. */
export function exportBattleLog(campaign: Campaign): void {
  const { formation, mode, difficulty, team, rounds, status } = campaign
  const logData = {
    timestamp: new Date().toISOString(),
    formation: formation.name,
    battleMode: mode,
    difficulty,
    status,
    summary: summarizeCampaign(campaign),
    playerTeam: team.map((p, idx) => ({
      slot: idx + 1,
      role: formation.slots[idx],
      pokemon: { species: p.species, rating: p.rating, types: p.types, primaryRole: p.primaryRole }
    })),
    // Partidas que não chegaram a acontecer ficam de fora.
    campaignMatches: rounds.flatMap(({ name, opponent, result }) => (result ? [{
      round: name,
      opponent: opponent.trainerName,
      opponentMoment: opponent.momentName,
      score: `${result.playerScore} x ${result.opponentScore}`,
      winner: result.won ? 'Jogador' : 'Oponente',
      duels: result.duels.map(describeDuel),
      tiebreak: result.tiebreak && {
        score: `${result.tiebreak.playerScore} x ${result.tiebreak.opponentScore}`,
        duels: result.tiebreak.duels.map(describeDuel),
      },
    }] : []))
  }

  const blob = new Blob([JSON.stringify(logData, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `pokemon_7a0_log_${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
}
