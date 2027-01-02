import { useState } from 'react'
import { Swords } from 'lucide-react'
import type { Pokemon } from '../types/game'
import { PokemonSprite } from './PokemonSprite'

interface LineupBarProps {
  team: readonly Pokemon[]
  /** Na ordem em que lutam. */
  lineup: readonly number[]
  slotsCount: number
  /** Um acontecimento espera a escolha. */
  isBlocked: boolean
  onStart: () => void
  onSkip: () => void
}

/** Fica sempre à vista: quem vai lutar, quantos faltam e o único botão que segue o jogo. */
export function LineupBar({ team, lineup, slotsCount, isBlocked, onStart, onSkip }: LineupBarProps) {
  const [asksSkip, setAsksSkip] = useState(false)
  const missing = slotsCount - lineup.length

  return (
    <>
      <div className="sticky bottom-0 z-20 -mx-4 px-4 py-3 bg-[#EDE8D0] border-t-2 border-[#1A1A1A] flex items-center justify-between gap-3">
        <ol className="flex gap-1 sm:gap-1.5" aria-label="Quem vai lutar">
          {Array.from({ length: slotsCount }, (_, index) => {
            const pokemon = team[lineup[index]]
            return (
              <li
                key={index}
                className={`rounded-lg border-2 flex items-center justify-center bg-white ${slotsCount > 3 ? 'w-7 h-7 sm:w-12 sm:h-12' : 'w-12 h-12'} ${
                  pokemon ? 'border-[#C2371F]' : 'border-dashed border-[#B8B090]'
                }`}
              >
                {pokemon
                  ? <PokemonSprite src={pokemon.sprite} label={pokemon.species} className="w-full h-full object-contain" />
                  : <span className="text-base font-black text-[#6B664F]">{index + 1}</span>}
              </li>
            )
          })}
        </ol>
        <button
          onClick={onStart}
          disabled={isBlocked || missing > 0}
          className="min-h-12 py-2 px-5 sm:px-8 rounded-xl bg-[#C2371F] hover:bg-[#A32C17] disabled:bg-white disabled:text-[#4A4533] disabled:border-2 disabled:border-[#D5CFB1] text-white font-black text-base flex items-center gap-2 cursor-pointer disabled:cursor-default"
        >
          {isBlocked ? 'Decida o acontecimento' : missing > 0 ? `Escolha mais ${missing}` : <><Swords className="w-5 h-5" /> Batalhar</>}
        </button>
      </div>
      <p className="text-center text-sm text-[#4A4533]">
        {asksSkip ? (
          <>
            O jogo joga o resto sozinho e não dá para voltar.{' '}
            <button onClick={onSkip} className="min-h-11 px-2 font-black underline text-[#C2371F] cursor-pointer">Pular mesmo assim</button>
            <button onClick={() => setAsksSkip(false)} className="min-h-11 px-2 font-black underline cursor-pointer">Continuar jogando</button>
          </>
        ) : (
          <button onClick={() => setAsksSkip(true)} className="min-h-11 px-2 underline cursor-pointer">Pular a campanha</button>
        )}
      </p>
    </>
  )
}
