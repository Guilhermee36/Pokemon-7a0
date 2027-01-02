import { useState } from 'react'
import { CalendarDays, History, Medal, Play } from 'lucide-react'
import { Choice } from '../components/Choice'
import { CupPicker } from '../components/CupPicker'
import { FormationCard } from '../components/FormationCard'
import { RoleIcon } from '../components/RoleIcon'
import type { Cup } from '../data/cups'
import type { DailyChallenge, DailyResult } from '../engine/daily'
import type { Feat } from '../engine/career'
import { FORMATIONS, type BattleMode, type Difficulty, type Formation, type SlotRole } from '../types/game'
import { formationName } from './labels'

const ROLES: SlotRole[] = ['Ofensivo', 'Defensivo', 'Veloz', 'Suporte']

const DIFFICULTIES = [
  { value: 'facil', name: 'Fácil', hint: 'Rival escala ao acaso', level: 1 },
  { value: 'medio', name: 'Médio', hint: 'Rival escolhe bem', level: 2 },
  { value: 'dificil', name: 'Difícil', hint: 'Rival estuda você', level: 3 },
] as const

const MODES = [
  { value: 'x1', name: '1v1', hint: 'Cada um luta uma vez' },
  { value: 'continuo', name: 'Contínuo', hint: 'Quem vence continua' },
] as const

interface FormationScreenProps {
  onStart: (formation: Formation) => void
  difficulty: Difficulty
  onDifficultyChange: (difficulty: Difficulty) => void
  battleMode: BattleMode
  onBattleModeChange: (battleMode: BattleMode) => void
  /** Draft ou campanha que ainda pode continuar. */
  savedGame: { title: string; description: string; resumeLabel: string } | null
  /** O jogo que pode continuar é o desafio de hoje. */
  isDailySaved: boolean
  onResume: () => void
  onDiscard: () => void
  onOpenHistory: () => void
  daily: DailyChallenge
  /** Resultado de hoje, se já jogou. */
  dailyResult: DailyResult | null
  dailyDays: number
  onStartDaily: () => void
  /** Conquistas ainda abertas, como sugestão para esta campanha. */
  goals: readonly Feat[]
  onOpenCareer: () => void
  cup: Cup | undefined
  onCupChange: (cup: Cup | undefined) => void
}

