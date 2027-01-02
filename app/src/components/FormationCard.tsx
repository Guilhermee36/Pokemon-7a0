import { formationName } from '../screens/labels'
import type { Formation } from '../types/game'
import { RoleIcon } from './RoleIcon'

interface FormationCardProps {
  formation: Formation
  isSelected: boolean
  onSelect: (formation: Formation) => void
}

/** A formação desenhada como o campo do draft: as mesmas seis vagas, nos mesmos lugares. */
export function FormationCard({ formation, isSelected, onSelect }: FormationCardProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={() => onSelect(formation)}
      className={`p-2.5 rounded-xl border-2 flex flex-col items-center gap-2 cursor-pointer ${
        isSelected ? 'bg-white border-[#C2371F] ring-2 ring-[#C2371F]' : 'bg-[#F7F4E9] border-[#D8D2B4] hover:border-[#1A1A1A]'
      }`}
    >
      <span className="font-black text-sm text-[#111111]">{formationName(formation)}</span>
      <span className="grid grid-cols-3 gap-1.5" aria-hidden>
        {formation.slots.map((role, index) => <RoleIcon key={index} role={role} />)}
      </span>
      <span className="sr-only">{formation.slots.join(', ')}</span>
    </button>
  )
}
