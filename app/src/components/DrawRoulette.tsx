import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { FastForward } from 'lucide-react'
import { buildReel, ROULETTE_MS, type RouletteKind } from '../screens/roulette'
import type { TrainerMoment } from '../types/game'

interface DrawRouletteProps {
  catalog: readonly TrainerMoment[]
  current: TrainerMoment
  kind: RouletteKind
  seed: string
  onDone: () => void
}

/** Roleta que para no treinador já sorteado. Montar de novo (com outra `key`) gira outra vez. */
export function DrawRoulette({ catalog, current, kind, seed, onDone }: DrawRouletteProps) {
  const [reel] = useState(() => buildReel(catalog, current, kind, seed))
  const boxRef = useRef<HTMLDivElement>(null)
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    // No celular o estádio fica abaixo: traz a roleta de volta para a tela.
    boxRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    const timer = setTimeout(() => onDoneRef.current(), ROULETTE_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div ref={boxRef} className="scroll-mt-4 bg-[#FFFFFF] border border-[#D5CFB1] rounded-xl p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <span role="status" className="text-[10px] font-black uppercase text-[#736E58] tracking-widest">
          {kind === 'momento' ? 'Sorteando o momento…' : 'Sorteando o treinador…'}
        </span>
        <button
          onClick={onDone}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F7F4E9] hover:bg-[#EFEAD8] border border-[#D5CFB1] text-[10px] font-black uppercase text-[#4A4533] cursor-pointer"
        >
          <FastForward className="w-3 h-3" />
          Pular
        </button>
      </div>

      <div className="relative h-48 overflow-hidden rounded-lg border-2 border-[#1A1A1A] bg-[#FAF8F2]" aria-hidden>
        <div className="absolute inset-x-0 top-16 h-16 bg-[#FDF3E7] border-y-2 border-[#E24E34]" />
        {/* Cada nome tem 4rem; a janela mostra 3 e o sorteado para no meio. */}
        <div
          className="roulette-reel relative pt-16"
          style={{ '--reel-end': `${-(reel.length - 1) * 4}rem`, animationDuration: `${ROULETTE_MS - 300}ms` } as CSSProperties}
        >
          {reel.map((moment, index) => (
            <div key={index} className="h-16 px-3 flex flex-col items-center justify-center text-center">
              <span className="text-lg font-black text-[#111111] leading-tight truncate max-w-full">{moment.trainerName}</span>
              <span className="text-xs font-bold text-[#E24E34] truncate max-w-full">{moment.momentName}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
