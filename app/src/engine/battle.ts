import type { Pokemon, SlotRole } from '../types/game.ts'
import { DUEL_CONFIG, TYPE_CONFIG } from './config.ts'
import type { Rng } from './rng.ts'
import { getTypeMargin } from './types.ts'

export function calculateTypeRedundancyPenalty(team: (Pokemon | null)[]): number {
  const typeCounts: Record<string, number> = {}
  for (const p of team) {
    if (!p) continue
    for (const t of p.types) {
      typeCounts[t] = (typeCounts[t] || 0) + 1
    }
  }

  let penalty = 0
  for (const t in typeCounts) {
    if (typeCounts[t] >= TYPE_CONFIG.repeatedFrom) {
      penalty += (typeCounts[t] - TYPE_CONFIG.repeatedFrom + 1) * TYPE_CONFIG.penaltyPerRepeated
    }
  }
  return penalty
}

export interface DuelBreakdown {
  ratingDiff: number
  statDiff: number
  tacticalDiff: number
  speedDiff: number
  positionDiff: number
  typeDiff: number
  supportBonus: number
  difficultyBonus: number
  fatiguePenalty: number
  redundancyDiff: number
  /** Vantagem da arena. Não existe nas campanhas salvas antes das arenas. */
  arenaDiff?: number
  /** Pontos de um acontecimento. Ausente nas partidas salvas antes de eles existirem. */
  happeningBonus?: number
  totalMargin: number
  reasons: string[]
}

export interface DuelResult {
  winner: 'player' | 'opponent'
  playerProb: number
  opponentProb: number
  playerRoll: number
  playerPokemon: Pokemon
  opponentPokemon: Pokemon
  combatNotes?: string[]
  breakdown: DuelBreakdown
}

