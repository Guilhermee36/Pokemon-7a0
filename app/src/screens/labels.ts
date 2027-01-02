const TYPE_LABELS: Record<string, string> = {
  normal: 'Normal', fire: 'Fogo', water: 'Água', electric: 'Elétrico', grass: 'Planta', ice: 'Gelo',
  fighting: 'Lutador', poison: 'Venenoso', ground: 'Terra', flying: 'Voador', psychic: 'Psíquico', bug: 'Inseto',
  rock: 'Pedra', ghost: 'Fantasma', dragon: 'Dragão', dark: 'Sombrio', steel: 'Aço', fairy: 'Fada',
}

/** Cor de cada tipo. Todas têm contraste de 4,5:1 ou mais com texto branco. */
const TYPE_COLORS: Record<string, string> = {
  normal: '#6B6A5E', fire: '#C2410C', water: '#1D62C4', electric: '#8A6500', grass: '#2F7D32', ice: '#0E7490',
  fighting: '#A62B1F', poison: '#86339B', ground: '#8A5A1F', flying: '#5B67B8', psychic: '#C22A63', bug: '#5F7A12',
  rock: '#7A6A34', ghost: '#5D4687', dragon: '#4B3AC4', dark: '#4A3D36', steel: '#55687A', fairy: '#B0407F',
}

export function getTypeColor(type: string | undefined): string {
  return TYPE_COLORS[type?.toLowerCase() ?? ''] ?? TYPE_COLORS.normal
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

/** "2-2-1-1 Equilibrada" vira "Equilibrada": o desenho das vagas já mostra os números. */
export function formationName({ name }: { name: string }): string {
  return name.replace(/^[\d-]+\s*/, '')
}
