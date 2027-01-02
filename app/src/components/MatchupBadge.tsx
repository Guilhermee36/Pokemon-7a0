import type { Matchup } from '../screens/draftHints'

/** Vantagem de tipo contra um rival. A seta, a cor e a palavra dizem a mesma coisa. */
export function MatchupBadge({ matchup }: { matchup: Matchup }) {
  if (!matchup) return null
  return (
    <span className={`px-1.5 rounded text-xs font-black text-white ${matchup === 'forte' ? 'bg-[#1E7A44]' : 'bg-[#C2371F]'}`}>
      {matchup === 'forte' ? '▲ Vantagem' : '▼ Perigo'}
    </span>
  )
}

/** Resumo contra o elenco inteiro do rival. */
export function MatchupCount({ matchups }: { matchups: readonly Matchup[] }) {
  const strong = matchups.filter(matchup => matchup === 'forte').length
  const weak = matchups.filter(matchup => matchup === 'fraco').length
  return (
    <span className="flex gap-1.5 min-h-4 text-xs font-black">
      {strong > 0 && <span className="text-[#1E7A44]">▲{strong}<span className="sr-only"> com vantagem</span></span>}
      {weak > 0 && <span className="text-[#C2371F]">▼{weak}<span className="sr-only"> com perigo</span></span>}
    </span>
  )
}
