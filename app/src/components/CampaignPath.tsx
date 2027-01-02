import { Check, Trophy, X } from 'lucide-react'
import type { CampaignRound } from '../engine/campaign'

const STEP_LABELS = ['Grupo 1', 'Grupo 2', 'Grupo 3', 'Oitavas', 'Quartas', 'Semi', 'Final']

interface CampaignPathProps {
  rounds: readonly CampaignRound[]
  /** Partida em exibição. Só as anteriores mostram resultado, para não adiantar quem venceu. */
  current: number
  /** Na tela final, todas as partidas jogadas já podem aparecer. */
  revealAll?: boolean
}

/** Trilha das 7 partidas até a taça. */
export function CampaignPath({ rounds, current, revealAll = false }: CampaignPathProps) {
  return (
    <ol className="flex items-start justify-between gap-1" aria-label="Caminho até o título">
      {rounds.map((round, index) => {
        const result = revealAll || index < current ? round.result : null
        const isCurrent = !revealAll && index === current
        const isFinal = index === rounds.length - 1
        const status = result ? (result.won ? 'vitória' : 'derrota') : isCurrent ? 'agora' : 'a jogar'
        return (
          <li key={round.name} className="flex-1 min-w-0 flex flex-col items-center gap-1" aria-current={isCurrent ? 'step' : undefined}>
            <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center ${
              result
                ? result.won ? 'bg-[#1E7A44] border-[#1E7A44] text-white' : 'bg-[#C2371F] border-[#C2371F] text-white'
                : isCurrent ? 'bg-[#FFC72E] border-[#1A1A1A] text-[#1A1A1A]' : 'bg-white border-[#B8B090] text-[#6B664F]'
            }`}>
              {result
                ? result.won ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />
                : isFinal ? <Trophy className="w-3.5 h-3.5" /> : <span className="text-xs font-black">{index + 1}</span>}
            </span>
            <span className={`text-[10px] leading-tight text-center ${isCurrent ? 'font-black text-[#111111]' : 'font-semibold text-[#6B664F]'}`}>
              {STEP_LABELS[index]}
              <span className="sr-only">: {status}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
