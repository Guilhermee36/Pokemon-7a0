import { type Pokemon } from '../types/game.ts'
import { TYPE_CHART } from './battle.ts'

/**
 * Avalia o quanto o tipo de um Pokémon atacante é efetivo contra um time/alvo.
 */
function getCounterScore(attackerTypes: string[], targetTypes: string[]): number {
  let score = 0
  for (const aType of attackerTypes) {
    const strongAgainst = TYPE_CHART[aType.toLowerCase()] || []
    for (const tType of targetTypes) {
      if (strongAgainst.includes(tType.toLowerCase())) {
        score += 2
      }
    }
  }
  return score
}

/**
 * Inteligência Artificial para Escolha dos Pokémon do Adversário:
 * 
 * - MODO FÁCIL:
 *   Adversário escolhe de forma semi-aleatória (sem predição de counter)
 *   e o jogador ganha +2% de reforço geral de probabilidade.
 * 
 * - MODO MÉDIO:
 *   Adversário escolhe balanceando seus Pokémon de maior rating e vantagens diretas
 *   contra o elenco geral do jogador, sem reforço para ninguém.
 * 
 * - MODO DIFÍCIL (MIND GAMES / PREDIÇÃO DE 2ª ORDEM):
 *   O adversário analisa os pontos fortes do jogador (ex: se o jogador tem muito Água para counterar o Fogo dele,
 *   ou se o time do jogador é puramente Ofensivo) e escala intencionalmente os counters dos counters (Elétrico/Grama
 *   ou Tanques Defensivos para punir Ofensivos frágeis).
 */
export function chooseOpponentTrio(
  oppRoster: Pokemon[],
  playerTeam: (Pokemon | null)[],
  difficulty: 'facil' | 'medio' | 'dificil'
): number[] {
  const availableIndices = oppRoster.map((_, idx) => idx)

  if (difficulty === 'facil') {
    // Escolha aleatória simples
    const shuffled = [...availableIndices].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, 3)
  }

  // Coleta tipos e arquétipos dominantes do time do jogador
  const playerValidPokes = playerTeam.filter((p): p is Pokemon => p !== null)
  const playerTypes: string[] = []
  let playerOffensiveCount = 0

  for (const p of playerValidPokes) {
    playerTypes.push(...p.types)
    if (p.offense >= 90) playerOffensiveCount++
  }

  // Pontua cada Pokémon do adversário
  const scored = availableIndices.map(idx => {
    const oppPoke = oppRoster[idx]
    let score = oppPoke.rating // Base: força do Pokémon

    if (difficulty === 'medio') {
      // Prioriza Pokémon que batem no tipo geral do jogador
      score += getCounterScore(oppPoke.types, playerTypes) * 3
    } else if (difficulty === 'dificil') {
      // PREDIÇÃO AVANÇADA (Mind Games):
      // 1. Counter dos tipos que o jogador provavelmente usaria
      const typeCounterAdvantage = getCounterScore(oppPoke.types, playerTypes) * 5
      score += typeCounterAdvantage

      // 2. Se o time do jogador for muito ofensivo/frágil, o adversário prioriza Velozes ou Tanques
      if (playerOffensiveCount >= 3) {
        if (oppPoke.speed >= 88) score += 6 // Veloz para punir antes
        if (oppPoke.defense >= 90) score += 5 // Tanque para absorver
      }

      // 3. Suportes ganham valor alto se o time dele precisar de proteção
      if (oppPoke.roles.includes('Suporte')) {
        score += 4
      }
    }

    return { idx, score }
  })

  // Ordena pelos mais pontuados e seleciona os 3 melhores
  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, 3).map(s => s.idx)
}
