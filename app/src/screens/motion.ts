/** Quem pede menos movimento no sistema vê os resultados direto, sem animação. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
