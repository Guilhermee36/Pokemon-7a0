import { CUPS, type Cup } from '../data/cups'

interface CupPickerProps {
  cup: Cup | undefined
  onChange: (cup: Cup | undefined) => void
}

/** Escolhe quem são os adversários da campanha. O draft não muda. */
export function CupPicker({ cup, onChange }: CupPickerProps) {
  return (
    <section className="text-left space-y-1.5">
      <label className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm font-black text-[#111111]">
        Rivais
        <select
          value={cup?.id ?? ''}
          onChange={event => onChange(CUPS.find(item => item.id === event.target.value))}
          className="flex-1 py-2 px-3 rounded-lg min-h-11 bg-white border-2 border-[#D5CFB1] text-sm font-bold cursor-pointer"
        >
          <option value="">Liga Aberta</option>
          {CUPS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <p className="text-xs text-[#645F4B] font-medium" aria-live="polite">
        {cup?.description ?? 'Adversários de todas as regiões, jogos e séries.'}
      </p>
    </section>
  )
}
