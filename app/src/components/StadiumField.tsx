import { useEffect, useRef } from 'react'
import { isCompatible, movePokemon, type Team } from '../engine/draft'
import { getBestSlot } from '../screens/draftHints'
import { revealOnStackedLayout } from '../screens/motion'
import type { Formation, Pokemon } from '../types/game'
import { PokemonName } from './PokemonName'
import { PokemonSprite } from './PokemonSprite'
import { PokemonStats } from './PokemonStats'
import { RoleIcon } from './RoleIcon'
import { TypeChips } from './TypeChips'

interface StadiumFieldProps {
  formation: Formation
  team: Team
  selectedPokemonToPlace: Pokemon | null
  movingSlot: number | null
  isDrawing: boolean
  onSlotClick: (slotIndex: number) => void
}

/** Lado direito do draft: estádio com os 6 slots em grade 3x2. */
export function StadiumField({ formation, team, selectedPokemonToPlace, movingSlot, isDrawing, onSlotClick }: StadiumFieldProps) {
  const filledCount = team.filter(pokemon => pokemon !== null).length
  const movingPokemon = movingSlot === null ? null : team[movingSlot]
  const pokemonToFit = movingPokemon ?? selectedPokemonToPlace

  const fieldRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (selectedPokemonToPlace) revealOnStackedLayout(fieldRef.current)
  }, [selectedPokemonToPlace])

  return (
    <div ref={fieldRef} className="scroll-mt-3 md:col-span-7 flex flex-col space-y-3">
      <div className="bg-[#FFFFFF] border border-[#D5CFB1] rounded-xl p-3 flex items-center justify-between shadow-xs">
        <div>
          <span className="text-base font-black text-[#111111]">
            Seu time
          </span>
          <p className="text-sm text-[#645F4B]">
            {movingPokemon
              ? `Toque na vaga para onde ${movingPokemon.species} vai`
              : selectedPokemonToPlace
              ? getBestSlot(team, formation, selectedPokemonToPlace) === null
                ? `Sem vaga livre para ${selectedPokemonToPlace.species}. Toque em alguém do time e mude de lugar`
                : `Toque em uma vaga acesa para ${selectedPokemonToPlace.species}`
              : isDrawing
              ? 'Sorteando…'
              : filledCount > 0
              ? 'Escolha o próximo, ou toque em alguém para mudar de lugar'
              : 'Faltam 6. Escolha o primeiro na lista'}
          </p>
        </div>
        <span className="shrink-0 whitespace-nowrap text-base font-black bg-[#C2371F] text-white px-3 py-1 rounded-md">
          {filledCount} / 6
        </span>
      </div>

      {/* O Campo / Estádio */}
      <div className="relative rounded-2xl overflow-hidden border-4 border-[#3D5A40] shadow-lg sm:min-h-[460px] flex flex-col justify-center p-2 sm:p-4">
        <div 
          className="absolute inset-0 bg-cover bg-center brightness-90 saturate-110"
          style={{ backgroundImage: `url('/stadium.jpg')` }}
        />
        <div className="absolute inset-0 bg-black/25 backdrop-blur-[1px]" />

        {/* Grid 3x2 */}
        <div className="relative z-10 grid grid-cols-3 grid-rows-2 gap-2 sm:gap-4 h-full my-auto">
          {formation.slots.map((role, idx) => {
            const poke = team[idx]
            const isMoving = movingSlot === idx
            const canFit = movingSlot !== null
              ? !isMoving && movePokemon(team, formation, movingSlot, idx).ok
              : !poke && selectedPokemonToPlace !== null && isCompatible(selectedPokemonToPlace, role)
            const isPreferred = canFit && pokemonToFit?.primaryRole === role

            return (
              <button
                type="button"
                key={idx}
                onClick={() => onSlotClick(idx)}
                className={`min-w-0 min-h-28 rounded-xl border-2 transition-all px-0.5 py-1.5 sm:p-2 flex flex-col items-center justify-between backdrop-blur-md cursor-pointer ${
                  isMoving
                    ? 'bg-[#1A251E]/85 border-amber-300 ring-2 ring-amber-400 shadow-md'
                    : poke && canFit
                    ? 'bg-[#1A251E]/85 border-dashed border-[#F59E0B] shadow-md'
                    : poke
                    ? 'bg-[#1A251E]/85 border-[#4ADE80] shadow-md'
                    : isPreferred
                    ? 'bg-[#F59E0B]/40 border-2 border-amber-300 ring-2 ring-amber-400 animate-pulse'
                    : canFit
                    ? 'bg-[#F59E0B]/20 border-dashed border-[#F59E0B] hover:bg-[#F59E0B]/40'
                    : 'bg-black/50 border-dashed border-white/40 hover:border-white/70'
                }`}
              >
                <div className="w-full flex flex-wrap items-center justify-between gap-1 sm:px-1">
                  <span className={`text-[9px] sm:text-[10px] font-black uppercase sm:tracking-wider px-1 sm:px-1.5 py-0.5 rounded border ${
                    poke && poke.primaryRole === role
                      ? 'bg-amber-400 text-slate-950 border-amber-300 font-black'
                      : 'text-white bg-black/60 border-white/20'
                  }`}>
                    {role}{poke && poke.primaryRole === role && ' ★'}
                  </span>
                  {poke && (
                    <span className="text-xs font-black text-amber-300 bg-black/70 px-1.5 py-0.5 rounded">
                      {poke.rating}
                    </span>
                  )}
                </div>

                {poke ? (
                  <div className="w-full flex flex-col items-center text-center">
                    <PokemonSprite src={poke.sprite} className="w-12 h-12 sm:w-16 sm:h-16 object-contain filter drop-shadow-md my-0.5" />
                    <PokemonName species={poke.species} className="text-[10px] sm:text-[11px] text-white" />
                    <span className="my-1"><TypeChips types={poke.types} /></span>
                    <PokemonStats pokemon={poke} onDark />
                  </div>
                ) : (
                  <div className="my-auto flex flex-col items-center text-center">
                    <RoleIcon role={role} className={`w-12 h-12 ${pokemonToFit && !canFit ? 'opacity-40' : ''}`} />
                    <span className="min-h-5 text-xs text-white font-black mt-1">{isPreferred ? 'Ideal ★' : canFit ? 'Cabe' : ''}</span>
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
