import { useCallback, useEffect, useState } from 'react'
import { FORMATIONS, type Formation, type Pokemon, type SlotRole, type TrainerMoment } from './types/game'
import { getOpponentForRound } from './data/trainerRegistry'
import { loadPlayableTrainers } from './data/trainerRepository'
import { simulateDuel, calculateTypeRedundancyPenalty, type DuelResult } from './engine/battle'
import { chooseOpponentTrio } from './engine/ai'
import { createDraftCandidate, isRosterSlotAlreadyInTeam } from './engine/draft'
import { Trophy, RefreshCw, RotateCcw, Swords, ChevronRight, Sparkles, ShieldAlert, BookOpen, X, Star, Download } from 'lucide-react'
import confetti from 'canvas-confetti'

type GamePhase = 'formation' | 'draft' | 'battle-strategy' | 'battle-running' | 'results'
type BattleMode = 'x1' | 'continuo'
type Difficulty = 'facil' | 'medio' | 'dificil'

interface MatchData {
  roundName: string
  roundIndex: number
  slotsCount: 3 | 6
  opponentTrainer: TrainerMoment
  opponentChosenIndices: number[]
  playerChosenIndices: number[]
  duels: DuelResult[]
  playerScore: number
  opponentScore: number
  won: boolean
}

function randomItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

