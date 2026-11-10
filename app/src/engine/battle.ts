import type { Pokemon, SlotRole } from '../types/game.ts'

export const TYPE_CHART: Record<string, string[]> = {
  normal: [],
  fire: ['grass', 'ice', 'bug', 'steel'],
  water: ['fire', 'ground', 'rock'],
  electric: ['water', 'flying'],
  grass: ['water', 'ground', 'rock'],
  ice: ['grass', 'ground', 'flying', 'dragon'],
  fighting: ['normal', 'ice', 'rock', 'dark', 'steel'],
  poison: ['grass', 'fairy'],
  ground: ['fire', 'electric', 'poison', 'rock', 'steel'],
  flying: ['grass', 'fighting', 'bug'],
  psychic: ['fighting', 'poison'],
  bug: ['grass', 'psychic', 'dark'],
  rock: ['fire', 'ice', 'flying', 'bug'],
  ghost: ['psychic', 'ghost'],
  dragon: ['dragon'],
  dark: ['psychic', 'ghost'],
  steel: ['ice', 'rock', 'fairy'],
  fairy: ['fighting', 'dragon', 'dark']
}

export function getTypeAdvantage(attackerTypes: string[], defenderTypes: string[]): number {
  let advantage = 0
  for (const aType of attackerTypes) {
    const strongAgainst = TYPE_CHART[aType.toLowerCase()] || []
    for (const dType of defenderTypes) {
      if (strongAgainst.includes(dType.toLowerCase())) {
        advantage += 0.15
      }
    }
  }
  return Math.min(advantage, 0.30)
}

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
    if (typeCounts[t] >= 3) {
      penalty += (typeCounts[t] - 2) * 1.5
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
  fatiguePenalty: number
  redundancyDiff: number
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
  opponentTypePenalty: number = 0
): DuelResult {
  const notes: string[] = []
  const reasons: string[] = []

  // 1. Rating Base
  const ratingDiff = (playerPoke.rating - opponentPoke.rating) * 0.45
  reasons.push(`Rating: ${playerPoke.species} (${playerPoke.rating}) vs ${opponentPoke.species} (${opponentPoke.rating}) -> Margem: ${ratingDiff.toFixed(2)}`)

  // 2. Choque Ataque vs Defesa
  const playerDmg = Math.max(0, playerPoke.offense - opponentPoke.defense)
  const opponentDmg = Math.max(0, opponentPoke.offense - playerPoke.defense)
  const statDiff = (playerDmg - opponentDmg) * 0.25
  reasons.push(`Atq vs Def: Dano do Jogador=${playerDmg}, Dano Oponente=${opponentDmg} -> Margem: ${statDiff.toFixed(2)}`)

  // 3. Triângulo Tático
  let tacticalDiff = 0
  if (playerPoke.speed >= 88 && opponentPoke.offense >= 90 && opponentPoke.defense < 85) {
    tacticalDiff += 3.5
    notes.push('Iniciativa Veloz do Jogador sobre atacante frágil!')
    reasons.push('Triângulo: Jogador veloz explorou atacante frágil (+3.5)')
  }
  if (opponentPoke.speed >= 88 && playerPoke.offense >= 90 && playerPoke.defense < 85) {
    tacticalDiff -= 3.5
    notes.push('Iniciativa Veloz do Oponente sobre atacante frágil!')
    reasons.push('Triângulo: Oponente veloz explorou atacante frágil (-3.5)')
  }

  const playerSpeedWeight = opponentPoke.defense >= 92 ? 0.05 : 0.15
  const oppSpeedWeight = playerPoke.defense >= 92 ? 0.05 : 0.15
  const speedDiff = (playerPoke.speed * playerSpeedWeight) - (opponentPoke.speed * oppSpeedWeight)
  reasons.push(`Velocidade Efetiva: Jogador=${(playerPoke.speed * playerSpeedWeight).toFixed(1)}, Oponente=${(opponentPoke.speed * oppSpeedWeight).toFixed(1)} -> Margem: ${speedDiff.toFixed(2)}`)

  // 4. Buff de Posicionamento Correto
  let positionDiff = 0
  if (playerSlotRole && playerPoke.primaryRole === playerSlotRole) {
    positionDiff += 3.5
    notes.push(`Buff de Posição (${playerPoke.primaryRole}: +3.5%)`)
    reasons.push(`Posicionamento: Jogador escalado na posição favorita ${playerPoke.primaryRole} (+3.5)`)
  }
  if (opponentSlotRole && opponentPoke.primaryRole === opponentSlotRole) {
    positionDiff -= 3.5
    notes.push(`Buff de Posição Oponente (${opponentPoke.primaryRole}: +3.5%)`)
    reasons.push(`Posicionamento: Oponente escalado na posição favorita ${opponentPoke.primaryRole} (-3.5)`)
  }

  // 5. Tipagem
  const playerTypeAdv = getTypeAdvantage(playerPoke.types, opponentPoke.types)
  const opponentTypeAdv = getTypeAdvantage(opponentPoke.types, playerPoke.types)
  const typeDiff = (playerTypeAdv - opponentTypeAdv) * 100
  if (typeDiff !== 0) {
    reasons.push(`Vantagem de Tipos: Jogador=${(playerTypeAdv*100).toFixed(0)}%, Oponente=${(opponentTypeAdv*100).toFixed(0)}% -> Margem: ${typeDiff.toFixed(1)}`)
  }

  // 6. Passivas de Suporte (só ativas se o Pokémon estiver ocupando o slot de Suporte!)
  const supportBonus = playerSupportPassives - opponentSupportPassives
  if (supportBonus !== 0) {
    reasons.push(`Passivas Suporte Ativas: Jogador=+${playerSupportPassives}%, Oponente=+${opponentSupportPassives}% -> Margem: ${supportBonus.toFixed(1)}`)
  }

  // 7. Fadiga no Modo Contínuo
  const fatiguePenalty = (playerFatigueWins * 22) - (opponentFatigueWins * 22)
  if (fatiguePenalty !== 0) {
    reasons.push(`Fadiga Modo Contínuo: Vitórias Seguidas Jogador=${playerFatigueWins}, Oponente=${opponentFatigueWins} -> Penalidade: ${fatiguePenalty.toFixed(1)}`)
  }

  // 8. Penalidade de Redundância de Tipo
  const redundancyDiff = -playerTypePenalty + opponentTypePenalty
  if (redundancyDiff !== 0) {
    reasons.push(`Redundância de Tipos (3+ iguais): Penalidade=${redundancyDiff.toFixed(1)}`)
  }

  const totalMargin = ratingDiff + statDiff + tacticalDiff + speedDiff + positionDiff + typeDiff + supportBonus - fatiguePenalty + redundancyDiff

  const prob = 1 / (1 + Math.exp(-totalMargin / 14))
  const playerProbPercent = Math.min(99, Math.max(1, Math.round(prob * 100)))
  const opponentProbPercent = 100 - playerProbPercent

  const roll = Math.floor(Math.random() * 100) + 1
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
      fatiguePenalty,
      redundancyDiff,
      totalMargin,
      reasons
    }
  }
}
