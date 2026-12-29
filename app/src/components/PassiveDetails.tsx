import { useEffect, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'
import type { HoveredPassive } from '../screens/gameTypes'
import { describePassiveEffect } from '../screens/labels'
import type { SupportPassive } from '../types/game'

interface PassiveDetailsProps {
  passive: SupportPassive
  onHoverPassive: (passive: HoveredPassive | null) => void
}

/** Habilidade de suporte: o mouse mostra o balão; toque, clique ou teclado abrem a explicação ali mesmo. */
export function PassiveDetails({ passive, onHoverPassive }: PassiveDetailsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const textRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // A lista rola por dentro no computador: a explicação não pode abrir escondida.
    if (isOpen) textRef.current?.scrollIntoView({ block: 'nearest' })
  }, [isOpen])

  return (
    <div className="px-2.5 pb-2.5">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => {
          onHoverPassive(null)
          setIsOpen(!isOpen)
        }}
        onPointerEnter={event => {
          if (event.pointerType !== 'mouse' || isOpen) return
          const { right, top } = event.currentTarget.getBoundingClientRect()
          onHoverPassive({ name: passive.name, desc: passive.description, value: passive.value, x: right, y: top })
        }}
        onPointerLeave={() => onHoverPassive(null)}
        className="cursor-help min-h-7 text-left text-[10px] font-black text-purple-700 bg-purple-100 px-2 py-1 rounded flex items-center gap-1"
      >
        <Sparkles className="w-3 h-3 shrink-0" />
        {passive.name}
        <span className="font-semibold underline">{isOpen ? 'fechar' : 'o que faz?'}</span>
      </button>
      {isOpen && (
        <div ref={textRef} className="scroll-mb-3 mt-1.5 text-[11px] leading-relaxed text-[#2A2A2A]">
          <p>{passive.description}</p>
          <p className="font-bold">{describePassiveEffect(passive.value)}</p>
        </div>
      )}
    </div>
  )
}