export function App() {
  const [trainers, setTrainers] = useState<TrainerMoment[]>([])
  const [isCatalogLoading, setIsCatalogLoading] = useState(true)
  const [catalogError, setCatalogError] = useState<string | null>(null)
  const [phase, setPhase] = useState<GamePhase>('formation')
  const [selectedFormation, setSelectedFormation] = useState<Formation>(FORMATIONS[0])
  const [battleMode, setBattleMode] = useState<BattleMode>('x1')
  const [difficulty, setDifficulty] = useState<Difficulty>('medio')
  const [team, setTeam] = useState<(Pokemon | null)[]>([null, null, null, null, null, null])
  
  // Rerolls
  const [trainerRerolls, setTrainerRerolls] = useState(2)
  const [momentRerolls, setMomentRerolls] = useState(2)
  
  // Estado do Draft
  const [currentTrainer, setCurrentTrainer] = useState<TrainerMoment | null>(null)
  const [selectedPokemonToPlace, setSelectedPokemonToPlace] = useState<Pokemon | null>(null)

  // Tooltip Flutuante para Habilidades
  const [hoveredPassive, setHoveredPassive] = useState<{ name: string; desc: string; x: number; y: number } | null>(null)

  // Modal do Manual de Regras
  const [showRulebook, setShowRulebook] = useState(false)

  // Campanha e Batalhas
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0)
  const [campaignMatches, setCampaignMatches] = useState<MatchData[]>([])
  
  // Estratégia da batalha atual
  const [playerBattleSelection, setPlayerBattleSelection] = useState<number[]>([])
  const [currentDuelStep, setCurrentDuelStep] = useState<number>(0)

  const reloadCatalog = useCallback(async () => {
    try {
      const remoteTrainers = await loadPlayableTrainers()
      setTrainers(remoteTrainers)
      setCurrentTrainer(remoteTrainers[0])
    } catch (error) {
      setTrainers([])
      setCurrentTrainer(null)
      setCatalogError(error instanceof Error ? error.message : 'Falha desconhecida ao carregar o catálogo.')
    } finally {
      setIsCatalogLoading(false)
    }
  }, [])

  useEffect(() => {
    // Sincroniza uma fonte externa; as atualizações ocorrem após a resposta assíncrona.
    // oxlint-disable-next-line react/set-state-in-effect
    void reloadCatalog()
  }, [reloadCatalog])

  const retryCatalog = () => {
    setIsCatalogLoading(true)
    setCatalogError(null)
    void reloadCatalog()
  }

  // Iniciar Nova Run
  const startNewRun = (formation: Formation) => {
    if (trainers.length === 0) return
    setSelectedFormation(formation)
    setTeam([null, null, null, null, null, null])
    setTrainerRerolls(2)
    setMomentRerolls(2)
    setSelectedPokemonToPlace(null)
    rollNewTrainer()
    setPhase('draft')
  }

  // Sortear Treinador
  const rollNewTrainer = () => {
    if (trainers.length === 0) return
    const random = randomItem(trainers)
    setCurrentTrainer(random)
    setSelectedPokemonToPlace(null)
  }

  // Disponibilidade de Reroll (Só habilita se houver alternativa real no banco)
  const availableOtherTrainers = currentTrainer
    ? trainers.filter(t => t.id !== currentTrainer.id)
    : []
  const availableOtherMomentsOfSameTrainer = currentTrainer
    ? trainers.filter(t => t.trainerName === currentTrainer.trainerName && t.id !== currentTrainer.id)
    : []

  const canRerollTrainer = trainerRerolls > 0 && availableOtherTrainers.length > 0
  const canRerollMoment = momentRerolls > 0 && availableOtherMomentsOfSameTrainer.length > 0

  const handleTrainerReroll = () => {
    if (!currentTrainer || !canRerollTrainer) return
    setTrainerRerolls(prev => prev - 1)
    setCurrentTrainer(randomItem(availableOtherTrainers))
    setSelectedPokemonToPlace(null)
  }

  const handleMomentReroll = () => {
    if (!currentTrainer || !canRerollMoment) return
    setMomentRerolls(prev => prev - 1)
    setCurrentTrainer(availableOtherMomentsOfSameTrainer[0])
    setSelectedPokemonToPlace(null)
  }

  // Não permitir a mesma vaga do roster duas vezes. Espécies repetidas
  // em vagas diferentes (como os três Dragonites do Lance) são válidas.
  const isPokemonAlreadyInTeam = (candidate: Pokemon): boolean => {
    return isRosterSlotAlreadyInTeam(team, candidate)
  }

  // Compatibilidade com o slot
  const isCompatible = (poke: Pokemon, slotRole: SlotRole) => {
    return poke.roles.includes(slotRole)
  }

  // Encaixar no slot do campo
  const handleSlotClick = (slotIndex: number) => {
    if (!selectedPokemonToPlace) return

    if (isPokemonAlreadyInTeam(selectedPokemonToPlace)) {
      alert('Este exemplar já está no seu time. Escolha outra vaga do elenco.')
      return
    }

    const slotRole = selectedFormation.slots[slotIndex]
    if (!isCompatible(selectedPokemonToPlace, slotRole)) {
      alert(`Este Pokémon (${selectedPokemonToPlace.species}) não é compatível com o slot ${slotRole}!`)
      return
    }

    const newTeam = [...team]
    newTeam[slotIndex] = selectedPokemonToPlace
    setTeam(newTeam)
    setSelectedPokemonToPlace(null)

    if (newTeam.every(p => p !== null)) {
      initCampaign(newTeam as Pokemon[])
    } else {
      rollNewTrainer()
    }
  }

  // Inicializar Campanha escalonada por dificuldade oficial do 7a0
  const initCampaign = (finalTeam: Pokemon[]) => {
    if (trainers.length === 0) return

    const roundNames = [
      '1ª Batalha - Fase de Grupos',
      '2ª Batalha - Fase de Grupos',
      '3ª Batalha - Fase de Grupos',
      '4ª Batalha - Oitavas de Final',
      '5ª Batalha - Quartas de Final',
      '6ª Batalha - Semifinal',
      '7ª Batalha - Grande Final da Liga'
    ]

    const matches: MatchData[] = roundNames.map((name, idx) => {
      const isFinal = idx === 6
      const slotsCount: 3 | 6 = isFinal ? 6 : 3
      
      // Oponente sorteado pela força da fase (campeões na semi/final!)
      const oppTrainer = getOpponentForRound(idx, trainers)

      const oppChosenIndices = isFinal 
        ? [0, 1, 2, 3, 4, 5] 
        : chooseOpponentTrio(oppTrainer.roster, finalTeam, difficulty)

      return {
        roundName: name,
        roundIndex: idx,
        slotsCount,
        opponentTrainer: oppTrainer,
        opponentChosenIndices: oppChosenIndices,
        playerChosenIndices: isFinal ? [0, 1, 2, 3, 4, 5] : [],
        duels: [],
        playerScore: 0,
        opponentScore: 0,
        won: false
      }
    })

    setCampaignMatches(matches)
    setCurrentMatchIndex(0)
    setPlayerBattleSelection([])
    setPhase('battle-strategy')
  }

  const togglePlayerSelection = (teamIndex: number) => {
    const match = campaignMatches[currentMatchIndex]
    if (match.slotsCount === 6) return

    if (playerBattleSelection.includes(teamIndex)) {
      setPlayerBattleSelection(playerBattleSelection.filter(i => i !== teamIndex))
    } else {
      if (playerBattleSelection.length < match.slotsCount) {
        setPlayerBattleSelection([...playerBattleSelection, teamIndex])
      }
    }
  }

  // Iniciar Simulação
  const startMatch = () => {
    const match = campaignMatches[currentMatchIndex]
    const chosenIndices = match.slotsCount === 6 ? [0, 1, 2, 3, 4, 5] : playerBattleSelection
    if (chosenIndices.length < match.slotsCount) return

    const playerTeam = team as Pokemon[]
    const oppTeam = match.opponentTrainer.roster
    
    // REGRA 2: Passivas de suporte SÓ funcionam se o Pokémon estiver no slot "Suporte"!
    let playerSupportPassives = 0
    playerTeam.forEach((p, idx) => {
      if (p && p.passive && selectedFormation.slots[idx] === 'Suporte') {
        playerSupportPassives += p.passive.value
      }
    })

    if (difficulty === 'facil') {
      playerSupportPassives += 2
    }

    let oppSupportPassives = 0
    oppTeam.forEach((p) => {
      if (p.passive && p.primaryRole === 'Suporte') {
        oppSupportPassives += p.passive.value
      }
    })

    const playerTypePenalty = calculateTypeRedundancyPenalty(playerTeam)
    const oppTypePenalty = calculateTypeRedundancyPenalty(oppTeam)

    const duels: DuelResult[] = []
    let pScore = 0
    let oScore = 0

    if (battleMode === 'x1') {
      for (let i = 0; i < match.slotsCount; i++) {
        const pSlotIndex = chosenIndices[i]
        const pPoke = playerTeam[pSlotIndex]
        const pSlotRole = selectedFormation.slots[pSlotIndex]

        const oPokeIndex = match.opponentChosenIndices[i] % oppTeam.length
        const oPoke = oppTeam[oPokeIndex]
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
        duels.push(duel)
        if (duel.winner === 'player') pScore++
        else oScore++
      }
    } else {
      let pIdx = 0
      let oIdx = 0
      let pFatigue = 0
      let oFatigue = 0

      while (pIdx < match.slotsCount && oIdx < match.slotsCount) {
        const pSlotIndex = chosenIndices[pIdx]
        const pPoke = playerTeam[pSlotIndex]
        const pSlotRole = selectedFormation.slots[pSlotIndex]

        const oPokeIndex = match.opponentChosenIndices[oIdx] % oppTeam.length
        const oPoke = oppTeam[oPokeIndex]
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
        duels.push(duel)

        if (duel.winner === 'player') {
          pScore++
          oIdx++
          oFatigue = 0
          pFatigue++
        } else {
          oScore++
          pIdx++
          pFatigue = 0
          oFatigue++
        }
      }
    }

    if (pScore === oScore) {
      if (Math.random() > 0.45) pScore++
      else oScore++
    }

    const updatedMatches = [...campaignMatches]
    updatedMatches[currentMatchIndex] = {
      ...match,
      playerChosenIndices: chosenIndices,
      duels,
      playerScore: pScore,
      opponentScore: oScore,
      won: pScore > oScore
    }

    setCampaignMatches(updatedMatches)
    setCurrentDuelStep(0)
    setPhase('battle-running')
  }

  const handleNextDuelOrMatch = () => {
    const match = campaignMatches[currentMatchIndex]
    if (currentDuelStep < match.duels.length - 1) {
      setCurrentDuelStep(prev => prev + 1)
    } else {
      if (currentMatchIndex < 6) {
        setCurrentMatchIndex(prev => prev + 1)
        setPlayerBattleSelection([])
        setPhase('battle-strategy')
      } else {
        setPhase('results')
        confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } })
      }
    }
  }

  const skipToFinalResults = () => {
    const playerTeam = team as Pokemon[]
    let playerSupportPassives = 0
    playerTeam.forEach((p, idx) => {
      if (p && p.passive && selectedFormation.slots[idx] === 'Suporte') {
        playerSupportPassives += p.passive.value
      }
    })

    if (difficulty === 'facil') playerSupportPassives += 2
    const playerTypePenalty = calculateTypeRedundancyPenalty(playerTeam)

    const updated = campaignMatches.map((m) => {
      if (m.duels.length > 0) return m

      const oppTeam = m.opponentTrainer.roster
      let oppSupportPassives = 0
      oppTeam.forEach((p) => {
        if (p.passive && p.primaryRole === 'Suporte') {
          oppSupportPassives += p.passive.value
        }
      })
      const oppTypePenalty = calculateTypeRedundancyPenalty(oppTeam)

      const chosen = m.slotsCount === 6 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2]
      const duels: DuelResult[] = []
      let pScore = 0
      let oScore = 0

      for (let i = 0; i < m.slotsCount; i++) {
        const pSlotIndex = chosen[i]
        const pPoke = playerTeam[pSlotIndex]
        const pSlotRole = selectedFormation.slots[pSlotIndex]
        const oPoke = oppTeam[m.opponentChosenIndices[i] % oppTeam.length]

        const duel = simulateDuel(pPoke, oPoke, pSlotRole, oPoke.primaryRole, playerSupportPassives, oppSupportPassives, 0, 0, playerTypePenalty, oppTypePenalty)
        duels.push(duel)
        if (duel.winner === 'player') pScore++
        else oScore++
      }
      if (pScore === oScore) {
        if (Math.random() > 0.45) pScore++
        else oScore++
      }

      return {
        ...m,
        playerChosenIndices: chosen,
        duels,
        playerScore: pScore,
        opponentScore: oScore,
        won: pScore > oScore
      }
    })

    setCampaignMatches(updated)
    setPhase('results')
    confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } })
  }

  // Exportar Log JSON com todas as batalhas e justificativas detalhadas
  const exportBattleLogsJSON = () => {
    const logData = {
      timestamp: new Date().toISOString(),
      formation: selectedFormation.name,
      battleMode,
      difficulty,
      playerTeam: team.map((p, idx) => ({
        slot: idx + 1,
        role: selectedFormation.slots[idx],
        pokemon: p ? { species: p.species, rating: p.rating, types: p.types, primaryRole: p.primaryRole } : null
      })),
      campaignMatches: campaignMatches.map(m => ({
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

  if (isCatalogLoading) {
    return (
      <main className="min-h-screen bg-[#EDE8D0] flex items-center justify-center p-6">
        <section className="max-w-md w-full rounded-2xl border border-[#D8D2B4] bg-[#F7F4E9] p-8 text-center shadow-lg">
          <RefreshCw className="w-8 h-8 mx-auto mb-4 text-[#E24E34] animate-spin" />
          <h1 className="text-xl font-black">Carregando catálogo remoto</h1>
          <p className="mt-2 text-sm text-[#736E58]">Buscando treinadores e elencos no Supabase.</p>
        </section>
      </main>
    )
  }

  if (catalogError || !currentTrainer) {
    return (
      <main className="min-h-screen bg-[#EDE8D0] flex items-center justify-center p-6">
        <section className="max-w-lg w-full rounded-2xl border border-red-200 bg-[#F7F4E9] p-8 text-center shadow-lg">
          <ShieldAlert className="w-9 h-9 mx-auto mb-4 text-[#E24E34]" />
          <h1 className="text-xl font-black">Catálogo indisponível</h1>
          <p className="mt-2 text-sm text-[#736E58]">{catalogError ?? 'Nenhum treinador foi retornado pelo banco.'}</p>
          <button
            type="button"
            onClick={retryCatalog}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#111111] px-4 py-2 text-sm font-bold text-white"
          >
            <RefreshCw className="w-4 h-4" />
            Tentar novamente
          </button>
        </section>
      </main>
    )
  }

  const filledTeam = team.filter((p): p is Pokemon => p !== null)
  const avgRating = filledTeam.length ? Math.round(filledTeam.reduce((acc, p) => acc + p.rating, 0) / filledTeam.length) : 0
  const avgOffense = filledTeam.length ? Math.round(filledTeam.reduce((acc, p) => acc + p.offense, 0) / filledTeam.length) : 0
  const avgDefense = filledTeam.length ? Math.round(filledTeam.reduce((acc, p) => acc + p.defense, 0) / filledTeam.length) : 0
  const avgSpeed = filledTeam.length ? Math.round(filledTeam.reduce((acc, p) => acc + p.speed, 0) / filledTeam.length) : 0
  const redundancyPenalty = calculateTypeRedundancyPenalty(team)

  return (
    <div className="min-h-screen bg-[#EDE8D0] text-[#1A1A1A] flex flex-col font-sans select-none relative">
      
      {/* Tooltip Flutuante */}
      {hoveredPassive && (
        <div 
          className="fixed pointer-events-none z-50 bg-[#1A1A1A] text-white p-3 rounded-xl text-xs max-w-xs shadow-2xl border border-white/20"
          style={{ top: hoveredPassive.y - 10, left: hoveredPassive.x + 15 }}
        >
          <div className="flex items-center gap-1.5 text-purple-300 font-black uppercase text-[11px] mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            {hoveredPassive.name}
          </div>
          <p className="text-slate-200 leading-relaxed text-[11px]">{hoveredPassive.desc}</p>
        </div>
      )}

      {/* Top Header */}
      <header className="border-b border-[#D8D2B4] bg-[#F7F4E9] px-6 py-3 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#E24E34] text-white flex items-center justify-center font-black text-lg shadow-xs">
            7
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-[#111111]">
              7a0 <span className="text-[#E24E34]">POKÉMON</span>
            </h1>
            <p className="text-[11px] font-semibold text-[#736E58] uppercase tracking-wider">
              Draft Estratégico & Torneio dos Campeões
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center bg-[#E5E0C8] p-0.5 rounded-lg border border-[#D5CFB1] text-[10px] font-black uppercase">
            <button
              onClick={() => setDifficulty('facil')}
              className={`px-2 py-0.5 rounded transition-all ${difficulty === 'facil' ? 'bg-[#27AE60] text-white shadow-xs' : 'text-[#736E58] hover:text-black'}`}
            >
              Fácil (+2%)
            </button>
            <button
              onClick={() => setDifficulty('medio')}
              className={`px-2 py-0.5 rounded transition-all ${difficulty === 'medio' ? 'bg-[#111111] text-white shadow-xs' : 'text-[#736E58] hover:text-black'}`}
            >
              Médio
            </button>
            <button
              onClick={() => setDifficulty('dificil')}
              className={`px-2 py-0.5 rounded transition-all ${difficulty === 'dificil' ? 'bg-[#E24E34] text-white shadow-xs' : 'text-[#736E58] hover:text-black'}`}
            >
              Difícil (IA Counter)
            </button>
          </div>

          <button
            onClick={() => setShowRulebook(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFFFFF] border-2 border-[#1A1A1A] hover:bg-[#FAF8F2] rounded-lg text-xs font-black uppercase transition-all shadow-xs cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#E24E34]" />
            Guia de Regras
          </button>

          {phase !== 'formation' && (
            <div className="hidden md:flex items-center gap-3 text-xs font-bold text-[#4A4533]">
              <div className="flex items-center bg-[#E5E0C8] p-0.5 rounded-lg border border-[#D5CFB1]">
                <button
                  onClick={() => setBattleMode('x1')}
                  className={`px-2 py-0.5 rounded text-[10px] font-black uppercase transition-all ${
                    battleMode === 'x1' ? 'bg-[#111111] text-white shadow-xs' : 'text-[#736E58] hover:text-black'
                  }`}
                >
                  1v1
                </button>
                <button
                  onClick={() => setBattleMode('continuo')}
                  className={`px-2 py-0.5 rounded text-[10px] font-black uppercase transition-all ${
                    battleMode === 'continuo' ? 'bg-[#E24E34] text-white shadow-xs' : 'text-[#736E58] hover:text-black'
                  }`}
                >
                  Contínuo
                </button>
              </div>

              <div className="flex items-center gap-1.5 bg-[#EDE8D0] px-3 py-1 rounded border border-[#D5CFB1]">
                <span className="text-[10px] text-[#736E58] uppercase">Rating:</span>
                <span className="text-sm font-black text-[#111111]">{avgRating || '--'}</span>
              </div>
              <div className="flex items-center gap-2 bg-[#EDE8D0] px-2.5 py-1 rounded border border-[#D5CFB1]">
                <span className="text-[#C0392B]">ATQ: {avgOffense || '--'}</span>
                <span className="text-[#2980B9]">DEF: {avgDefense || '--'}</span>
                <span className="text-[#27AE60]">VEL: {avgSpeed || '--'}</span>
              </div>

              {redundancyPenalty > 0 && (
                <div className="flex items-center gap-1 bg-red-100 border border-red-300 text-red-800 px-2 py-0.5 rounded text-[10px] font-bold">
                  <ShieldAlert className="w-3 h-3" />
                  Repetição
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* MODAL: GUIA */}
      {showRulebook && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF8F2] border-4 border-[#1A1A1A] rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl relative space-y-5">
            <div className="flex items-center justify-between border-b-2 border-[#D5CFB1] pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#E24E34]" />
                <h2 className="text-xl font-black text-[#111111] uppercase tracking-tight">
                  Manual de Variáveis & Mecânicas do Motor
                </h2>
              </div>
              <button
                onClick={() => setShowRulebook(false)}
                className="p-1 rounded-lg hover:bg-[#EDE8D0] text-black cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-[#2A2A2A] leading-relaxed">
              <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
                <h3 className="font-black text-sm text-[#111111]">1. Overall (Rating 50-99) — O Maior Peso</h3>
                <p>O Rating é a métrica principal. Cada ponto de diferença ajusta a margem base do duelo em 0.45x.</p>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
                <h3 className="font-black text-sm text-[#111111]">2. Triângulo Tático Simétrico</h3>
                <p>• <strong>Veloz vs Ofensivo Frágil</strong>: Veloz ganha iniciativa (+3.5%) sobre atacantes com defesa baixa.</p>
                <p>• <strong>Tanque anula Velocidade</strong>: Se a Defesa for ≥ 92, a velocidade do rival perde relevância.</p>
                <p>• <strong>Defesa</strong>: Defesa excedente anula o ataque rival, mas não vira ataque próprio.</p>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
                <h3 className="font-black text-sm text-[#111111]">3. Passiva de Suporte Exige Slot de Suporte!</h3>
                <p>O buff passivo de suporte só é ativado se o Pokémon estiver posicionado no slot funcional <strong>Suporte</strong>.</p>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
                <h3 className="font-black text-sm text-[#111111]">4. Níveis de Dificuldade da IA</h3>
                <p>• <strong>Fácil</strong>: IA escolhe semi-aleatoriamente e o jogador recebe +2% de reforço geral de sorte.</p>
                <p>• <strong>Médio</strong>: IA escala seus melhores Pokémon e counters diretos.</p>
                <p>• <strong>Difícil (Mind Games)</strong>: IA prevê que você tentará counterar as forças dela e escala os counters dos seus counters.</p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowRulebook(false)}
                className="py-2 px-6 rounded-xl bg-[#1A1A1A] text-white font-black text-xs uppercase cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 flex flex-col justify-center">

        {/* FASE 1: ESCOLHA DA FORMAÇÃO (AJUSTADO: 3 EM CIMA E 2 EMBAIXO SEM ROLAR A TELA!) */}
        {phase === 'formation' && (
          <div className="max-w-4xl mx-auto w-full text-center space-y-5">
            <div className="space-y-1.5">
              <span className="text-xs font-black uppercase tracking-widest text-[#E24E34] bg-[#E24E34]/10 px-3 py-1 rounded-full border border-[#E24E34]/20">
                Pré-Jogo
              </span>
              <h2 className="text-3xl font-black text-[#1A1A1A] tracking-tight">Escolha a Formação Tática</h2>
              <p className="text-xs text-[#736E58] font-medium">
                Defina a distribuição dos 6 slots funcionais no campo de batalha 3x2.
              </p>
            </div>

            {/* Grid 3 em cima e 2 embaixo */}
            <div className="space-y-3">
              {/* Fileira Superior: 3 Formações */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {FORMATIONS.slice(0, 3).map(f => (
                  <button
                    key={f.id}
                    onClick={() => startNewRun(f)}
                    className="p-3.5 rounded-xl bg-[#F7F4E9] border-2 border-[#D8D2B4] hover:border-[#E24E34] transition-all text-left flex flex-col justify-between space-y-2.5 cursor-pointer shadow-xs hover:shadow-sm"
                  >
                    <div>
                      <h3 className="font-black text-sm text-[#111111]">{f.name}</h3>
                      <p className="text-[10px] text-[#736E58] font-medium">Distribuição do 3x2</p>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {f.slots.map((slot, i) => (
                        <span
                          key={i}
                          className={`text-[9px] px-1.5 py-0.2 rounded font-bold border ${
                            slot === 'Ofensivo'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : slot === 'Defensivo'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : slot === 'Veloz'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-purple-50 text-purple-700 border-purple-200'
                          }`}
                        >
                          {slot}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>

              {/* Fileira Inferior: 2 Formações centralizadas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
                {FORMATIONS.slice(3, 5).map(f => (
                  <button
                    key={f.id}
                    onClick={() => startNewRun(f)}
                    className="p-3.5 rounded-xl bg-[#F7F4E9] border-2 border-[#D8D2B4] hover:border-[#E24E34] transition-all text-left flex flex-col justify-between space-y-2.5 cursor-pointer shadow-xs hover:shadow-sm"
                  >
                    <div>
                      <h3 className="font-black text-sm text-[#111111]">{f.name}</h3>
                      <p className="text-[10px] text-[#736E58] font-medium">Distribuição do 3x2</p>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {f.slots.map((slot, i) => (
                        <span
                          key={i}
                          className={`text-[9px] px-1.5 py-0.2 rounded font-bold border ${
                            slot === 'Ofensivo'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : slot === 'Defensivo'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : slot === 'Veloz'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-purple-50 text-purple-700 border-purple-200'
                          }`}
                        >
                          {slot}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FASE 2: DRAFT */}
        {phase === 'draft' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            
            {/* LADO ESQUERDO: SELEÇÃO + ANO + LISTA DE POKÉMONS */}
            <div className="md:col-span-5 space-y-3">
              <div className="bg-[#FFFFFF] border border-[#D5CFB1] rounded-xl p-4 shadow-sm relative">
                <span className="text-[10px] font-black uppercase text-[#99947D] tracking-widest block">
                  SAIU
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-xl font-bold text-[#736E58]">TR</span>
                  <h2 className="text-2xl font-black text-[#111111] tracking-tight leading-none">
                    {currentTrainer.trainerName}
                  </h2>
                </div>
                <div className="mt-1">
                  <span className="text-xl font-black text-[#E24E34]">
                    {currentTrainer.momentName}
                  </span>
                </div>
                <p className="text-[10px] font-semibold text-[#8C876F] mt-1 uppercase">
                  {currentTrainer.title} • Gen {currentTrainer.generation}
                </p>
              </div>

              {/* Botões de Re-sorteio (Só habilitam se tiver alternativas válidas no banco) */}
              <div className="bg-[#F7F4E9] border border-[#D5CFB1] rounded-xl p-3 shadow-xs">
                <p className="text-[10px] font-bold text-[#736E58] uppercase tracking-wider mb-2">
                  NÃO CURTIU? RE-SORTEIE ({trainerRerolls + momentRerolls} RESTANTES)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleTrainerReroll}
                    disabled={!canRerollTrainer}
                    title={!canRerollTrainer ? 'Sem outros treinadores disponíveis ou limite atingido' : ''}
                    className="py-2 px-3 rounded-lg bg-[#FFFFFF] border-2 border-[#1A1A1A] hover:bg-[#F0ECE1] disabled:opacity-30 disabled:cursor-not-allowed text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer uppercase transition-all shadow-xs"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Outro Treinador ({trainerRerolls})
                  </button>
                  <button
                    onClick={handleMomentReroll}
                    disabled={!canRerollMoment}
                    title={!canRerollMoment ? 'Este treinador não possui outro momento cadastrado ou limite atingido' : ''}
                    className="py-2 px-3 rounded-lg bg-[#FFFFFF] border-2 border-[#1A1A1A] hover:bg-[#F0ECE1] disabled:opacity-30 disabled:cursor-not-allowed text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer uppercase transition-all shadow-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Outro Momento ({momentRerolls})
                  </button>
                </div>
              </div>

              {/* Lista Vertical de Escolha de Pokémon */}
              <div className="bg-[#FFFFFF] border border-[#D5CFB1] rounded-xl p-3 shadow-sm">
                <span className="text-[10px] font-black uppercase text-[#736E58] tracking-wider block mb-2">
                  ESCOLHA UM POKÉMON ({currentTrainer.roster.length} DISPONÍVEIS):
                </span>

                <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                  {currentTrainer.roster.map((poke, rosterIndex) => {
                    const candidate = createDraftCandidate(currentTrainer.id, rosterIndex, poke)
                    const isSelected = selectedPokemonToPlace?.rosterSlotId === candidate.rosterSlotId
                    const isDuplicate = isPokemonAlreadyInTeam(candidate)

                    return (
                      <div
                        key={candidate.rosterSlotId}
                        onClick={() => {
                          if (isDuplicate) {
                            alert('Este exemplar já está no seu time. Escolha outra vaga do elenco.')
                            return
                          }
                          setSelectedPokemonToPlace(candidate)
                        }}
                        className={`p-2.5 rounded-lg border-2 flex items-center justify-between transition-all ${
                          isDuplicate
                            ? 'opacity-40 bg-gray-100 border-gray-300 cursor-not-allowed'
                            : isSelected
                            ? 'bg-[#FDF3E7] border-[#E24E34] shadow-xs cursor-pointer'
                            : 'bg-[#FAF8F2] border-[#E5E0C8] hover:border-[#B5B095] hover:bg-white cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <img src={poke.sprite} alt="" className="w-10 h-10 object-contain" />
                          <div>
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-xs font-black text-[#111111]">{poke.species}</span>
                              <span className="text-[9px] font-bold text-[#736E58] uppercase">
                                {poke.roles.join('/')}
                              </span>
                            </div>
                            {poke.name !== poke.species && (
                              <span className="text-[9px] font-semibold text-[#736E58] block truncate max-w-52">
                                {poke.name}
                              </span>
                            )}
                            
                            <div className="flex items-center gap-1 mt-0.5">
                              <span className="text-[9px] font-black text-amber-700 bg-amber-100 px-1 py-0.2 rounded flex items-center gap-0.5">
                                <Star className="w-2.5 h-2.5 fill-amber-600" />
                                {poke.primaryRole}
                              </span>
                            </div>

                            {poke.passive && (
                              <div 
                                className="mt-1 flex items-center gap-1 cursor-help w-fit"
                                onMouseEnter={(e) => {
                                  const rect = e.currentTarget.getBoundingClientRect()
                                  setHoveredPassive({
                                    name: poke.passive!.name,
                                    desc: poke.passive!.description,
                                    x: rect.right,
                                    y: rect.top
                                  })
                                }}
                                onMouseLeave={() => setHoveredPassive(null)}
                              >
                                <span className="text-[9px] font-black text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded flex items-center gap-1">
                                  <Sparkles className="w-2.5 h-2.5" />
                                  {poke.passive.name}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-base font-black text-[#111111]">{poke.rating}</span>
                          <span className={`text-[10px] font-bold px-2 py-1 rounded transition-colors ${
                            isDuplicate
                              ? 'bg-gray-200 text-gray-500'
                              : isSelected
                              ? 'bg-[#E24E34] text-white'
                              : 'bg-[#EDE8D0] text-[#4A4533]'
                          }`}>
                            {isDuplicate ? 'REPETIDO' : isSelected ? 'CLIQUE NO SLOT' : 'ESCOLHER'}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* LADO DIREITO: ESTÁDIO */}
            <div className="md:col-span-7 flex flex-col space-y-3">
              <div className="bg-[#FFFFFF] border border-[#D5CFB1] rounded-xl p-3 flex items-center justify-between shadow-xs">
                <div>
                  <span className="text-xs font-black text-[#111111] uppercase tracking-wide">
                    Estádio da Liga Pokémon (Grid 3x2)
                  </span>
                  <p className="text-[11px] text-[#736E58]">
                    {selectedPokemonToPlace 
                      ? `Encaixe ${selectedPokemonToPlace.species} em um slot compatível (${selectedPokemonToPlace.roles.join(', ')})`
                      : 'Escolha um Pokémon à esquerda para alocar no campo'}
                  </p>
                </div>
                <span className="text-xs font-black bg-[#E24E34] text-white px-2.5 py-1 rounded-md">
                  {filledTeam.length} / 6
                </span>
              </div>

              {/* O Campo / Estádio */}
              <div className="relative rounded-2xl overflow-hidden border-4 border-[#3D5A40] shadow-lg min-h-[460px] flex flex-col justify-center p-4">
                <div 
                  className="absolute inset-0 bg-cover bg-center brightness-90 saturate-110"
                  style={{ backgroundImage: `url('/stadium.jpg')` }}
                />
                <div className="absolute inset-0 bg-black/25 backdrop-blur-[1px]" />

                {/* Grid 3x2 */}
                <div className="relative z-10 grid grid-cols-3 grid-rows-2 gap-4 h-full my-auto">
                  {selectedFormation.slots.map((role, idx) => {
                    const poke = team[idx]
                    const canFit = selectedPokemonToPlace && isCompatible(selectedPokemonToPlace, role)
                    const isPreferred = selectedPokemonToPlace && selectedPokemonToPlace.primaryRole === role

                    return (
                      <div
                        key={idx}
                        onClick={() => handleSlotClick(idx)}
                        className={`rounded-xl border-2 transition-all p-2 flex flex-col items-center justify-between backdrop-blur-md cursor-pointer ${
                          poke
                            ? 'bg-[#1A251E]/85 border-[#4ADE80] shadow-md'
                            : isPreferred
                            ? 'bg-[#F59E0B]/40 border-2 border-amber-300 ring-2 ring-amber-400 animate-pulse'
                            : canFit
                            ? 'bg-[#F59E0B]/20 border-dashed border-[#F59E0B] hover:bg-[#F59E0B]/40'
                            : 'bg-black/50 border-dashed border-white/40 hover:border-white/70'
                        }`}
                      >
                        <div className="w-full flex items-center justify-between px-1">
                          <span className={`text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                            poke && poke.primaryRole === role
                              ? 'bg-amber-400 text-slate-950 border-amber-300 font-black'
                              : 'text-white bg-black/60 border-white/20'
                          }`}>
                            {role} {poke && poke.primaryRole === role && '★'}
                          </span>
                          {poke && (
                            <span className="text-xs font-black text-amber-300 bg-black/70 px-1.5 py-0.5 rounded">
                              {poke.rating}
                            </span>
                          )}
                        </div>

                        {poke ? (
                          <div className="flex flex-col items-center text-center">
                            <img src={poke.sprite} alt="" className="w-16 h-16 object-contain filter drop-shadow-md my-0.5" />
                            <p className="text-[11px] font-black text-white leading-tight">{poke.species}</p>
                            {poke.primaryRole === role && (
                              <span className="text-[8px] font-black text-amber-300 uppercase tracking-widest mt-0.5">
                                Posicionamento Ideal
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="my-auto flex flex-col items-center text-center">
                            <div className={`w-12 h-12 rounded-full border-2 border-dashed flex items-center justify-center text-[10px] font-bold ${
                              isPreferred ? 'border-amber-300 text-amber-300 bg-amber-400/20' : 'border-white/50 text-white/70'
                            }`}>
                              Slot {idx + 1}
                            </div>
                            <span className="text-[10px] text-white/80 font-bold mt-1">
                              {isPreferred ? 'IDEAL' : canFit ? 'COMPATÍVEL' : role}
                            </span>
                          </div>
                        )}

                        <div className="w-full text-center">
                          <span className="text-[9px] text-white/60 font-semibold">
                            {poke ? poke.roles.join('/') : role}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FASE 3: ESTRATÉGIA PRÉ-BATALHA */}
        {phase === 'battle-strategy' && (
          <div className="max-w-4xl mx-auto w-full space-y-4">
            <div className="bg-[#FFFFFF] border border-[#D5CFB1] rounded-xl p-4 flex items-center justify-between shadow-xs">
              <div>
                <span className="text-xs font-black uppercase text-[#E24E34] tracking-widest block">
                  {campaignMatches[currentMatchIndex].roundName} • Modo {battleMode === 'x1' ? '1v1' : 'Contínuo'}
                </span>
                <h2 className="text-2xl font-black text-[#111111] tracking-tight">
                  Confronto vs {campaignMatches[currentMatchIndex].opponentTrainer.trainerName}
                </h2>
                <p className="text-xs text-[#736E58] font-medium">
                  {campaignMatches[currentMatchIndex].slotsCount === 6
                    ? 'Grande Final! Todos os 6 Pokémon entram em combate.'
                    : 'Analise o elenco do adversário e escale 3 Pokémon. Ele escolherá em segredo!'}
                </p>
              </div>

              <button
                onClick={skipToFinalResults}
                className="px-3.5 py-2 bg-[#F7F4E9] hover:bg-[#EFEAD8] border border-[#D5CFB1] text-xs font-black rounded-lg cursor-pointer text-[#4A4533] uppercase transition-colors"
              >
                Pular Campanha Toda
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Seu Time */}
              <div className="bg-[#FFFFFF] border-2 border-[#1A1A1A] rounded-xl p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-[#E5E0C8] pb-2">
                  <h3 className="text-sm font-black text-[#111111] uppercase tracking-wide">
                    Sua Escalação
                  </h3>
                  <span className="text-xs font-bold text-[#E24E34]">
                    {campaignMatches[currentMatchIndex].slotsCount === 6
                      ? '6 de 6 escalados'
                      : `${playerBattleSelection.length} / 3 selecionados`}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(team as Pokemon[]).map((poke, idx) => {
                    const isSelected = campaignMatches[currentMatchIndex].slotsCount === 6 || playerBattleSelection.includes(idx)

                    return (
                      <div
                        key={idx}
                        onClick={() => togglePlayerSelection(idx)}
                        className={`p-2 rounded-xl border-2 flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#FDF3E7] border-[#E24E34] shadow-xs scale-102'
                            : 'bg-[#FAF8F2] border-[#E5E0C8] hover:border-[#B5B095] opacity-70'
                        }`}
                      >
                        <span className="text-[10px] font-black text-[#111111] bg-[#EDE8D0] px-1 py-0.2 rounded">
                          {poke.rating}
                        </span>
                        <img src={poke.sprite} alt="" className="w-12 h-12 object-contain my-1" />
                        <p className="text-xs font-black text-[#111111] truncate w-full">{poke.species}</p>
                        <span className="text-[9px] font-bold text-[#736E58] uppercase">
                          {poke.types.join('/')}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Equipe Inteira do Oponente */}
              <div className="bg-[#FAF8F2] border border-[#D5CFB1] rounded-xl p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-[#E5E0C8] pb-2">
                  <div>
                    <h3 className="text-sm font-black text-[#736E58] uppercase tracking-wide">
                      Elenco Oponente ({campaignMatches[currentMatchIndex].opponentTrainer.trainerName})
                    </h3>
                    <p className="text-[10px] text-[#99947D] uppercase">
                      Ele escolherá 3 em segredo baseando-se no seu time!
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#736E58]">
                    {campaignMatches[currentMatchIndex].opponentTrainer.roster.length} Possíveis
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {campaignMatches[currentMatchIndex].opponentTrainer.roster.map((oppPoke, oIdx) => (
                    <div
                      key={oIdx}
                      className="p-2 rounded-xl border border-[#D5CFB1] bg-white flex flex-col items-center justify-between text-center shadow-2xs"
                    >
                      <span className="text-[10px] font-black text-[#111] bg-[#EDE8D0] px-1 py-0.2 rounded">
                        {oppPoke.rating}
                      </span>
                      <img src={oppPoke.sprite} alt="" className="w-12 h-12 object-contain my-1" />
                      <p className="text-xs font-black text-[#111111] truncate w-full">{oppPoke.species}</p>
                      <span className="text-[9px] font-bold text-[#736E58] uppercase">
                        {oppPoke.types.join('/')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Botão de Entrar em Campo */}
            <div className="flex justify-end pt-2">
              <button
                onClick={startMatch}
                disabled={
                  campaignMatches[currentMatchIndex].slotsCount !== 6 &&
                  playerBattleSelection.length < 3
                }
                className="py-3 px-8 rounded-xl bg-[#E24E34] hover:bg-[#C93B23] disabled:opacity-40 text-white font-black text-sm uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all shadow-md active:scale-98"
              >
                <Swords className="w-4 h-4" />
                Lançar ao Estádio & Batalhar
              </button>
            </div>
          </div>
        )}

        {/* FASE 4: SIMULAÇÃO CONFRONTO POR CONFRONTO */}
        {phase === 'battle-running' && (
          <div className="max-w-3xl mx-auto w-full space-y-5">
            {(() => {
              const match = campaignMatches[currentMatchIndex]
              const duel = match.duels[currentDuelStep]
              const isLastDuel = currentDuelStep === match.duels.length - 1

              return (
                <>
                  <div className="bg-[#FFFFFF] border-2 border-[#1A1A1A] rounded-2xl p-5 shadow-sm text-center">
                    <span className="text-xs font-black uppercase text-[#E24E34] tracking-widest block mb-1">
                      {match.roundName}
                    </span>
                    <div className="flex items-center justify-around">
                      <div className="w-1/3 text-left">
                        <p className="text-[10px] font-bold text-[#736E58] uppercase">Seu Time</p>
                        <h3 className="text-lg font-black text-[#111111]">Treinador</h3>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-5xl font-black text-[#E24E34]">{match.playerScore}</span>
                        <span className="text-2xl font-bold text-[#B8B090]">:</span>
                        <span className="text-5xl font-black text-[#4A4533]">{match.opponentScore}</span>
                      </div>

                      <div className="w-1/3 text-right">
                        <p className="text-[10px] font-bold text-[#736E58] uppercase">Oponente</p>
                        <h3 className="text-lg font-black text-[#111111]">{match.opponentTrainer.trainerName}</h3>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#FAF8F2] border-2 border-[#D5CFB1] rounded-2xl p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-[#E5E0C8] pb-2">
                      <span className="text-xs font-black text-[#111111] uppercase tracking-wide">
                        Luta {currentDuelStep + 1} de {match.duels.length}
                      </span>
                      <span className={`text-xs font-black px-2.5 py-0.5 rounded uppercase ${
                        duel.winner === 'player' ? 'bg-[#27AE60] text-white' : 'bg-[#E24E34] text-white'
                      }`}>
                        {duel.winner === 'player' ? 'Vitória do seu Pokémon!' : 'Vitória do Oponente!'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-6">
                      {/* Lado do Jogador */}
                      <div className="flex flex-col items-center text-center w-5/12 space-y-2">
                        <span className="text-xl font-black text-[#111111] bg-[#EDE8D0] px-2.5 py-0.5 rounded shadow-2xs">
                          {duel.playerPokemon.rating}
                        </span>
                        <img src={duel.playerPokemon.sprite} alt="" className="w-24 h-24 object-contain filter drop-shadow" />
                        <div>
                          <h4 className="font-black text-sm text-[#111111]">{duel.playerPokemon.species}</h4>
                          <span className="text-[10px] font-bold text-[#736E58] uppercase">
                            {duel.playerPokemon.types.join(' / ')}
                          </span>
                        </div>
                      </div>

                      <div className="text-2xl font-black text-[#E24E34]">
                        VS
                      </div>

                      {/* Lado do Oponente */}
                      <div className="flex flex-col items-center text-center w-5/12 space-y-2">
                        <span className="text-xl font-black text-[#111111] bg-[#EDE8D0] px-2.5 py-0.5 rounded shadow-2xs">
                          {duel.opponentPokemon.rating}
                        </span>
                        <img src={duel.opponentPokemon.sprite} alt="" className="w-24 h-24 object-contain filter drop-shadow" />
                        <div>
                          <h4 className="font-black text-sm text-[#111111]">{duel.opponentPokemon.species}</h4>
                          <span className="text-[10px] font-bold text-[#736E58] uppercase">
                            {duel.opponentPokemon.types.join(' / ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Botão de Avançar */}
                    <div className="pt-2 border-t border-[#E5E0C8] flex justify-end">
                      <button
                        onClick={handleNextDuelOrMatch}
                        className="py-2.5 px-6 rounded-xl bg-[#1A1A1A] hover:bg-[#333333] text-white font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all shadow-sm"
                      >
                        {isLastDuel 
                          ? (currentMatchIndex < 6 ? 'Próxima Partida' : 'Ver Resultado da Temporada')
                          : 'Próxima Luta'}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </>
              )
            })()}
          </div>
        )}

        {/* FASE 5: TELA DE RESULTADOS FINAIS (AJUSTADO: 3 EM CIMA E 2 EMBAIXO + EXPORTAÇÃO JSON) */}
        {phase === 'results' && (
          <div className="max-w-2xl mx-auto w-full text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-[#E24E34] text-white flex items-center justify-center mx-auto shadow-md">
              <Trophy className="w-7 h-7" />
            </div>
            
            <div>
              <h2 className="text-3xl font-black text-[#111111] tracking-tight">Fim da Temporada!</h2>
              <p className="text-xs text-[#736E58] font-medium mt-1">
                Confira o desempenho oficial nos 5 Indicadores do 7a0:
              </p>
            </div>

            {/* Grid 3 em cima e 2 embaixo (Idêntico ao solicitado!) */}
            {(() => {
              const wins = campaignMatches.filter(m => m.won).length
              const isChampion = campaignMatches[6]?.won || false
              const isUnbeaten = wins === 7
              const kosFor = campaignMatches.reduce((acc, m) => acc + m.playerScore, 0)
              const kosAgainst = campaignMatches.reduce((acc, m) => acc + m.opponentScore, 0)
              const saldo = kosFor - kosAgainst
              const isPerfect = isUnbeaten && kosAgainst === 0

              return (
                <div className="space-y-3">
                  {/* Fileira Superior: 3 Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
                      <p className="text-[10px] font-black text-[#736E58] uppercase">Campeão</p>
                      <p className={`text-base font-black mt-1 ${isChampion ? 'text-[#E24E34]' : 'text-[#99947D]'}`}>
                        {isChampion ? 'SIM' : 'NÃO'}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
                      <p className="text-[10px] font-black text-[#736E58] uppercase">Invicto</p>
                      <p className={`text-base font-black mt-1 ${isUnbeaten ? 'text-[#27AE60]' : 'text-[#99947D]'}`}>
                        {isUnbeaten ? 'SIM' : 'NÃO'}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
                      <p className="text-[10px] font-black text-[#736E58] uppercase">7 Vitórias</p>
                      <p className={`text-base font-black mt-1 ${wins === 7 ? 'text-[#E24E34]' : 'text-[#111111]'}`}>
                        {wins} / 7
                      </p>
                    </div>
                  </div>

                  {/* Fileira Inferior: 2 Cards centralizados */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
                    <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
                      <p className="text-[10px] font-black text-[#736E58] uppercase">Run Perfeita</p>
                      <p className={`text-base font-black mt-1 ${isPerfect ? 'text-[#E24E34]' : 'text-[#99947D]'}`}>
                        {isPerfect ? 'CONQUISTADA' : 'NÃO'}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
                      <p className="text-[10px] font-black text-[#736E58] uppercase">Saldo de KOs</p>
                      <p className="text-base font-black mt-1 text-[#2980B9]">
                        {saldo > 0 ? `+${saldo}` : saldo}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })()}

            {/* Ações Finais: Jogar de novo + Exportar Log JSON */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => setPhase('formation')}
                className="w-full sm:w-auto py-3 px-8 rounded-xl bg-[#E24E34] hover:bg-[#C93B23] text-white font-black text-sm uppercase tracking-wider transition-all shadow-md active:scale-98 cursor-pointer"
              >
                Jogar Nova Temporada
              </button>

              <button
                onClick={exportBattleLogsJSON}
                className="w-full sm:w-auto py-3 px-6 rounded-xl bg-[#FFFFFF] hover:bg-[#FAF8F2] border-2 border-[#1A1A1A] text-[#111111] font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-xs active:scale-98 cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#E24E34]" />
                Baixar Log JSON de Teste
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
export default App
