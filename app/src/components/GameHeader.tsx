import { BookOpen, ShieldAlert } from 'lucide-react'
import { calculateTypeRedundancyPenalty } from '../engine/battle'
import type { BattleMode, Difficulty, Pokemon } from '../types/game'

const DIFFICULTY_NAMES: Record<Difficulty, string> = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' }

interface GameHeaderProps {
  team: readonly (Pokemon | null)[]
  difficulty: Difficulty
  battleMode: BattleMode
  /** Fora dos menus: dificuldade, modo e médias do time. As escolhas ficam na tela inicial. */
  showTeamStatus: boolean
  /** Já está na tela inicial. */
  isHome: boolean
  onGoToMenu: () => void
  onOpenRulebook: () => void
}

export function GameHeader({
  team,
  difficulty,
  battleMode,
  showTeamStatus,
  isHome,
  onGoToMenu,
  onOpenRulebook,
}: GameHeaderProps) {
  const filledTeam = team.filter((p): p is Pokemon => p !== null)
  const avgRating = filledTeam.length ? Math.round(filledTeam.reduce((acc, p) => acc + p.rating, 0) / filledTeam.length) : 0
  const avgOffense = filledTeam.length ? Math.round(filledTeam.reduce((acc, p) => acc + p.offense, 0) / filledTeam.length) : 0
  const avgDefense = filledTeam.length ? Math.round(filledTeam.reduce((acc, p) => acc + p.defense, 0) / filledTeam.length) : 0
  const avgSpeed = filledTeam.length ? Math.round(filledTeam.reduce((acc, p) => acc + p.speed, 0) / filledTeam.length) : 0
  const redundancyPenalty = calculateTypeRedundancyPenalty([...team])

  return (
    <header className="border-b border-[#D8D2B4] bg-[#F7F4E9] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 shadow-xs">
      <h1>
        <button
          type="button"
          onClick={onGoToMenu}
          aria-label="7a0 Pokémon: voltar ao menu"
          title="Voltar ao menu"
          className="group min-h-11 flex items-center gap-3 text-left cursor-pointer"
        >
          <span className="w-8 h-8 rounded-lg bg-[#C2371F] group-hover:bg-[#A32C17] text-white flex items-center justify-center font-black text-lg shadow-xs">
            7
          </span>
          <span>
            <span className="block text-xl font-black tracking-tight text-[#111111]">
              7a0 <span className="text-[#C2371F]">POKÉMON</span>
            </span>
            <span className="hidden sm:block text-xs font-semibold text-[#645F4B] group-hover:underline">
              {isHome ? 'Monte o time, vença a liga' : 'Voltar ao menu'}
            </span>
          </span>
        </button>
      </h1>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <button
          onClick={onOpenRulebook}
          className="flex items-center gap-1.5 px-3 min-h-11 bg-[#FFFFFF] border-2 border-[#1A1A1A] hover:bg-[#FAF8F2] rounded-lg text-sm font-black transition-all shadow-xs cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#C2371F]" />
          Regras
        </button>

        {showTeamStatus && (
          <span className="max-sm:hidden text-sm font-black text-[#4A4533]">
            {DIFFICULTY_NAMES[difficulty]}, {battleMode === 'x1' ? '1v1' : 'Contínuo'}
          </span>
        )}

        {showTeamStatus && (
          <div className="hidden md:flex items-center gap-3 text-xs font-bold text-[#4A4533]">
            <div className="flex items-center gap-1.5 bg-[#EDE8D0] px-3 py-1 rounded border border-[#D5CFB1]">
              <span className="text-[10px] text-[#645F4B] uppercase">Rating:</span>
              <span className="text-sm font-black text-[#111111]">{avgRating || '--'}</span>
            </div>
            <div className="flex items-center gap-2 bg-[#EDE8D0] px-2.5 py-1 rounded border border-[#D5CFB1]">
              <span className="text-[#C0392B]">ATQ: {avgOffense || '--'}</span>
              <span className="text-[#1D62C4]">DEF: {avgDefense || '--'}</span>
              <span className="text-[#1E7A44]">VEL: {avgSpeed || '--'}</span>
            </div>

            {redundancyPenalty > 0 && (
              <div className="flex items-center gap-1 bg-red-100 border border-red-300 text-red-800 px-2 py-0.5 rounded text-[10px] font-bold">
                <ShieldAlert className="w-3 h-3" />
                Tipos repetidos
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
