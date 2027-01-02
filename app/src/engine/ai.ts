import type { Difficulty, Pokemon } from '../types/game.ts'
import { AI_CONFIG, DIFFICULTY_CONFIG } from './config.ts'
import { getArenaPoints, type Arena } from './arena.ts'
import { shuffle, type Rng } from './rng.ts'
import { TYPE_CHART } from './types.ts'

/**
 * Conta as vantagens de tipo de um Pokémon atacante contra um time/alvo.
 */
function getCounterScore(attackerTypes: string[], targetTypes: string[]): number {
  let score = 0
  for (const aType of attackerTypes) {
    const strongAgainst = TYPE_CHART[aType.toLowerCase()] || []
    for (const tType of targetTypes) {
      if (strongAgainst.includes(tType.toLowerCase())) {
        score += 1
      }
    }
  }
  return score
}

/**
 * Escolhe os três Pokémon do adversário. Os pesos ficam em `DIFFICULTY_CONFIG`:
 *
 * - Fácil: escolha ao acaso.
 * - Médio: melhores ratings e vantagens de tipo contra o time do jogador.
 * - Difícil: peso maior para as vantagens de tipo, Velozes e Tanques contra
 *   times muito ofensivos, e preferência por Suportes.
 *
 * No médio e no difícil, a arena da partida também pesa.
 */
export function chooseOpponentTrio(
  oppRoster: Pokemon[],
  playerTeam: (Pokemon | null)[],
  difficulty: Difficulty,
  rng: Rng = Math.random,
  arena: Arena | null = null
): number[] {
  const config = DIFFICULTY_CONFIG[difficulty]
  const indices = oppRoster.map((_, idx) => idx)
  if (!config.smartLineup) return shuffle(indices, rng).slice(0, 3)

  const players = playerTeam.filter((p): p is Pokemon => p !== null)
  const playerTypes = players.flatMap(p => p.types)
  const playerIsOffensive =
    players.filter(p => p.offense >= AI_CONFIG.offensiveMinOffense).length >= AI_CONFIG.offensiveThreshold

  const scored = indices.map(idx => {
    const pokemon = oppRoster[idx]
    let score = pokemon.rating + getCounterScore(pokemon.types, playerTypes) * config.counterWeight
    if (playerIsOffensive && pokemon.speed >= AI_CONFIG.fastMinSpeed) score += config.fastBonus
    if (playerIsOffensive && pokemon.defense >= AI_CONFIG.tankMinDefense) score += config.tankBonus
    if (pokemon.roles.includes('Suporte')) score += config.supportBonus
    score += getArenaPoints(pokemon, arena) * config.arenaWeight
    score += (rng() - 0.5) * 2 * config.surprise
    return { idx, score }
  })

  // A ordem de entrada também é segredo: em ordem de nota, dava para prever cada duelo.
  const trio = scored.sort((a, b) => b.score - a.score).slice(0, 3).map(s => s.idx)
  return shuffle(trio, rng)
}
