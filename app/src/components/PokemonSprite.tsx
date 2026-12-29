import { useState } from 'react'

interface PokemonSpriteProps {
  src: string
  className: string
  /** Só quando o nome não aparece ao lado da imagem. */
  label?: string
}

/** Imagem do Pokémon, com uma Pokébola no lugar quando ela não carrega. */
export function PokemonSprite({ src, className, label = '' }: PokemonSpriteProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (!src || failedSrc === src) {
    return (
      <svg
        viewBox="0 0 48 48"
        className={className}
        data-sprite-fallback
        {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      >
        {label && <title>{label}</title>}
        <circle cx="24" cy="24" r="17" fill="#FFFFFF" />
        <path d="M7 24a17 17 0 0 1 34 0Z" fill="#E24E34" />
        <circle cx="24" cy="24" r="17" fill="none" stroke="#1A1A1A" strokeWidth="2.5" />
        <path d="M7 24h34" stroke="#1A1A1A" strokeWidth="2.5" />
        <circle cx="24" cy="24" r="5" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="2.5" />
      </svg>
    )
  }
  return <img src={src} alt={label} title={label || undefined} className={className} onError={() => setFailedSrc(src)} />
}
