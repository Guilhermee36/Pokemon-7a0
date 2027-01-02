import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import confetti from 'canvas-confetti'
import { GameHeader } from './components/GameHeader'
import { PassiveTooltip } from './components/PassiveTooltip'
import { RulebookModal } from './components/RulebookModal'
import { findCup } from './data/cups'
import { toRunInsert } from './data/runHistory'
import { saveRun } from './data/runRepository'
import { loadPlayableTrainers } from './data/trainerRepository'
import { createCampaign, playRound, skipCampaign, type Campaign } from './engine/campaign'
import { chooseHappening } from './engine/happenings'
import { addCampaign, getNextGoals, restoreCareer, trainerKey, type CareerUpdate } from './engine/career'
import { addDailyResult, countDailyDays, getDailyChallenge, getDailyKey, getDayKey, restoreDailyLog } from './engine/daily'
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
import { createSeededRng } from './engine/rng'
import { swapPokemon } from './engine/troca'
import { exportBattleLog } from './screens/battleLog'
import { readStored, writeStored } from './screens/browserStorage'
import { BattleRunningScreen } from './screens/BattleRunningScreen'
import { BattleStrategyScreen } from './screens/BattleStrategyScreen'
import { CareerScreen } from './screens/CareerScreen'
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

const CAREER_KEY = '7a0:carreira:v1'
const DAILY_KEY = '7a0:diario:v1'
/** Cópia do draft do desafio, que sobrevive a um jogo comum no meio do caminho. */
const DAILY_DRAFT_KEY = '7a0:diario-draft:v1'
const CUP_KEY = '7a0:copa:v1'
/** Logo depois de trocar de tela, um clique é a sobra do clique duplo na tela anterior. */
const SCREEN_SWITCH_MS = 350

const getToday = () => getDailyChallenge(getDayKey(new Date()))

