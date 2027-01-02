import { describeOption, type Happening } from '../engine/happenings'
import { formatTypes } from '../screens/labels'
import type { TrainerMoment } from '../types/game'

interface HappeningCardProps {
  happening: Happening
  opponent: TrainerMoment
  /** Quem espera na partida seguinte: metade das opções troca pontos de agora por pontos de depois. */
  nextOpponent: TrainerMoment | undefined
  onChoose: (choice: 0 | 1) => void
}

const strength = ({ trainerName, roster }: TrainerMoment) => (
  `${trainerName}, média ${Math.round(roster.reduce((sum, pokemon) => sum + pokemon.rating, 0) / roster.length)}`
)

/** Acontecimento antes da partida: a escolha vale na hora e não volta atrás. */
export function HappeningCard({ happening, opponent, nextOpponent, onChoose }: HappeningCardProps) {
  return (
    <section
      aria-labelledby="acontecimento"
      className="bg-[#1A1A1A] text-[#FFFFFF] border-2 border-[#E24E34] rounded-xl p-4 shadow-md space-y-3"
    >
      <div>
        <span className="text-xs font-black uppercase tracking-widest text-[#FF9A85]">Acontecimento</span>
        <h3 id="acontecimento" className="text-xl font-black tracking-tight">{happening.title}</h3>
        <p className="text-sm text-[#E5E0C8]">{happening.text}</p>
        <p className="text-xs font-bold mt-1">
          Agora: {strength(opponent)}.{nextOpponent && ` Se vencer, depois: ${strength(nextOpponent)}.`}
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {happening.options.map((option, index) => (
          <button
            key={option.label}
            type="button"
            onClick={() => onChoose(index as 0 | 1)}
            className="p-3 rounded-lg bg-[#FFFFFF] hover:bg-[#FDF3E7] text-left text-[#1A1A1A] cursor-pointer"
          >
            <span className="block text-sm font-black">{option.label}</span>
            <span className="block text-xs font-medium text-[#4A4533]">{describeOption(option, types => formatTypes([...types]))}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
