import { FORMATIONS, type Pokemon, type SlotRole } from '../../app/src/types/game.ts'
import { getOpponentForRound } from '../../app/src/data/trainerRegistry.ts'
import { simulateDuel, calculateTypeRedundancyPenalty } from '../../app/src/engine/battle.ts'
import { chooseOpponentTrio } from '../../app/src/engine/ai.ts'
import { createDraftCandidate, isRosterSlotAlreadyInTeam } from '../../app/src/engine/draft.ts'
import { POKEMON_DATASET } from '../database/seed/trainers.ts'
import { EXPANDED_TRAINER_ROSTER } from '../database/seed/expandedTrainers.ts'

const ALL_TRAINERS = [...POKEMON_DATASET, ...EXPANDED_TRAINER_ROSTER]

interface CampaignRunLog {
  runId: number
  difficulty: 'facil' | 'medio' | 'dificil'
  battleMode: 'x1' | 'continuo'
  playerFormation: string
  playerTeamSummary: string[]
  typePenalty: number
  rounds: {
    roundIndex: number
    roundName: string
    opponentName: string
    opponentTier: string
    slotsCount: number
    playerScore: number
    oppScore: number
    won: boolean
    duels: {
      playerSpecies: string
      oppSpecies: string
      playerProb: number
      playerRoll: number
      winner: 'player' | 'opponent'
      keyReasons: string[]
    }[]
  }[]
  campaignWon: boolean
  totalWins: number
  totalLosses: number
}

function simulateDraft(formation = FORMATIONS[0]): Pokemon[] {
  const team: (Pokemon | null)[] = [null, null, null, null, null, null]

  for (let slotIdx = 0; slotIdx < formation.slots.length; slotIdx++) {
    const requiredRole: SlotRole = formation.slots[slotIdx]
    let placed = false
    let attempts = 0

    while (!placed && attempts < 100) {
      attempts++
      const randomTrainer = ALL_TRAINERS[Math.floor(Math.random() * ALL_TRAINERS.length)]
      const candidates = randomTrainer.roster
        .map((p, rIdx) => createDraftCandidate(randomTrainer.id, rIdx, p))
        .filter(p => p.roles.includes(requiredRole) && !isRosterSlotAlreadyInTeam(team, p))

      if (candidates.length > 0) {
        candidates.sort((a, b) => {
          const aBuff = a.primaryRole === requiredRole ? 1 : 0
          const bBuff = b.primaryRole === requiredRole ? 1 : 0
          return (b.rating + bBuff * 5) - (a.rating + aBuff * 5)
        })

        team[slotIdx] = candidates[0]
        placed = true
      }
    }
  }

  return team as Pokemon[]
}

const ROUND_NAMES = [
  'Rodada 1 (Fase de Grupos)',
  'Rodada 2 (Fase de Grupos)',
  'Rodada 3 (Fase de Grupos)',
  'Rodada 4 (Oitavas de Final)',
  'Rodada 5 (Quartas de Final)',
  'Rodada 6 (Semifinal)',
  'Rodada 7 (Grande Final 7a0)'
]

