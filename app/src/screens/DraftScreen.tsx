import { StadiumField } from '../components/StadiumField'
import { TrainerDraftPanel } from '../components/TrainerDraftPanel'
import type { Team } from '../engine/draft'
import type { Formation, Pokemon, TrainerMoment } from '../types/game'
import type { HoveredPassive } from './gameTypes'

interface DraftScreenProps {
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
  formation,
  team,
  selectedPokemonToPlace,
  movingSlot,
  onSlotClick,
  ...trainerPanelProps
}: DraftScreenProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
      <TrainerDraftPanel
        formation={formation}
        team={team}
        selectedPokemonToPlace={selectedPokemonToPlace}
        {...trainerPanelProps}
      />
      <StadiumField
        formation={formation}
        team={team}
        selectedPokemonToPlace={selectedPokemonToPlace}
        movingSlot={movingSlot}
        onSlotClick={onSlotClick}
      />
    </div>
  )
}
