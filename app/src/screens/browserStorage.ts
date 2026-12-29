/**
 * Leitura e gravação no navegador. Nunca lança erro: sem espaço, em janela
 * privada ou com dado estragado, o jogo segue como se nada estivesse salvo.
 */
export function readStored(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

/** Devolve se conseguiu gravar. `null` apaga o item. */
export function writeStored(key: string, value: unknown): boolean {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