export function simulateDuel(
  playerPoke: Pokemon,
  opponentPoke: Pokemon,
  playerSlotRole?: SlotRole,
  opponentSlotRole?: SlotRole,
  playerSupportPassives: number = 0,
  opponentSupportPassives: number = 0,
  playerFatigueWins: number = 0,
  opponentFatigueWins: number = 0,
  playerTypePenalty: number = 0,
  opponentTypePenalty: number = 0,
  rng: Rng = Math.random,
  difficultyBonus: number = 0,
  arenaDiff: number = 0,
  happeningBonus: number = 0
): DuelResult {
  const notes: string[] = []
  const reasons: string[] = []

  // 1. Rating Base
  const ratingDiff = (playerPoke.rating - opponentPoke.rating) * DUEL_CONFIG.ratingWeight
  reasons.push(`Rating: ${playerPoke.species} (${playerPoke.rating}) vs ${opponentPoke.species} (${opponentPoke.rating}) -> Margem: ${ratingDiff.toFixed(2)}`)

  // 2. Choque Ataque vs Defesa
  const playerDmg = Math.max(0, playerPoke.offense - opponentPoke.defense)
  const opponentDmg = Math.max(0, opponentPoke.offense - playerPoke.defense)
  const statDiff = (playerDmg - opponentDmg) * DUEL_CONFIG.attackVsDefenseWeight
  reasons.push(`Atq vs Def: Dano do Jogador=${playerDmg}, Dano Oponente=${opponentDmg} -> Margem: ${statDiff.toFixed(2)}`)

  // 3. Triângulo Tático
  const { bonus, minSpeed, minTargetOffense, maxTargetDefense } = DUEL_CONFIG.initiative
  let tacticalDiff = 0
  if (playerPoke.speed >= minSpeed && opponentPoke.offense >= minTargetOffense && opponentPoke.defense < maxTargetDefense) {
    tacticalDiff += bonus
    notes.push('Iniciativa Veloz do Jogador sobre atacante frágil!')
    reasons.push(`Triângulo: Jogador veloz explorou atacante frágil (+${bonus})`)
  }
  if (opponentPoke.speed >= minSpeed && playerPoke.offense >= minTargetOffense && playerPoke.defense < maxTargetDefense) {
    tacticalDiff -= bonus
    notes.push('Iniciativa Veloz do Oponente sobre atacante frágil!')
    reasons.push(`Triângulo: Oponente veloz explorou atacante frágil (-${bonus})`)
  }

  const playerSpeedWeight = opponentPoke.defense >= DUEL_CONFIG.tankDefense ? DUEL_CONFIG.speedWeightAgainstTank : DUEL_CONFIG.speedWeight
  const oppSpeedWeight = playerPoke.defense >= DUEL_CONFIG.tankDefense ? DUEL_CONFIG.speedWeightAgainstTank : DUEL_CONFIG.speedWeight
  const speedDiff = (playerPoke.speed * playerSpeedWeight) - (opponentPoke.speed * oppSpeedWeight)
  reasons.push(`Velocidade Efetiva: Jogador=${(playerPoke.speed * playerSpeedWeight).toFixed(1)}, Oponente=${(opponentPoke.speed * oppSpeedWeight).toFixed(1)} -> Margem: ${speedDiff.toFixed(2)}`)

  // 4. Buff de Posicionamento Correto
  let positionDiff = 0
  if (playerSlotRole && playerPoke.primaryRole === playerSlotRole) {
    positionDiff += DUEL_CONFIG.positionBonus
    notes.push(`Buff de Posição (${playerPoke.primaryRole}: +${DUEL_CONFIG.positionBonus} pontos)`)
    reasons.push(`Posicionamento: Jogador escalado na posição favorita ${playerPoke.primaryRole} (+${DUEL_CONFIG.positionBonus})`)
  }
  if (opponentSlotRole && opponentPoke.primaryRole === opponentSlotRole) {
    positionDiff -= DUEL_CONFIG.positionBonus
    notes.push(`Buff de Posição Oponente (${opponentPoke.primaryRole}: +${DUEL_CONFIG.positionBonus} pontos)`)
    reasons.push(`Posicionamento: Oponente escalado na posição favorita ${opponentPoke.primaryRole} (-${DUEL_CONFIG.positionBonus})`)
  }

  // 5. Tipagem
  const typeDiff = getTypeMargin(playerPoke.types, opponentPoke.types)
  if (typeDiff !== 0) {
    reasons.push(`Tipos: ${typeDiff > 0 ? 'vantagem do Jogador' : 'vantagem do Oponente'} -> Margem: ${typeDiff.toFixed(1)}`)
  }

  // 6. Passivas de Suporte (só ativas se o Pokémon estiver ocupando o slot de Suporte!)
  const supportBonus = playerSupportPassives - opponentSupportPassives
  if (supportBonus !== 0) {
    reasons.push(`Passivas Suporte Ativas: Jogador=+${playerSupportPassives} pontos, Oponente=+${opponentSupportPassives} pontos -> Margem: ${supportBonus.toFixed(1)}`)
  }

  if (difficultyBonus !== 0) {
    reasons.push(`Dificuldade: ajuste para o Jogador -> Margem: ${difficultyBonus.toFixed(1)}`)
  }

  // 7. Fadiga por vitórias seguidas (Modo Contínuo e desempate)
  const fatiguePenalty = (playerFatigueWins - opponentFatigueWins) * DUEL_CONFIG.fatiguePerWin
  if (fatiguePenalty !== 0) {
    reasons.push(`Fadiga: Vitórias Seguidas Jogador=${playerFatigueWins}, Oponente=${opponentFatigueWins} -> Penalidade: ${fatiguePenalty.toFixed(1)}`)
  }

  // 8. Penalidade de Redundância de Tipo
  const redundancyDiff = -playerTypePenalty + opponentTypePenalty
  if (redundancyDiff !== 0) {
    reasons.push(`Redundância de Tipos (3+ iguais): Penalidade=${redundancyDiff.toFixed(1)}`)
  }

  // 9. Arena da partida
  if (arenaDiff !== 0) {
    reasons.push(`Arena: ${arenaDiff > 0 ? 'favorece o Jogador' : 'favorece o Oponente'} -> Margem: ${arenaDiff.toFixed(1)}`)
  }

  if (happeningBonus !== 0) {
    reasons.push(`Acontecimento: ajuste para o Jogador -> Margem: ${happeningBonus.toFixed(1)}`)
  }

  const totalMargin = ratingDiff + statDiff + tacticalDiff + speedDiff + positionDiff + typeDiff + supportBonus + difficultyBonus - fatiguePenalty + redundancyDiff + arenaDiff + happeningBonus

  const prob = 1 / (1 + Math.exp(-totalMargin / DUEL_CONFIG.logisticScale))
  const playerProbPercent = Math.min(DUEL_CONFIG.maxChance, Math.max(DUEL_CONFIG.minChance, Math.round(prob * 100)))
  const opponentProbPercent = 100 - playerProbPercent

  const roll = Math.floor(rng() * 100) + 1
  const playerWon = roll <= playerProbPercent

  return {
    winner: playerWon ? 'player' : 'opponent',
    playerProb: playerProbPercent,
    opponentProb: opponentProbPercent,
    playerRoll: roll,
    playerPokemon: playerPoke,
    opponentPokemon: opponentPoke,
    combatNotes: notes,
    breakdown: {
      ratingDiff,
      statDiff,
      tacticalDiff,
      speedDiff,
      positionDiff,
      typeDiff,
      supportBonus,
      difficultyBonus,
      fatiguePenalty,
      redundancyDiff,
      arenaDiff,
      happeningBonus,
      totalMargin,
      reasons
    }
  }
}
