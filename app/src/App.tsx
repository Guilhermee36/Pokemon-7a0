import { useCallback, useEffect, useMemo, useState } from 'react'
import confetti from 'canvas-confetti'
import { GameHeader } from './components/GameHeader'
import { PassiveTooltip } from './components/PassiveTooltip'
import { RulebookModal } from './components/RulebookModal'
import { toRunInsert } from './data/runHistory'
import { saveRun } from './data/runRepository'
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
import { readStored, writeStored } from './screens/browserStorage'
import { BattleRunningScreen } from './screens/BattleRunningScreen'
import { BattleStrategyScreen } from './screens/BattleStrategyScreen'
import { CatalogErrorScreen } from './screens/CatalogErrorScreen'
import { CatalogLoadingScreen } from './screens/CatalogLoadingScreen'
import { DraftScreen } from './screens/DraftScreen'
import { FormationScreen } from './screens/FormationScreen'
import type { GamePhase, HoveredPassive, SaveStatus } from './screens/gameTypes'
import { HistoryScreen } from './screens/HistoryScreen'
import { describeCatalogError, OFFLINE_MESSAGE } from './screens/labels'
import { addLocalRun, removeLocalRun } from './screens/localHistory'
import { prefersReducedMotion } from './screens/motion'
import { ResultsScreen } from './screens/ResultsScreen'
import type { RouletteKind } from './screens/roulette'
import { restoreCampaign, SAVED_CAMPAIGN_KEY, type SavedCampaign } from './screens/savedCampaign'
import { restoreDraft, SAVED_DRAFT_KEY, toSavedDraft } from './screens/savedDraft'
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
  const [roulette, setRoulette] = useState<RouletteKind | null>(null)
  const [storedDraft, setStoredDraft] = useState(() => readStored(SAVED_DRAFT_KEY))
  const savedDraft = useMemo(() => restoreDraft(storedDraft, trainers), [storedDraft, trainers])
  const [savedCampaign, setSavedCampaign] = useState(() => restoreCampaign(readStored(SAVED_CAMPAIGN_KEY)))

  // Tooltip Flutuante para Habilidades
  const [hoveredPassive, setHoveredPassive] = useState<HoveredPassive | null>(null)

  // Modal do Manual de Regras
  const [showRulebook, setShowRulebook] = useState(false)

  // Campanha: `shownRound` é a partida em exibição, que já foi jogada pelo motor.
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [shownRound, setShownRound] = useState(0)
  const [playerLineup, setPlayerLineup] = useState<number[]>([])
  const [currentDuelStep, setCurrentDuelStep] = useState(0)
  const [saveStatus, setSaveStatus] = useState<{ campaign: Campaign | null; status: SaveStatus }>({ campaign: null, status: 'salvando' })
  /** Tela para onde o histórico volta. */
  const [historyOrigin, setHistoryOrigin] = useState<GamePhase>('formation')

  const reloadCatalog = useCallback(async () => {
    try {
      // Sem isto, o cliente do banco repete a tentativa por vários segundos.
      if (!navigator.onLine) throw new Error(OFFLINE_MESSAGE)
      setTrainers(await loadPlayableTrainers())
    } catch (error) {
      setTrainers([])
      console.warn(error)
      setCatalogError(describeCatalogError(error))
    } finally {
      setIsCatalogLoading(false)
    }
  }, [])

  useEffect(() => {
    // Sincroniza uma fonte externa; as atualizações ocorrem após a resposta assíncrona.
    // oxlint-disable-next-line react/set-state-in-effect
    void reloadCatalog()
  }, [reloadCatalog])

  // Fechar ou recarregar a página no meio do draft não perde o time.
  useEffect(() => {
    if (phase === 'draft' && draft) {
      writeStored(SAVED_DRAFT_KEY, toSavedDraft({ draft, difficulty, battleMode }))
    }
  }, [phase, draft, difficulty, battleMode])

  useEffect(() => {
    if (campaign && (phase === 'battle-strategy' || phase === 'battle-running')) {
      const progress: SavedCampaign = { campaign, phase, shownRound, currentDuelStep }
      writeStored(SAVED_CAMPAIGN_KEY, progress)
    }
  }, [phase, campaign, shownRound, currentDuelStep])

  const forgetSavedGame = () => {
    writeStored(SAVED_DRAFT_KEY, null)
    setStoredDraft(null)
    writeStored(SAVED_CAMPAIGN_KEY, null)
    setSavedCampaign(null)
  }

  const retryCatalog = () => {
    setIsCatalogLoading(true)
    setCatalogError(null)
    void reloadCatalog()
  }

  /** Atualiza o draft, gira a roleta se houve sorteio e limpa o que estava selecionado. */
  const updateDraft = (next: DraftState, spin: RouletteKind | null) => {
    setDraft(next)
    setRoulette(prefersReducedMotion() ? null : spin)
    setSelectedPokemonToPlace(null)
    setMovingSlot(null)
    setHoveredPassive(null)
  }

  const startNewRun = (formation: Formation) => {
    forgetSavedGame()
    updateDraft(startDraft(trainers, formation, `${Date.now()}-${Math.random()}`), 'treinador')
    setCampaign(null)
    setPhase('draft')
  }

  const resumeGame = () => {
    if (savedCampaign) {
      const { campaign: saved } = savedCampaign
      setDifficulty(saved.difficulty)
      setBattleMode(saved.mode)
      setDraft(null)
      setCampaign(saved)
      setShownRound(savedCampaign.shownRound)
      setCurrentDuelStep(savedCampaign.currentDuelStep)
      setPlayerLineup([])
      setPhase(savedCampaign.phase)
      return
    }
    if (!savedDraft) return
    setDifficulty(savedDraft.difficulty)
    setBattleMode(savedDraft.battleMode)
    updateDraft(savedDraft.draft, null)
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

    const isComplete = isDraftComplete(pick.state)
    updateDraft(pick.state, isComplete ? null : 'treinador')
    if (isComplete) startCampaign(pick.state)
  }

  const startCampaign = ({ team, formation }: DraftState) => {
    setCampaign(createCampaign({
      team: team.filter((pokemon): pokemon is Pokemon => pokemon !== null),
      formation,
      trainers,
      difficulty,
      mode: battleMode,
    }, Math.random))
    forgetSavedGame()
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

  /** Guarda primeiro no navegador, e tira de lá quando o banco confirma. */
  const storeRun = async (finished: Campaign) => {
    const localId = crypto.randomUUID()
    const isLocal = addLocalRun(toRunInsert(finished, localId))
    setSaveStatus({ campaign: finished, status: 'salvando' })
    const { saved } = await saveRun(finished)
    if (saved) removeLocalRun(localId)
    const status = saved ? 'salva' : isLocal ? 'local' : 'falhou'
    // Uma resposta atrasada não pode mudar o aviso da campanha seguinte.
    setSaveStatus(current => (current.campaign === finished ? { campaign: finished, status } : current))
  }

  const openHistory = () => {
    setHistoryOrigin(phase)
    setPhase('history')
  }

  const showResults = (finished: Campaign) => {
    void storeRun(finished)
    forgetSavedGame()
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

  const savedGame = savedCampaign
    ? {
        title: 'Você tem uma campanha em andamento',
        description: `${savedCampaign.campaign.rounds[
          savedCampaign.phase === 'battle-running' ? savedCampaign.shownRound : savedCampaign.campaign.currentRound
        ].name}, com o time já montado.`,
        resumeLabel: 'Continuar campanha',
      }
    : savedDraft && {
        title: 'Você tem um draft pela metade',
        description: `${savedDraft.draft.formation.name}, com ${savedDraft.draft.team.filter(pokemon => pokemon !== null).length} de 6 Pokémon.`,
        resumeLabel: 'Continuar draft',
      }

  if (isCatalogLoading) return <CatalogLoadingScreen />

  if (catalogError || trainers.length === 0) {
    return <CatalogErrorScreen message={catalogError} onRetry={retryCatalog} />
  }

  return (
    <div className="min-h-screen bg-[#EDE8D0] text-[#1A1A1A] flex flex-col font-sans select-none relative">
      {hoveredPassive && <PassiveTooltip passive={hoveredPassive} />}

      <GameHeader
        team={draft?.team ?? campaign?.team ?? []}
        difficulty={difficulty}
        battleMode={battleMode}
        showTeamStatus={phase !== 'formation' && phase !== 'history'}
        isLocked={phase === 'battle-strategy' || phase === 'battle-running'}
        onDifficultyChange={setDifficulty}
        onBattleModeChange={setBattleMode}
        onOpenRulebook={() => setShowRulebook(true)}
      />

      {showRulebook && <RulebookModal onClose={() => setShowRulebook(false)} />}

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 flex flex-col justify-center">
        {phase === 'formation' && (
          <FormationScreen
            onSelectFormation={startNewRun}
            savedGame={savedGame}
            onResume={resumeGame}
            onDiscard={forgetSavedGame}
            onOpenHistory={openHistory}
          />
        )}

        {phase === 'history' && <HistoryScreen onBack={() => setPhase(historyOrigin)} />}

        {phase === 'draft' && draft && (
          <DraftScreen
            catalog={trainers}
            roulette={roulette}
            drawKey={`${draft.seed}:${draft.draws}`}
            onRouletteDone={() => setRoulette(null)}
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
            onTrainerReroll={() => updateDraft(rerollTrainer(draft, trainers), 'treinador')}
            onMomentReroll={() => updateDraft(rerollMoment(draft, trainers), 'momento')}
            onForceDraw={() => updateDraft(forceDraw(draft, trainers), 'treinador')}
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
            saveStatus={saveStatus.status}
            onOpenHistory={openHistory}
            onPlayAgain={() => setPhase('formation')}
            onExportLog={() => exportBattleLog(campaign)}
          />
        )}
      </main>
    </div>
  )
}

export default App
