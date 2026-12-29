import { BookOpen, ShieldAlert } from 'lucide-react'
import { calculateTypeRedundancyPenalty } from '../engine/battle'
import { formatPlayerBonus } from '../engine/config'
import type { BattleMode, Difficulty, Pokemon } from '../types/game'

interface GameHeaderProps {
  team: readonly (Pokemon | null)[]
  difficulty: Difficulty
  battleMode: BattleMode
  /** Modo de batalha e médias do time só aparecem depois da escolha da formação. */
  showTeamStatus: boolean
  /** Dificuldade e modo não mudam com a campanha em andamento. */
  isLocked: boolean
  onDifficultyChange: (difficulty: Difficulty) => void
  onBattleModeChange: (battleMode: BattleMode) => void
  onOpenRulebook: () => void
}

export function GameHeader({
  team,
  difficulty,
  battleMode,
  showTeamStatus,
  isLocked,
  onDifficultyChange,
  onBattleModeChange,
  onOpenRulebook,
}: GameHeaderProps) {
  const filledTeam = team.filter((p): p is Pokemon => p !== null)
  const avgRating = filledTeam.length ? Math.round(filledTeam.reduce((acc, p) => acc + p.rating, 0) / filledTeam.length) : 0
  const avgOffense = filledTeam.length ? Math.round(filledTeam.reduce((acc, p) => acc + p.offense, 0) / filledTeam.length) : 0
  const avgDefense = filledTeam.length ? Math.round(filledTeam.reduce((acc, p) => acc + p.defense, 0) / filledTeam.length) : 0
  const avgSpeed = filledTeam.length ? Math.round(filledTeam.reduce((acc, p) => acc + p.speed, 0) / filledTeam.length) : 0
  const redundancyPenalty = calculateTypeRedundancyPenalty([...team])

  const lockProps = isLocked
    ? { disabled: true, title: 'Definido no início da campanha' }
    : {}

  return (
    <header className="border-b border-[#D8D2B4] bg-[#F7F4E9] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 shadow-xs">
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

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="flex items-center bg-[#E5E0C8] p-0.5 rounded-lg border border-[#D5CFB1] text-[10px] font-black uppercase">
          <button
            {...lockProps}
            onClick={() => onDifficultyChange('facil')}
            className={`px-2 py-0.5 rounded transition-all disabled:cursor-not-allowed ${difficulty === 'facil' ? 'bg-[#27AE60] text-white shadow-xs' : 'text-[#736E58] hover:text-black'}`}
          >
            Fácil ({formatPlayerBonus('facil')})
          </button>
          <button
            {...lockProps}
            onClick={() => onDifficultyChange('medio')}
            className={`px-2 py-0.5 rounded transition-all disabled:cursor-not-allowed ${difficulty === 'medio' ? 'bg-[#111111] text-white shadow-xs' : 'text-[#736E58] hover:text-black'}`}
          >
            Médio ({formatPlayerBonus('medio')})
          </button>
          <button
            {...lockProps}
            onClick={() => onDifficultyChange('dificil')}
            className={`px-2 py-0.5 rounded transition-all disabled:cursor-not-allowed ${difficulty === 'dificil' ? 'bg-[#E24E34] text-white shadow-xs' : 'text-[#736E58] hover:text-black'}`}
          >
            Difícil ({formatPlayerBonus('dificil')})
          </button>
        </div>

        <button
          onClick={onOpenRulebook}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFFFFF] border-2 border-[#1A1A1A] hover:bg-[#FAF8F2] rounded-lg text-xs font-black uppercase transition-all shadow-xs cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#E24E34]" />
          Guia de Regras
        </button>

        {showTeamStatus && (
          <div className="flex items-center bg-[#E5E0C8] p-0.5 rounded-lg border border-[#D5CFB1]">
            <button
              {...lockProps}
              onClick={() => onBattleModeChange('x1')}
              className={`px-2 py-0.5 rounded text-[10px] font-black uppercase transition-all disabled:cursor-not-allowed ${
                battleMode === 'x1' ? 'bg-[#111111] text-white shadow-xs' : 'text-[#736E58] hover:text-black'
              }`}
            >
              1v1
            </button>
            <button
              {...lockProps}
              onClick={() => onBattleModeChange('continuo')}
              className={`px-2 py-0.5 rounded text-[10px] font-black uppercase transition-all disabled:cursor-not-allowed ${
                battleMode === 'continuo' ? 'bg-[#E24E34] text-white shadow-xs' : 'text-[#736E58] hover:text-black'
              }`}
            >
              Contínuo
            </button>
          </div>
        )}

        {showTeamStatus && (
          <div className="hidden md:flex items-center gap-3 text-xs font-bold text-[#4A4533]">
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
  )
}
