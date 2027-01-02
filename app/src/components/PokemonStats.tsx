import type { Pokemon } from '../types/game'

interface PokemonStatsProps {
  pokemon: Pick<Pokemon, 'offense' | 'defense' | 'speed'>
  /** Para o cartão escuro do estádio. */
  onDark?: boolean
}

const STATS = [
  { key: 'offense', short: 'ATQ', label: 'Ataque' },
  { key: 'defense', short: 'DEF', label: 'Defesa' },
  { key: 'speed', short: 'VEL', label: 'Velocidade' },
] as const

/** Os três atributos que entram no duelo, com o maior em destaque. */
export function PokemonStats({ pokemon, onDark = false }: PokemonStatsProps) {
  const best = Math.max(pokemon.offense, pokemon.defense, pokemon.speed)
  return (
    <span className="inline-flex gap-2">
      {STATS.map(({ key, short, label }) => {
        const isBest = pokemon[key] === best
        return (
          <span key={key} className="flex flex-col items-center leading-none">
            <span aria-hidden className={`text-[9px] font-bold ${onDark ? 'text-white/80' : 'text-[#645F4B]'}`}>{short}</span>
            <span className="sr-only">{label} </span>
            <span className={`text-xs tabular-nums ${
              isBest
                ? onDark ? 'font-black text-amber-300' : 'font-black text-[#C2371F]'
                : onDark ? 'font-bold text-white' : 'font-bold text-[#111111]'
            }`}>
              {pokemon[key]}
            </span>
          </span>
        )
      })}
    </span>
  )
}
