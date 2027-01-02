import { HeartHandshake, Shield, Swords, Zap, type LucideIcon } from 'lucide-react'
import type { SlotRole } from '../types/game'

const ROLES: Record<SlotRole, { Icon: LucideIcon; color: string }> = {
  Ofensivo: { Icon: Swords, color: '#C2371F' },
  Defensivo: { Icon: Shield, color: '#1D62C4' },
  Veloz: { Icon: Zap, color: '#1E7A44' },
  Suporte: { Icon: HeartHandshake, color: '#86339B' },
}

/** Mesma forma e mesma cor para cada função em todas as telas. */
export function RoleIcon({ role, className = 'w-7 h-7' }: { role: SlotRole; className?: string }) {
  const { Icon, color } = ROLES[role]
  return (
    <span className={`shrink-0 inline-flex items-center justify-center rounded-md text-white ${className}`} style={{ backgroundColor: color }}>
      <Icon className="w-2/3 h-2/3" aria-hidden />
    </span>
  )
}