export function runSingleCampaign(
  runId: number,
  difficulty: 'facil' | 'medio' | 'dificil',
  battleMode: 'x1' | 'continuo'
): CampaignRunLog {
  const formation = FORMATIONS[runId % FORMATIONS.length]
  const playerTeam = simulateDraft(formation)
  const playerTypePenalty = calculateTypeRedundancyPenalty(playerTeam)

  let playerSupportPassives = 0
  playerTeam.forEach((p, idx) => {
    if (p.passive && formation.slots[idx] === 'Suporte') {
      playerSupportPassives += p.passive.value
    }
  })
  if (difficulty === 'facil') {
    playerSupportPassives += 2
  }

  const runLog: CampaignRunLog = {
    runId,
    difficulty,
    battleMode,
    playerFormation: formation.name,
    playerTeamSummary: playerTeam.map((p, i) => `${p.species} (${formation.slots[i]}|OVR ${p.rating})`),
    typePenalty: playerTypePenalty,
    rounds: [],
    campaignWon: true,
    totalWins: 0,
    totalLosses: 0
  }

  for (let r = 0; r < 7; r++) {
    const oppTrainer = getOpponentForRound(r, ALL_TRAINERS)
    const oppTeam = oppTrainer.roster
    const slotsCount = r === 6 ? 6 : 3

    let oppSupportPassives = 0
    oppTeam.forEach(p => {
      if (p.passive && p.primaryRole === 'Suporte') {
        oppSupportPassives += p.passive.value
      }
    })
    const oppTypePenalty = calculateTypeRedundancyPenalty(oppTeam)

    let oppChosenIndices: number[] = []
    if (slotsCount === 6) {
      oppChosenIndices = [0, 1, 2, 3, 4, 5].slice(0, oppTeam.length)
    } else {
      oppChosenIndices = chooseOpponentTrio(oppTeam, playerTeam, difficulty)
    }

    let playerChosenIndices: number[] = []
    if (slotsCount === 6) {
      playerChosenIndices = [0, 1, 2, 3, 4, 5]
    } else {
      const sorted = [0, 1, 2, 3, 4, 5].sort((a, b) => playerTeam[b].rating - playerTeam[a].rating)
      playerChosenIndices = sorted.slice(0, 3)
    }

    const roundDuelsLog: CampaignRunLog['rounds'][0]['duels'] = []
    let pScore = 0
    let oScore = 0

    if (battleMode === 'x1') {
      for (let i = 0; i < slotsCount; i++) {
        const pSlotIdx = playerChosenIndices[i]
        const pPoke = playerTeam[pSlotIdx]
        const pSlotRole = formation.slots[pSlotIdx]

        const oPokeIdx = oppChosenIndices[i % oppChosenIndices.length]
        const oPoke = oppTeam[oPokeIdx]
        const oSlotRole = oPoke.primaryRole

        const duel = simulateDuel(
          pPoke,
          oPoke,
          pSlotRole,
          oSlotRole,
          playerSupportPassives,
          oppSupportPassives,
          0,
          0,
          playerTypePenalty,
          oppTypePenalty
        )

        if (duel.winner === 'player') pScore++
        else oScore++

        roundDuelsLog.push({
          playerSpecies: pPoke.species,
          oppSpecies: oPoke.species,
          playerProb: duel.playerProb,
          playerRoll: duel.playerRoll,
          winner: duel.winner,
          keyReasons: duel.breakdown.reasons
        })
      }
    } else {
      let pCurrentIdx = 0
      let oCurrentIdx = 0
      let pFatigue = 0
      let oFatigue = 0

      while (pCurrentIdx < slotsCount && oCurrentIdx < slotsCount) {
        const pSlotIdx = playerChosenIndices[pCurrentIdx]
        const pPoke = playerTeam[pSlotIdx]
        const pSlotRole = formation.slots[pSlotIdx]

        const oPokeIdx = oppChosenIndices[oCurrentIdx % oppChosenIndices.length]
        const oPoke = oppTeam[oPokeIdx]
        const oSlotRole = oPoke.primaryRole

        const duel = simulateDuel(
          pPoke,
          oPoke,
          pSlotRole,
          oSlotRole,
          playerSupportPassives,
          oppSupportPassives,
          pFatigue,
          oFatigue,
          playerTypePenalty,
          oppTypePenalty
        )

        roundDuelsLog.push({
          playerSpecies: `${pPoke.species} (Fadiga ${pFatigue})`,
          oppSpecies: `${oPoke.species} (Fadiga ${oFatigue})`,
          playerProb: duel.playerProb,
          playerRoll: duel.playerRoll,
          winner: duel.winner,
          keyReasons: duel.breakdown.reasons
        })

        if (duel.winner === 'player') {
          pScore++
          oCurrentIdx++
          pFatigue++
          oFatigue = 0
        } else {
          oScore++
          pCurrentIdx++
          oFatigue++
          pFatigue = 0
        }
      }
    }

    // Desempate conforme regras do jogo (App.tsx): Disputa de pênaltis / Golden Goal
    if (pScore === oScore) {
      if (Math.random() > 0.45) pScore++
      else oScore++
    }

    const wonRound = pScore > oScore
    if (wonRound) runLog.totalWins++
    else {
      runLog.totalLosses++
      runLog.campaignWon = false
    }

    let tierLabel = 'Tier 1'
    if (r >= 3 && r <= 4) tierLabel = 'Tier 2'
    if (r >= 5) tierLabel = 'Tier 3'

    runLog.rounds.push({
      roundIndex: r + 1,
      roundName: ROUND_NAMES[r],
      opponentName: `${oppTrainer.trainerName} (${oppTrainer.momentName})`,
      opponentTier: tierLabel,
      slotsCount,
      playerScore: pScore,
      oppScore: oScore,
      won: wonRound,
      duels: roundDuelsLog
    })
  }

  return runLog
}