export function FormationScreen({
  onStart,
  difficulty,
  onDifficultyChange,
  battleMode,
  onBattleModeChange,
  savedGame,
  isDailySaved,
  onResume,
  onDiscard,
  onOpenHistory,
  daily,
  dailyResult,
  dailyDays,
  onStartDaily,
  goals,
  onOpenCareer,
  cup,
  onCupChange,
}: FormationScreenProps) {
  const [formation, setFormation] = useState(FORMATIONS[0])
  const linkClass = 'min-h-11 inline-flex items-center gap-2 py-2 px-4 rounded-lg bg-white hover:bg-[#FAF8F2] border-2 border-[#1A1A1A] text-sm font-black cursor-pointer'

  return (
    <div className="max-w-3xl mx-auto w-full space-y-5">
      <h2 className="text-3xl font-black text-[#1A1A1A] tracking-tight text-center">Monte 6 Pokémon. Vença 7 partidas.</h2>

      {savedGame && (
        <section className="bg-white border-2 border-[#C2371F] rounded-xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-[#111111]">{savedGame.title}</h3>
            <p className="text-sm text-[#645F4B] font-medium">{savedGame.description}</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={onDiscard}
              className="min-h-11 py-2 px-3 rounded-lg bg-[#F7F4E9] hover:bg-[#EFEAD8] border border-[#D5CFB1] text-sm font-black text-[#4A4533] cursor-pointer"
            >
              Descartar
            </button>
            <button
              onClick={onResume}
              className="flex-1 min-h-11 py-2 px-5 rounded-lg bg-[#C2371F] hover:bg-[#A32C17] text-white text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              {savedGame.resumeLabel}
            </button>
          </div>
        </section>
      )}

      <section className="bg-[#F7F4E9] border border-[#D5CFB1] rounded-2xl p-4 space-y-4 shadow-xs">
        <fieldset className="min-w-0">
          <legend className="text-sm font-black text-[#111111] mb-1.5">Formação</legend>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 max-sm:[&>*:last-child]:col-span-2">
            {FORMATIONS.map(item => (
              <FormationCard key={item.id} formation={item} isSelected={item.id === formation.id} onSelect={setFormation} />
            ))}
          </div>
          <ul className="mt-2.5 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-sm font-bold text-[#4A4533]" aria-label="Funções">
            {ROLES.map(role => <li key={role} className="flex items-center gap-1.5"><RoleIcon role={role} className="w-5 h-5" />{role}</li>)}
          </ul>
        </fieldset>
        <div className="grid sm:grid-cols-2 gap-4">
          <Choice label="Dificuldade" value={difficulty} options={DIFFICULTIES} onChange={onDifficultyChange} />
          <Choice label="Luta" value={battleMode} options={MODES} onChange={onBattleModeChange} />
        </div>
        <CupPicker cup={cup} onChange={onCupChange} />
        <button
          onClick={() => onStart(formation)}
          className={`w-full min-h-14 rounded-xl text-lg font-black flex items-center justify-center gap-2 cursor-pointer ${
            savedGame ? 'bg-white hover:bg-[#FAF8F2] border-2 border-[#1A1A1A] text-[#1A1A1A]' : 'bg-[#C2371F] hover:bg-[#A32C17] text-white shadow-md'
          }`}
        >
          {savedGame ? 'Começar outro no lugar' : <><Play className="w-5 h-5" /> Montar meu time</>}
        </button>
      </section>

      <section className="bg-[#1A1A1A] text-white rounded-xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-black flex items-center gap-1.5">
            <CalendarDays className="w-4 h-4 text-[#FFC72E]" />
            Desafio do Dia #{daily.number}
          </h3>
          <p className="text-sm font-medium text-white/85">
            {dailyResult
              ? `Hoje: ${dailyResult.champion ? 'campeão' : `${dailyResult.wins} de 7 vitórias`}. Só a primeira tentativa conta.`
              : `${formationName(daily.formation)}, ${daily.mode === 'x1' ? '1v1' : 'Contínuo'}, Médio. Os mesmos sorteios e rivais para todos, só hoje.`}
            {dailyDays > 0 && ` Você já jogou ${dailyDays} ${dailyDays === 1 ? 'desafio' : 'desafios'}.`}
          </p>
        </div>
        <button
          onClick={onStartDaily}
          className="shrink-0 min-h-11 py-2 px-4 rounded-lg border-2 border-[#FFC72E] text-[#FFC72E] hover:bg-white/10 text-sm font-black cursor-pointer"
        >
          {isDailySaved && !dailyResult ? 'Continuar o desafio'
            : `${dailyResult ? 'Treinar de novo' : 'Jogar o desafio'}${savedGame ? ' no lugar' : ''}`}
        </button>
      </section>

      {goals.length > 0 && (
        <ul className="grid sm:grid-cols-2 gap-2 text-sm text-[#4A4533]" aria-label="Próximas conquistas">
          {goals.map(goal => (
            <li key={goal.id} className="flex gap-2"><Medal className="w-4 h-4 mt-0.5 shrink-0 text-[#6B664F]" aria-hidden /><span><strong>{goal.name}.</strong> {goal.description}</span></li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={onOpenCareer} className={linkClass}><Medal className="w-4 h-4 text-[#C2371F]" />Carreira</button>
        <button onClick={onOpenHistory} className={linkClass}><History className="w-4 h-4 text-[#C2371F]" />Histórico</button>
      </div>
    </div>
  )
}
