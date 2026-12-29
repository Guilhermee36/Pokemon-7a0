const TYPE_LABELS: Record<string, string> = {
  normal: 'Normal', fire: 'Fogo', water: 'Água', electric: 'Elétrico', grass: 'Planta', ice: 'Gelo',
  fighting: 'Lutador', poison: 'Venenoso', ground: 'Terra', flying: 'Voador', psychic: 'Psíquico', bug: 'Inseto',
  rock: 'Pedra', ghost: 'Fantasma', dragon: 'Dragão', dark: 'Sombrio', steel: 'Aço', fairy: 'Fada',
}

/** Os tipos ficam em inglês no catálogo e no motor; só a tela traduz. */
export function formatTypes(types: readonly string[]): string {
  return types.map(type => TYPE_LABELS[type.toLowerCase()] ?? type).join(' / ')
}

/** O que a habilidade faz de verdade nos duelos, além da descrição do catálogo. */
export function describePassiveEffect(value: number): string {
  return `No jogo: +${value.toLocaleString('pt-BR')} para o time todo, no slot Suporte. Com outro suporte de bônus maior, conta só uma parte.`
}

export const OFFLINE_MESSAGE = 'Você está sem internet. O jogo carrega sozinho quando a conexão voltar.'

/** Troca o erro técnico de rede por uma frase clara; os outros avisos já estão em português. */
export function describeCatalogError(error: unknown): string {
  const message = error instanceof Error ? error.message : ''
  if (/fetch|network|load failed|timeout|timed out|abort/i.test(message)) {
    return 'Não consegui falar com o banco do jogo. Confira a sua internet e tente de novo.'
  }
  return message || 'Não foi possível carregar os treinadores.'
}