/** As telas só guardam o estado e mostram o resultado: as regras ficam em `engine/`. */
export function App() {
  const [trainers, setTrainers] = useState<TrainerMoment[]>([])
  const [isCatalogLoading, setIsCatalogLoading] = useState(true)
  const [catalogError, setCatalogError] = useState<string | null>(null)
  const [phase, setPhase] = useState<GamePhase>('formation')
  const [chosenMode, setBattleMode] = useState<BattleMode>('x1')
  const [chosenDifficulty, setDifficulty] = useState<Difficulty>('medio')

  /** Guardada à parte: vale também para o draft retomado depois de recarregar a página. */
  const [cupId, setCupId] = useState(() => {
    const stored = readStored(CUP_KEY)
    return typeof stored === 'string' ? stored : null
  })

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
  // Progresso entre campanhas, só neste navegador.
  const [career, setCareer] = useState(() => restoreCareer(readStored(CAREER_KEY)))
  const [careerNews, setCareerNews] = useState<CareerUpdate | null>(null)
  const [dailyLog, setDailyLog] = useState(() => restoreDailyLog(readStored(DAILY_KEY)))
  const [today, setToday] = useState(getToday)
  const [isDailyRepeat, setIsDailyRepeat] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  /** Tela para onde o histórico e a carreira voltam. */
  const [historyOrigin, setHistoryOrigin] = useState<GamePhase>('formation')

  const isMenu = phase === 'formation' || phase === 'history' || phase === 'career'

  // No Desafio do Dia as regras vêm da data, sem mexer no que a pessoa escolheu para os outros jogos.
  const dailyKey = getDailyKey(draft?.seed ?? campaign?.seed)
  const dailyRules = dailyKey && !isMenu ? getDailyChallenge(dailyKey) : null
  const difficulty = dailyRules?.difficulty ?? chosenDifficulty
  const battleMode = dailyRules?.mode ?? chosenMode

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
      const saved = toSavedDraft({ draft, difficulty, battleMode, cupId })
      writeStored(SAVED_DRAFT_KEY, saved)
      if (getDailyKey(draft.seed)) writeStored(DAILY_DRAFT_KEY, saved)
    }
  }, [phase, draft, difficulty, battleMode, cupId])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 5000)
    return () => clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    if (campaign && (phase === 'battle-strategy' || phase === 'battle-running')) {
      const progress: SavedCampaign = { campaign, phase, shownRound, currentDuelStep }
      writeStored(SAVED_CAMPAIGN_KEY, progress)
    }
  }, [phase, campaign, shownRound, currentDuelStep])

  // Cada tela nova abre do topo: a anterior pode ter ficado rolada até o botão.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [phase, campaign?.currentRound])

  // Só trocas de tela contam: ao abrir a página, o primeiro clique vale na hora.
  const lastScreen = useRef({ phase, openedAt: -Infinity })
  useEffect(() => {
    if (lastScreen.current.phase !== phase) lastScreen.current = { phase, openedAt: performance.now() }
  }, [phase])

  /** Sem isto, o segundo clique em "Continuar" poderia decidir um acontecimento, que não volta atrás. */
  const ignoreLeftoverClick = (event: MouseEvent) => {
    if (performance.now() - lastScreen.current.openedAt > SCREEN_SWITCH_MS) return
    event.preventDefault()
    event.stopPropagation()
  }

  const forgetSavedGame = () => {
    writeStored(SAVED_DRAFT_KEY, null)
    setStoredDraft(null)
    writeStored(SAVED_CAMPAIGN_KEY, null)
    setSavedCampaign(null)
  }

  const changeCup = (id: string | null) => {
    setCupId(id)
    writeStored(CUP_KEY, id)
  }

  /** Volta ao menu sem encerrar nada: o jogo em andamento aparece lá para continuar. */
  const goToMenu = () => {
    if (phase === 'draft' && draft) {
      setStoredDraft(toSavedDraft({ draft, difficulty, battleMode, cupId }))
    } else if (campaign && (phase === 'battle-strategy' || phase === 'battle-running')) {
      setSavedCampaign({ campaign, phase, shownRound, currentDuelStep })
    }
    setShowRulebook(false)
    setHoveredPassive(null)
    setNotice(null)
    confetti.reset()
    setToday(getToday())
    setPhase('formation')
    window.scrollTo(0, 0)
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
    setNotice(null)
  }

  /** Vale também para o desafio abandonado no meio, senão bastaria recomeçar já sabendo os sorteios. */
  const recordDaily = (played: Campaign) => {
    const log = restoreDailyLog(readStored(DAILY_KEY))
    const nextLog = addDailyResult(log, played)
    writeStored(DAILY_KEY, nextLog)
    setDailyLog(nextLog)
    setIsDailyRepeat(nextLog === log)
  }

  const abandonSavedGame = () => {
    if (savedCampaign) recordDaily(savedCampaign.campaign)
    forgetSavedGame()
  }

  const startNewRun = (formation: Formation, seed = `${Date.now()}-${Math.random()}`) => {
    abandonSavedGame()
    updateDraft(startDraft(trainers, formation, seed), 'treinador')
    setCampaign(null)
    setPhase('draft')
  }

  /** Consulta a data no clique: a página pode ter ficado aberta desde ontem. */
  const startDaily = () => {
    const challenge = getToday()
    setToday(challenge)
    if (!Object.hasOwn(dailyLog, challenge.key)) {
      // Desafio já começado continua de onde parou: recomeçar seria jogar já sabendo os sorteios.
      if (savedCampaign?.campaign.seed === challenge.seed) return resumeGame()
      const started = restoreDraft(readStored(DAILY_DRAFT_KEY), trainers)
      if (started?.draft.seed === challenge.seed) {
        abandonSavedGame()
        updateDraft(started.draft, null)
        setCampaign(null)
        setPhase('draft')
        return
      }
    }
    startNewRun(challenge.formation, challenge.seed)
  }

  const resumeGame = () => {
    if (savedCampaign) {
      const { campaign: saved } = savedCampaign
      if (!getDailyKey(saved.seed)) {
        setDifficulty(saved.difficulty)
        setBattleMode(saved.mode)
      }
      setDraft(null)
      setCampaign(saved)
      setShownRound(savedCampaign.shownRound)
      setCurrentDuelStep(savedCampaign.currentDuelStep)
      // Quem só passou pelo menu reencontra a escalação que estava montando.
      if (saved !== campaign) setPlayerLineup([])
      setPhase(savedCampaign.phase)
      return
    }
    if (!savedDraft) return
    if (!getDailyKey(savedDraft.draft.seed)) {
      setDifficulty(savedDraft.difficulty)
      setBattleMode(savedDraft.battleMode)
      if (savedDraft.cupId !== undefined) changeCup(savedDraft.cupId)
    }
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
          setNotice('As funções não permitem essa mudança de lugar.')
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
      setNotice(pick.reason === 'repetido'
        ? 'Este exemplar já está no seu time. Escolha outra vaga do elenco.'
        : `Este Pokémon (${selectedPokemonToPlace.species}) não é compatível com o slot ${draft.formation.slots[slotIndex]}!`)
      return
    }

    const isComplete = isDraftComplete(pick.state)
    updateDraft(pick.state, isComplete ? null : 'treinador')
    if (isComplete) startCampaign(pick.state)
  }

  const startCampaign = ({ team, formation, seed }: DraftState) => {
    const isDaily = getDailyKey(seed) !== null
    setCampaign(createCampaign({
      team: team.filter((pokemon): pokemon is Pokemon => pokemon !== null),
      formation,
      trainers,
      difficulty,
      mode: battleMode,
      seed: isDaily ? seed : undefined,
      cup: isDaily ? undefined : findCup(cupId),
      withHappenings: true,
    }, isDaily ? createSeededRng(`${seed}:campanha`) : Math.random))
    setDraft(null)
    if (isDaily) writeStored(DAILY_DRAFT_KEY, null)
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

  const decideHappening = (choice: 0 | 1) => {
    if (campaign) setCampaign(chooseHappening(campaign, choice, trainers, Math.random))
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

  const openFromHere = (screen: 'history' | 'career') => {
    setHistoryOrigin(phase)
    setPhase(screen)
  }

  const swapInCampaign = (rosterSlotId: string, slotIndex: number) => {
    if (!campaign) return
    const swap = swapPokemon(campaign, rosterSlotId, slotIndex)
    if (swap.ok) setCampaign(swap.campaign)
    else setNotice('Esta troca não está mais disponível.')
  }

  /** Lê de novo do navegador, para não apagar o que outra aba guardou. */
  const recordProgress = (finished: Campaign) => {
    const update = addCampaign(restoreCareer(readStored(CAREER_KEY)), finished)
    writeStored(CAREER_KEY, update.career)
    setCareer(update.career)
    setCareerNews(update)

    recordDaily(finished)
  }

  const showResults = (finished: Campaign) => {
    void storeRun(finished)
    recordProgress(finished)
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

  const savedSeed = savedCampaign?.campaign.seed ?? savedDraft?.draft.seed
  const savedGame = savedCampaign
    ? {
        title: 'Você tem uma campanha em andamento',
        description: `${savedCampaign.campaign.rounds[
          savedCampaign.phase === 'battle-running' ? savedCampaign.shownRound : savedCampaign.campaign.currentRound
        ].name}, com o time já montado.${
          getDailyKey(savedCampaign.campaign.seed) ? ' É o Desafio do Dia: descartar vale como resultado.' : ''}`,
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
    <div className="min-h-screen bg-[#EDE8D0] text-[#1A1A1A] flex flex-col font-sans select-none relative" onClickCapture={ignoreLeftoverClick}>
      {hoveredPassive && <PassiveTooltip passive={hoveredPassive} />}

      <GameHeader
        team={draft?.team ?? campaign?.team ?? []}
        difficulty={difficulty}
        battleMode={battleMode}
        showTeamStatus={!isMenu}
        isHome={phase === 'formation'}
        onGoToMenu={goToMenu}
        onOpenRulebook={() => setShowRulebook(true)}
      />

      {showRulebook && <RulebookModal onClose={() => setShowRulebook(false)} />}

      {notice && (
        <p role="alert" className="fixed z-40 bottom-4 inset-x-4 mx-auto max-w-md bg-[#1A1A1A] text-white text-sm font-bold text-center rounded-xl px-4 py-3 shadow-lg">
          {notice}
        </p>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 flex flex-col justify-center">
        {phase === 'formation' && (
          <FormationScreen
            onStart={formation => startNewRun(formation)}
            difficulty={chosenDifficulty}
            onDifficultyChange={setDifficulty}
            battleMode={chosenMode}
            onBattleModeChange={setBattleMode}
            savedGame={savedGame}
            isDailySaved={savedSeed === today.seed}
            onResume={resumeGame}
            onDiscard={abandonSavedGame}
            onOpenHistory={() => openFromHere('history')}
            daily={today}
            dailyResult={dailyLog[today.key] ?? null}
            dailyDays={countDailyDays(dailyLog)}
            onStartDaily={startDaily}
            goals={getNextGoals(career, chosenMode, chosenDifficulty)}
            onOpenCareer={() => openFromHere('career')}
            cup={findCup(cupId)}
            onCupChange={cup => changeCup(cup?.id ?? null)}
          />
        )}

        {phase === 'history' && <HistoryScreen onBack={() => setPhase(historyOrigin)} />}

        {phase === 'career' && (
          <CareerScreen career={career} trainers={trainers} onBack={() => setPhase(historyOrigin)} />
        )}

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
            isRematch={career.rivals.includes(trainerKey(campaign.rounds[campaign.currentRound].opponent.trainerName))}
            onSwap={swapInCampaign}
            onTogglePokemon={togglePlayerSelection}
            onStartMatch={startMatch}
            onSkipCampaign={skipToFinalResults}
            onChooseHappening={decideHappening}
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
            careerNews={careerNews}
            dailyText={dailyKey ? dailyLog[dailyKey]?.text ?? null : null}
            isDailyRepeat={isDailyRepeat}
            onOpenCareer={() => openFromHere('career')}
            onOpenHistory={() => openFromHere('history')}
            onPlayAgain={goToMenu}
            onExportLog={() => exportBattleLog(campaign)}
          />
        )}
      </main>
    </div>
  )
}

export default App
