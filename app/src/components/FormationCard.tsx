import type { Formation } from '../types/game'

interface FormationCardProps {
  formation: Formation
  onSelect: (formation: Formation) => void
}

export function FormationCard({ formation, onSelect }: FormationCardProps) {
  return (
    <button
      onClick={() => onSelect(formation)}
      className="p-3.5 rounded-xl bg-[#F7F4E9] border-2 border-[#D8D2B4] hover:border-[#E24E34] transition-all text-left flex flex-col justify-between space-y-2.5 cursor-pointer shadow-xs hover:shadow-sm"
    >
      <div>
        <h3 className="font-black text-sm text-[#111111]">{formation.name}</h3>
        <p className="text-[10px] text-[#736E58] font-medium">Distribuição do 3x2</p>
      </div>

      <div className="flex flex-wrap gap-1">
        {formation.slots.map((slot, i) => (
          <span
            key={i}
            className={`text-[9px] px-1.5 py-0.2 rounded font-bold border ${
              slot === 'Ofensivo'
                ? 'bg-red-50 text-red-700 border-red-200'
                : slot === 'Defensivo'
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : slot === 'Veloz'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-purple-50 text-purple-700 border-purple-200'
            }`}
          >
            {slot}
          </span>
        ))}
      </div>
    </button>
  )
}
