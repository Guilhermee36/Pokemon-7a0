import { Sparkles } from 'lucide-react'
import type { HoveredPassive } from '../screens/gameTypes'

interface PassiveTooltipProps {
  passive: HoveredPassive
}

/** Tooltip flutuante com a descrição da habilidade de suporte. */
export function PassiveTooltip({ passive }: PassiveTooltipProps) {
  return (
    <div 
      className="fixed pointer-events-none z-50 bg-[#1A1A1A] text-white p-3 rounded-xl text-xs max-w-xs shadow-2xl border border-white/20"
      style={{ top: passive.y - 10, left: passive.x + 15 }}
    >
      <div className="flex items-center gap-1.5 text-purple-300 font-black uppercase text-[11px] mb-1">
        <Sparkles className="w-3.5 h-3.5" />
        {passive.name}
      </div>
      <p className="text-slate-200 leading-relaxed text-[11px]">{passive.desc}</p>
      <p className="mt-1.5 pt-1.5 border-t border-white/20 font-bold text-[11px]">
        No jogo: +{passive.value.toLocaleString('pt-BR')} para o time todo, no slot Suporte. Com outro suporte de bônus maior, conta só uma parte.
      </p>
    </div>
  )
}