export function runTenBalancingSimulations() {
  const difficulties: ('facil' | 'medio' | 'dificil')[] = ['facil', 'medio', 'dificil']
  const modes: ('x1' | 'continuo')[] = ['x1', 'continuo']
  
  const runs: CampaignRunLog[] = []

  console.log('======================================================================')
  console.log('       INICIANDO BATERIA DE 10 TESTES DE BALANÇEAMENTO (POKÉMON 7A0)  ')
  console.log('======================================================================\n')

  let totalDuelsSimulated = 0
  let totalDuelsWonByPlayer = 0
  let campaignsWonCount = 0

  const probBuckets: Record<string, { total: number; wins: number }> = {
    '10-30%': { total: 0, wins: 0 },
    '31-45%': { total: 0, wins: 0 },
    '46-55%': { total: 0, wins: 0 },
    '56-70%': { total: 0, wins: 0 },
    '71-90%': { total: 0, wins: 0 },
    '91-99%': { total: 0, wins: 0 }
  }

  for (let i = 1; i <= 10; i++) {
    const diff = difficulties[(i - 1) % difficulties.length]
    const mode = modes[(i - 1) % modes.length]

    const run = runSingleCampaign(i, diff, mode)
    runs.push(run)

    if (run.campaignWon) campaignsWonCount++

    console.log(`----------------------------------------------------------------------`)
    console.log(`▶ TESTE #${i}: [Dificuldade: ${diff.toUpperCase()} | Modo: ${mode.toUpperCase()}]`)
    console.log(`  Formação: ${run.playerFormation}`)
    console.log(`  Equipe: ${run.playerTeamSummary.join(', ')}`)
    console.log(`  Penalidade de Redundância: ${run.typePenalty.toFixed(1)}%`)
    console.log(`  Resultado da Campanha: ${run.campaignWon ? '🏆 CAMPEÃO 7-0!' : `ELIMINADO (${run.totalWins}V - ${run.totalLosses}D)`}`)
    
    run.rounds.forEach(rd => {
      const icon = rd.won ? '✓ VENCEU' : '✗ PERDEU'
      console.log(`    • R${rd.roundIndex} [${rd.opponentTier}] vs ${rd.opponentName}: ${icon} (${rd.playerScore} x ${rd.oppScore})`)
      
      rd.duels.forEach(d => {
        totalDuelsSimulated++
        if (d.winner === 'player') totalDuelsWonByPlayer++

        let bucket = '46-55%'
        if (d.playerProb <= 30) bucket = '10-30%'
        else if (d.playerProb <= 45) bucket = '31-45%'
        else if (d.playerProb <= 55) bucket = '46-55%'
        else if (d.playerProb <= 70) bucket = '56-70%'
        else if (d.playerProb <= 90) bucket = '71-90%'
        else bucket = '91-99%'

        probBuckets[bucket].total++
        if (d.winner === 'player') probBuckets[bucket].wins++
      })
    })
  }

  console.log('\n======================================================================')
  console.log('                     RELATÓRIO GERAL DE BALANÇEAMENTO                ')
  console.log('======================================================================')
  console.log(`Total de Campanhas Simuladas: 10`)
  console.log(`Campanhas Conquistadas (7-0 Perfeito): ${campaignsWonCount} / 10 (${((campaignsWonCount / 10) * 100).toFixed(0)}%)`)
  console.log(`Total de Duelos Individuais: ${totalDuelsSimulated}`)
  console.log(`Duelos Vencidos pelo Jogador: ${totalDuelsWonByPlayer} (${((totalDuelsWonByPlayer / totalDuelsSimulated) * 100).toFixed(1)}%)`)
  console.log(`Duelos Vencidos pela IA: ${totalDuelsSimulated - totalDuelsWonByPlayer} (${(((totalDuelsSimulated - totalDuelsWonByPlayer) / totalDuelsSimulated) * 100).toFixed(1)}%)\n`)

  console.log('--- CALIBRAÇÃO E CURVA DE PROBABILIDADE (RNG vs REALIDADE) ---')
  console.log('Faixa Estimada  | Total Duelos | Vitórias Jogador | Taxa Real Observada')
  console.log('----------------|--------------|------------------|--------------------')
  for (const b in probBuckets) {
    const item = probBuckets[b]
    const realRate = item.total > 0 ? ((item.wins / item.total) * 100).toFixed(1) + '%' : 'N/A'
    console.log(`${b.padEnd(16)}| ${String(item.total).padEnd(13)}| ${String(item.wins).padEnd(17)}| ${realRate}`)
  }

  console.log('\n--- PERFORMANCE POR DIFICULDADE ---')
  for (const diff of difficulties) {
    const diffRuns = runs.filter(r => r.difficulty === diff)
    const diffWins = diffRuns.reduce((acc, r) => acc + r.totalWins, 0)
    const diffTotal = diffRuns.length * 7
    const diffChamps = diffRuns.filter(r => r.campaignWon).length
    console.log(`• [${diff.toUpperCase()}]: ${diffWins}/${diffTotal} rodadas ganhas (${((diffWins / diffTotal) * 100).toFixed(1)}%) | Campeões: ${diffChamps}/${diffRuns.length}`)
  }

  console.log('\n--- PERFORMANCE POR MODO DE BATALHA ---')
  for (const mode of modes) {
    const modeRuns = runs.filter(r => r.battleMode === mode)
    const modeWins = modeRuns.reduce((acc, r) => acc + r.totalWins, 0)
    const modeTotal = modeRuns.length * 7
    console.log(`• [Modo ${mode.toUpperCase()}]: ${modeWins}/${modeTotal} rodadas ganhas (${((modeWins / modeTotal) * 100).toFixed(1)}%)`)
  }

  return { runs, probBuckets, campaignsWonCount, totalDuelsSimulated, totalDuelsWonByPlayer }
}

runTenBalancingSimulations()
