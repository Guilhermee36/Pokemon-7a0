import { useEffect, useRef } from 'react'
import { DrawRoulette } from '../components/DrawRoulette'
import { StadiumField } from '../components/StadiumField'
import { TrainerDraftPanel } from '../components/TrainerDraftPanel'
import type { Team } from '../engine/draft'
import type { Formation, Pokemon, TrainerMoment } from '../types/game'
import type { HoveredPassive } from './gameTypes'
import { revealOnStackedLayout } from './motion'
import type { RouletteKind } from './roulette'

interface DraftScreenProps {
  catalog: readonly TrainerMoment[]
  /** O que está girando na roleta, ou `null` com o sorteio já revelado. */
  roulette: RouletteKind | null
  /** Muda a cada sorteio. */
  drawKey: string
  onRouletteDone: () => void
  formation: Formation
  team: Team
  currentTrainer: TrainerMoment
  selectedPokemonToPlace: Pokemon | null
  /** Slot do time que está mudando de lugar. */
  movingSlot: number | null
  trainerRerolls: number
  momentRerolls: number
  canRerollTrainer: boolean
  canRerollMoment: boolean
  isStuck: boolean
  onTrainerReroll: () => void
  onMomentReroll: () => void
  onForceDraw: () => void
  onSelectPokemon: (pokemon: Pokemon) => void
  onSlotClick: (slotIndex: number) => void
  onHoverPassive: (passive: HoveredPassive | null) => void
}

export function DraftScreen({
  catalog,
  roulette,
  drawKey,
  onRouletteDone,
  formation,
  team,
  selectedPokemonToPlace,
  movingSlot,
  onSlotClick,
  ...trainerPanelProps
}: DraftScreenProps) {
  const drawRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Depois de encaixar um Pokémon no estádio, volta para o próximo sorteio.
    revealOnStackedLayout(drawRef.current)
  }, [drawKey])

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
      <div ref={drawRef} className="scroll-mt-3 md:col-span-5">
        {roulette ? (
          <DrawRoulette
            key={drawKey}
            catalog={catalog}
            current={trainerPanelProps.currentTrainer}
            kind={roulette}
            seed={drawKey}
            onDone={onRouletteDone}
          />
        ) : (
          <TrainerDraftPanel
            formation={formation}
            team={team}
            selectedPokemonToPlace={selectedPokemonToPlace}
            onSlotClick={onSlotClick}
            {...trainerPanelProps}
          />
        )}
      </div>
      <StadiumField
        formation={formation}
        team={team}
        selectedPokemonToPlace={selectedPokemonToPlace}
        movingSlot={movingSlot}
        isDrawing={roulette !== null}
        onSlotClick={onSlotClick}
      />
    </div>
  )
}
