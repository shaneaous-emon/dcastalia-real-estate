import Image from 'next/image'
import type { Img } from '../../lib/getData'

export function ClientLogo({ logo, name, sizes, className }: { logo: Img; name: string; sizes: string; className?: string }) {
  if (!logo) return <span className={`logo-fallback ${className || ''}`}>{name}</span>
  return (
    <Image
      className={className}
      src={logo.url}
      alt={logo.alt || `${name} logo`}
      width={logo.width}
      height={logo.height}
      sizes={sizes}
      unoptimized={logo.url.endsWith('.svg')}
    />
  )
}
