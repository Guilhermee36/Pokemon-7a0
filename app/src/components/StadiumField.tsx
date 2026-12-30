import { useEffect, useRef } from 'react'
import { isCompatible, movePokemon, type Team } from '../engine/draft'
import { revealOnStackedLayout } from '../screens/motion'
import type { Formation, Pokemon } from '../types/game'
import { PokemonName } from './PokemonName'
import { PokemonSprite } from './PokemonSprite'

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
          <span className="text-xs font-black text-[#111111] uppercase tracking-wide">
            Estádio da Liga Pokémon <span className="hidden sm:inline">(Grid 3x2)</span>
          </span>
          <p className="text-[11px] text-[#736E58]">
            {movingPokemon
              ? `Mova ${movingPokemon.species} para um slot destacado, ou clique nele de novo para cancelar`
              : selectedPokemonToPlace
              ? `Encaixe ${selectedPokemonToPlace.species} em um slot compatível (${selectedPokemonToPlace.roles.join(', ')})`
              : isDrawing
              ? 'Sorteando quem oferece o próximo Pokémon…'
              : filledCount > 0
              ? 'Escolha um Pokémon da lista, ou clique em um do campo para mudá-lo de lugar'
              : 'Escolha um Pokémon da lista para alocar no campo'}
          </p>
        </div>
        <span className="shrink-0 whitespace-nowrap text-xs font-black bg-[#E24E34] text-white px-2.5 py-1 rounded-md">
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
                    {role} {poke && poke.primaryRole === role && '★'}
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
                    {poke.primaryRole === role && (
                      <span className="text-[8px] font-black text-amber-300 uppercase sm:tracking-widest mt-0.5">
                        Função ideal
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="my-auto flex flex-col items-center text-center">
                    <div className={`w-12 h-12 rounded-full border-2 border-dashed flex items-center justify-center text-[10px] font-bold ${
                      isPreferred ? 'border-amber-300 text-amber-300 bg-amber-400/20' : 'border-white/50 text-white/70'
                    }`}>
                      Slot {idx + 1}
                    </div>
                    <span className="text-[10px] text-white/80 font-bold mt-1">
                      {isPreferred ? 'IDEAL' : canFit ? 'COMPATÍVEL' : role}
                    </span>
                  </div>
                )}

                <div className={`w-full text-center ${poke ? '' : 'hidden sm:block'}`}>
                  <span className="text-[9px] text-white/60 font-semibold">
                    {poke ? poke.roles.join(' / ') : role}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
