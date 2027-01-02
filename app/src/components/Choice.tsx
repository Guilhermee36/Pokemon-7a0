interface ChoiceProps<Value extends string> {
  label: string
  value: Value
  options: readonly { value: Value; name: string; hint: string; level?: number }[]
  onChange: (value: Value) => void
}

/** Escolha entre poucas opções, todas à vista. `level` desenha barrinhas, para a ordem se ler sem texto. */
export function Choice<Value extends string>({ label, value, options, onChange }: ChoiceProps<Value>) {
  return (
    <fieldset className="min-w-0 text-left">
      <legend className="text-sm font-black text-[#111111] mb-1.5">{label}</legend>
      <div className="flex gap-2">
        {options.map(option => {
          const isChosen = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isChosen}
              onClick={() => onChange(option.value)}
              className={`flex-1 min-w-0 min-h-14 px-2 py-2 rounded-xl border-2 text-center cursor-pointer ${
                isChosen ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white' : 'bg-white border-[#D5CFB1] text-[#1A1A1A] hover:border-[#1A1A1A]'
              }`}
            >
              <span className="flex items-center justify-center gap-1.5 text-sm font-black">
                {option.name}
                {option.level && (
                  <span className="flex items-end gap-0.5" aria-hidden>
                    {[1, 2, 3].map(step => (
                      <span
                        key={step}
                        className={`w-1 rounded-sm ${step <= option.level! ? (isChosen ? 'bg-[#FFC72E]' : 'bg-[#C2371F]') : 'bg-current opacity-20'}`}
                        style={{ height: 4 + step * 3 }}
                      />
                    ))}
                  </span>
                )}
              </span>
              <span className={`block text-xs font-medium ${isChosen ? 'text-white/85' : 'text-[#645F4B]'}`}>{option.hint}</span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
