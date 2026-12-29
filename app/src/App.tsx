import { useCallback, useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import { GameHeader } from './components/GameHeader'
import { PassiveTooltip } from './components/PassiveTooltip'
import { RulebookModal } from './components/RulebookModal'
import { pickTrainerMoment } from './data/trainerRegistry'
import { loadPlayableTrainers } from './data/trainerRepository'
import { isRosterSlotAlreadyInTeam } from './engine/draft'
import { exportBattleLog } from './screens/battleLog'
import { BattleRunningScreen } from './screens/BattleRunningScreen'
import { BattleStrategyScreen } from './screens/BattleStrategyScreen'
import { createCampaign, isCompatible, playMatch, playRemainingMatches } from './screens/campaignRules'
import { CatalogErrorScreen } from './screens/CatalogErrorScreen'
import { CatalogLoadingScreen } from './screens/CatalogLoadingScreen'
import { DraftScreen } from './screens/DraftScreen'
import { FormationScreen } from './screens/FormationScreen'
import type { BattleMode, Difficulty, GamePhase, HoveredPassive, MatchData } from './screens/gameTypes'
import { ResultsScreen } from './screens/ResultsScreen'
import { FORMATIONS, type Formation, type Pokemon, type TrainerMoment } from './types/game'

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
  const [hoveredPassive, setHoveredPassive] = useState<HoveredPassive | null>(null)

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
    setCurrentTrainer(pickTrainerMoment(trainers))
    setSelectedPokemonToPlace(null)
  }

  // Disponibilidade de Reroll (Só habilita se houver alternativa real no banco)
  const availableOtherTrainers = currentTrainer
    ? trainers.filter(t => t.trainerName !== currentTrainer.trainerName)
    : []
  const availableOtherMomentsOfSameTrainer = currentTrainer
    ? trainers.filter(t => t.trainerName === currentTrainer.trainerName && t.id !== currentTrainer.id)
    : []

  const canRerollTrainer = trainerRerolls > 0 && availableOtherTrainers.length > 0
  const canRerollMoment = momentRerolls > 0 && availableOtherMomentsOfSameTrainer.length > 0

  const handleTrainerReroll = () => {
    if (!currentTrainer || !canRerollTrainer) return
    setTrainerRerolls(prev => prev - 1)
    setCurrentTrainer(pickTrainerMoment(availableOtherTrainers))
    setSelectedPokemonToPlace(null)
  }

  const handleMomentReroll = () => {
    if (!currentTrainer || !canRerollMoment) return
    setMomentRerolls(prev => prev - 1)
    setCurrentTrainer(pickTrainerMoment(availableOtherMomentsOfSameTrainer))
    setSelectedPokemonToPlace(null)
  }

  // Encaixar no slot do campo
  const handleSlotClick = (slotIndex: number) => {
    if (!selectedPokemonToPlace) return

    if (isRosterSlotAlreadyInTeam(team, selectedPokemonToPlace)) {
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

  const initCampaign = (finalTeam: Pokemon[]) => {
    if (trainers.length === 0) return

    setCampaignMatches(createCampaign(finalTeam, trainers, difficulty))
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

  const startMatch = () => {
    const match = campaignMatches[currentMatchIndex]
    if (match.slotsCount !== 6 && playerBattleSelection.length < match.slotsCount) return

    const updatedMatches = [...campaignMatches]
    updatedMatches[currentMatchIndex] = playMatch(match, playerBattleSelection, battleMode, {
      team: team as Pokemon[],
      formation: selectedFormation,
      difficulty,
    })

    setCampaignMatches(updatedMatches)
    setCurrentDuelStep(0)
    setPhase('battle-running')
  }

  const showResults = () => {
    setPhase('results')
    confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } })
  }

  const handleNextDuelOrMatch = () => {
    if (currentDuelStep < campaignMatches[currentMatchIndex].duels.length - 1) {
      setCurrentDuelStep(prev => prev + 1)
    } else if (currentMatchIndex < 6) {
      setCurrentMatchIndex(prev => prev + 1)
      setPlayerBattleSelection([])
      setPhase('battle-strategy')
    } else {
      showResults()
    }
  }

  const skipToFinalResults = () => {
    setCampaignMatches(playRemainingMatches(campaignMatches, {
      team: team as Pokemon[],
      formation: selectedFormation,
      difficulty,
    }))
    showResults()
  }

  if (isCatalogLoading) return <CatalogLoadingScreen />

  if (catalogError || !currentTrainer) {
    return <CatalogErrorScreen message={catalogError} onRetry={retryCatalog} />
  }

  return (
    <div className="min-h-screen bg-[#EDE8D0] text-[#1A1A1A] flex flex-col font-sans select-none relative">
      {hoveredPassive && <PassiveTooltip passive={hoveredPassive} />}

      <GameHeader
        team={team}
        difficulty={difficulty}
        battleMode={battleMode}
        showTeamStatus={phase !== 'formation'}
        onDifficultyChange={setDifficulty}
        onBattleModeChange={setBattleMode}
        onOpenRulebook={() => setShowRulebook(true)}
      />

      {showRulebook && <RulebookModal onClose={() => setShowRulebook(false)} />}

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 flex flex-col justify-center">
        {phase === 'formation' && <FormationScreen onSelectFormation={startNewRun} />}

        {phase === 'draft' && (
          <DraftScreen
            formation={selectedFormation}
            team={team}
            currentTrainer={currentTrainer}
            selectedPokemonToPlace={selectedPokemonToPlace}
            trainerRerolls={trainerRerolls}
            momentRerolls={momentRerolls}
            canRerollTrainer={canRerollTrainer}
            canRerollMoment={canRerollMoment}
            onTrainerReroll={handleTrainerReroll}
            onMomentReroll={handleMomentReroll}
            onSelectPokemon={setSelectedPokemonToPlace}
            onSlotClick={handleSlotClick}
            onHoverPassive={setHoveredPassive}
          />
        )}

        {phase === 'battle-strategy' && (
          <BattleStrategyScreen
            match={campaignMatches[currentMatchIndex]}
            battleMode={battleMode}
            team={team as Pokemon[]}
            playerBattleSelection={playerBattleSelection}
            onTogglePokemon={togglePlayerSelection}
            onStartMatch={startMatch}
            onSkipCampaign={skipToFinalResults}
          />
        )}

        {phase === 'battle-running' && (
          <BattleRunningScreen
            match={campaignMatches[currentMatchIndex]}
            currentDuelStep={currentDuelStep}
            isLastMatch={currentMatchIndex === 6}
            onNext={handleNextDuelOrMatch}
          />
        )}

        {phase === 'results' && (
          <ResultsScreen
            matches={campaignMatches}
            onPlayAgain={() => setPhase('formation')}
            onExportLog={() => exportBattleLog({
              formation: selectedFormation,
              battleMode,
              difficulty,
              team,
              matches: campaignMatches,
            })}
          />
        )}
      </main>
    </div>
  )
}

export default App
