import clsx from 'clsx'

interface PokemonNameProps {
  species: string
  className?: string
}

/** Nome em espaço estreito: a forma, como em "Gengar (Gigantamax)", desce para uma linha menor. */
export function PokemonName({ species, className }: PokemonNameProps) {
  const [, name, form] = species.match(/^(.+?) \((.+)\)$/) ?? [null, species, null]
  return (
    <span className={clsx('block w-full text-center font-black leading-tight max-sm:tracking-tight wrap-break-word', className)}>
      {name}
      {form && <span className="block text-[9px] font-bold opacity-80">{form}</span>}
    </span>
  )
}
