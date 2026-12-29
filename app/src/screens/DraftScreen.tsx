import { StadiumField } from '../components/StadiumField'
import { TrainerDraftPanel } from '../components/TrainerDraftPanel'
import type { Formation, Pokemon, TrainerMoment } from '../types/game'
import type { HoveredPassive } from './gameTypes'

interface DraftScreenProps {
  formation: Formation
  team: (Pokemon | null)[]
  currentTrainer: TrainerMoment
  selectedPokemonToPlace: Pokemon | null
  trainerRerolls: number
  momentRerolls: number
  canRerollTrainer: boolean
  canRerollMoment: boolean
  onTrainerReroll: () => void
  onMomentReroll: () => void
  onSelectPokemon: (pokemon: Pokemon) => void
  onSlotClick: (slotIndex: number) => void
  onHoverPassive: (passive: HoveredPassive | null) => void
}

export function DraftScreen({
  formation,
  team,
  selectedPokemonToPlace,
  onSlotClick,
  ...trainerPanelProps
}: DraftScreenProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
      <TrainerDraftPanel
        team={team}
        selectedPokemonToPlace={selectedPokemonToPlace}
        {...trainerPanelProps}
      />
      <StadiumField
        formation={formation}
        team={team}
        selectedPokemonToPlace={selectedPokemonToPlace}
        onSlotClick={onSlotClick}
      />
    </div>
  )
}
