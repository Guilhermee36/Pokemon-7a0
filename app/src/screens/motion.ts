/** Quem pede menos movimento no sistema vê os resultados direto, sem animação. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Traz o elemento para a tela só quando as colunas do draft estão empilhadas
 * (abaixo do `md` do Tailwind); no computador as duas já ficam lado a lado.
 */
export function revealOnStackedLayout(element: HTMLElement | null): void {
  if (!element || window.matchMedia('(min-width: 768px)').matches) return
  const { top, bottom } = element.getBoundingClientRect()
  const isVisible = top >= 0 && (bottom <= window.innerHeight || top < window.innerHeight / 4)
  if (!isVisible) element.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}
