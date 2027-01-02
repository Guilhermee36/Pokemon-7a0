import { formatTypes, getTypeColor } from '../screens/labels'

/** Os tipos como etiquetas coloridas, sempre com o nome escrito. */
export function TypeChips({ types }: { types: readonly string[] }) {
  return (
    <span className="flex flex-wrap justify-center gap-0.5">
      {types.map(type => (
        <span
          key={type}
          className="px-1.5 rounded text-[10px] leading-4 font-bold text-white"
          style={{ backgroundColor: getTypeColor(type) }}
        >
          {formatTypes([type])}
        </span>
      ))}
    </span>
  )
}
