import type { Arena } from '../engine/arena'
import { ARENA_CONFIG } from '../engine/config'
import { TypeChips } from './TypeChips'

/** Onde a partida acontece e quem ganha ou perde com isso. */
export function ArenaBanner({ arena }: { arena: Arena }) {
  return (
    <section className="arena rounded-xl border-2 border-[#1A1A1A] p-4 text-white flex flex-wrap items-center justify-between gap-3" data-arena={arena.id}>
      <div className="min-w-0">
        <h3 className="text-lg font-black leading-tight">{arena.name}</h3>
        <p className="text-xs font-medium">{arena.description}</p>
      </div>
      <dl className="grid grid-cols-[auto_1fr] items-center gap-x-2 gap-y-1 text-xs font-black">
        <dt>+{ARENA_CONFIG.points} para</dt>
        <dd className="justify-self-start"><TypeChips types={arena.favored} /></dd>
        <dt>-{ARENA_CONFIG.points} para</dt>
        <dd className="justify-self-start"><TypeChips types={arena.hindered} /></dd>
      </dl>
    </section>
  )
}

/** Selo do efeito da arena em um Pokémon. Quem não é afetado não ganha selo. */
export function ArenaBadge({ points }: { points: number }) {
  if (points === 0) return null
  return (
    <span className={`px-1 rounded text-[10px] leading-4 font-black text-white ${points > 0 ? 'bg-[#1E7A44]' : 'bg-[#C2371F]'}`}>
      {points > 0 ? `+${points}` : points}
      <span className="sr-only"> pela arena</span>
    </span>
  )
}
