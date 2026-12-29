import { useCallback, useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import { GameHeader } from './components/GameHeader'
import { PassiveTooltip } from './components/PassiveTooltip'
import { RulebookModal } from './components/RulebookModal'
import { loadPlayableTrainers } from './data/trainerRepository'
import { createCampaign, playRound, skipCampaign, type Campaign } from './engine/campaign'
import {
  canRerollMoment,
  canRerollTrainer,
  forceDraw,
  isDraftComplete,
  isDraftStuck,
  movePokemon,
  pickPokemon,
  rerollMoment,
  rerollTrainer,
  startDraft,
  type DraftState,
} from './engine/draft'
import { exportBattleLog } from './screens/battleLog'
import { BattleRunningScreen } from './screens/BattleRunningScreen'
import { BattleStrategyScreen } from './screens/BattleStrategyScreen'
import { CatalogErrorScreen } from './screens/CatalogErrorScreen'
import { CatalogLoadingScreen } from './screens/CatalogLoadingScreen'
import { DraftScreen } from './screens/DraftScreen'
import { FormationScreen } from './screens/FormationScreen'
import type { GamePhase, HoveredPassive } from './screens/gameTypes'
import { ResultsScreen } from './screens/ResultsScreen'
import type { BattleMode, Difficulty, Formation, Pokemon, TrainerMoment } from './types/game'

/** As telas só guardam o estado e mostram o resultado: as regras ficam em `engine/`. */
export function App() {
  const [trainers, setTrainers] = useState<TrainerMoment[]>([])
  const [isCatalogLoading, setIsCatalogLoading] = useState(true)
  const [catalogError, setCatalogError] = useState<string | null>(null)
  const [phase, setPhase] = useState<GamePhase>('formation')
  const [battleMode, setBattleMode] = useState<BattleMode>('x1')
  const [difficulty, setDifficulty] = useState<Difficulty>('medio')

  // Draft
  const [draft, setDraft] = useState<DraftState | null>(null)
  const [selectedPokemonToPlace, setSelectedPokemonToPlace] = useState<Pokemon | null>(null)
  const [movingSlot, setMovingSlot] = useState<number | null>(null)

  // Tooltip Flutuante para Habilidades
  const [hoveredPassive, setHoveredPassive] = useState<HoveredPassive | null>(null)

  // Modal do Manual de Regras
  const [showRulebook, setShowRulebook] = useState(false)

  // Campanha: `shownRound` é a partida em exibição, que já foi jogada pelo motor.
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [shownRound, setShownRound] = useState(0)
  const [playerLineup, setPlayerLineup] = useState<number[]>([])
  const [currentDuelStep, setCurrentDuelStep] = useState(0)

  const reloadCatalog = useCallback(async () => {
    try {
      setTrainers(await loadPlayableTrainers())
    } catch (error) {
      setTrainers([])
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

  /** Atualiza o draft depois de um sorteio e limpa o que estava selecionado. */
  const updateDraft = (next: DraftState) => {
    setDraft(next)
    setSelectedPokemonToPlace(null)
    setMovingSlot(null)
    setHoveredPassive(null)
  }

  const startNewRun = (formation: Formation) => {
    updateDraft(startDraft(trainers, formation, `${Date.now()}-${Math.random()}`))
    setCampaign(null)
    setPhase('draft')
  }

  // Slot ocupado inicia ou conclui um remanejamento; slot vazio recebe o Pokémon escolhido.
  const handleSlotClick = (slotIndex: number) => {
    if (!draft) return

    if (movingSlot !== null) {
      if (movingSlot !== slotIndex) {
        const change = movePokemon(draft.team, draft.formation, movingSlot, slotIndex)
        if (!change.ok) {
          alert('As funções não permitem essa mudança de lugar.')
          return
        }
        setDraft({ ...draft, team: change.team })
      }
      setMovingSlot(null)
      return
    }

    if (draft.team[slotIndex]) {
      setMovingSlot(slotIndex)
      return
    }
    if (!selectedPokemonToPlace) return

    const pick = pickPokemon(draft, trainers, selectedPokemonToPlace, slotIndex)
    if (!pick.ok) {
      alert(pick.reason === 'repetido'
        ? 'Este exemplar já está no seu time. Escolha outra vaga do elenco.'
        : `Este Pokémon (${selectedPokemonToPlace.species}) não é compatível com o slot ${draft.formation.slots[slotIndex]}!`)
      return
    }

    updateDraft(pick.state)
    if (isDraftComplete(pick.state)) startCampaign(pick.state)
  }

  const startCampaign = ({ team, formation }: DraftState) => {
    setCampaign(createCampaign({
      team: team.filter((pokemon): pokemon is Pokemon => pokemon !== null),
      formation,
      trainers,
      difficulty,
      mode: battleMode,
    }, Math.random))
    setPlayerLineup([])
    setPhase('battle-strategy')
  }

  const togglePlayerSelection = (teamIndex: number) => {
    if (!campaign) return
    const { slotsCount } = campaign.rounds[campaign.currentRound]
    if (slotsCount === campaign.team.length) return

    if (playerLineup.includes(teamIndex)) {
      setPlayerLineup(playerLineup.filter(index => index !== teamIndex))
    } else if (playerLineup.length < slotsCount) {
      setPlayerLineup([...playerLineup, teamIndex])
    }
  }

  const startMatch = () => {
    if (!campaign) return
    const { slotsCount } = campaign.rounds[campaign.currentRound]
    const lineup = slotsCount === campaign.team.length ? campaign.team.map((_, index) => index) : playerLineup
    if (lineup.length !== slotsCount) return

    setShownRound(campaign.currentRound)
    setCampaign(playRound(campaign, lineup, Math.random))
    setCurrentDuelStep(0)
    setPhase('battle-running')
  }

  const showResults = (finished: Campaign) => {
    setPhase('results')
    if (finished.status === 'campeao') {
      void confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } })
    }
  }

  const goToNextMatch = () => {
    if (!campaign) return
    if (campaign.status !== 'em-andamento') {
      showResults(campaign)
      return
    }
    setPlayerLineup([])
    setPhase('battle-strategy')
  }

  const skipToFinalResults = () => {
    if (!campaign) return
    const finished = skipCampaign(campaign, Math.random)
    setCampaign(finished)
    showResults(finished)
  }

  if (isCatalogLoading) return <CatalogLoadingScreen />

  if (catalogError || trainers.length === 0) {
    return <CatalogErrorScreen message={catalogError} onRetry={retryCatalog} />
  }

  return (
    <div className="min-h-screen bg-[#EDE8D0] text-[#1A1A1A] flex flex-col font-sans select-none relative">
      {hoveredPassive && <PassiveTooltip passive={hoveredPassive} />}

      <GameHeader
        team={draft?.team ?? []}
        difficulty={difficulty}
        battleMode={battleMode}
        showTeamStatus={phase !== 'formation'}
        isLocked={phase === 'battle-strategy' || phase === 'battle-running'}
        onDifficultyChange={setDifficulty}
        onBattleModeChange={setBattleMode}
        onOpenRulebook={() => setShowRulebook(true)}
      />

      {showRulebook && <RulebookModal onClose={() => setShowRulebook(false)} />}

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 flex flex-col justify-center">
        {phase === 'formation' && <FormationScreen onSelectFormation={startNewRun} />}

        {phase === 'draft' && draft && (
          <DraftScreen
            formation={draft.formation}
            team={draft.team}
            currentTrainer={draft.current}
            selectedPokemonToPlace={selectedPokemonToPlace}
            movingSlot={movingSlot}
            trainerRerolls={draft.trainerRerolls}
            momentRerolls={draft.momentRerolls}
            canRerollTrainer={canRerollTrainer(draft, trainers)}
            canRerollMoment={canRerollMoment(draft, trainers)}
            isStuck={isDraftStuck(draft, trainers)}
            onTrainerReroll={() => updateDraft(rerollTrainer(draft, trainers))}
            onMomentReroll={() => updateDraft(rerollMoment(draft, trainers))}
            onForceDraw={() => updateDraft(forceDraw(draft, trainers))}
            onSelectPokemon={pokemon => {
              setSelectedPokemonToPlace(pokemon)
              setMovingSlot(null)
            }}
            onSlotClick={handleSlotClick}
            onHoverPassive={setHoveredPassive}
          />
        )}

        {phase === 'battle-strategy' && campaign && (
          <BattleStrategyScreen
            campaign={campaign}
            playerLineup={playerLineup}
            onTogglePokemon={togglePlayerSelection}
            onStartMatch={startMatch}
            onSkipCampaign={skipToFinalResults}
          />
        )}

        {phase === 'battle-running' && campaign && (
          <BattleRunningScreen
            campaign={campaign}
            roundIndex={shownRound}
            currentDuelStep={currentDuelStep}
            onNextDuel={() => setCurrentDuelStep(currentDuelStep + 1)}
            onNextMatch={goToNextMatch}
          />
        )}

        {phase === 'results' && campaign && (
          <ResultsScreen
            campaign={campaign}
            onPlayAgain={() => setPhase('formation')}
            onExportLog={() => exportBattleLog(campaign)}
          />
        )}
      </main>
    </div>
  )
}

export default App
