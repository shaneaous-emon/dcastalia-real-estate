import Image from 'next/image'
import type { CSSProperties } from 'react'
import type { Img } from '../../lib/getData'

/**
 * Optical sizing: every logo gets roughly the same visual weight.
 * A wide wordmark is allowed to run wider (and so taller) than a fixed box would let it,
 * while a compact emblem is held back, so neither looks squashed or oversized.
 * Sizes are unitless and multiplied by --logo-k in CSS (smaller on mobile).
 */
export function logoBox(width: number, height: number, area: number, maxW: number, maxH: number) {
  const ratio = Math.min(12, Math.max(0.4, width / Math.max(1, height)))
  let h = Math.min(maxH, Math.sqrt(area / ratio))
  let w = h * ratio
  if (w > maxW) {
    w = maxW
    h = w / ratio
  }
  return { w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10 }
}

const PRESET = {
  marquee: { area: 6200, maxW: 192, maxH: 56 },
  card: { area: 8600, maxW: 190, maxH: 76 },
  /** Small tiles in design option B; the tile scales it with --logo-k. */
  bay: { area: 3600, maxW: 104, maxH: 58 },
}

export function ClientLogo({
  logo,
  name,
  variant,
  className,
}: {
  logo: Img
  name: string
  variant: keyof typeof PRESET
  className?: string
}) {
  if (!logo) return <span className={`logo-fallback ${className || ''}`}>{name}</span>
  const p = PRESET[variant]
  const box = logoBox(logo.width, logo.height, p.area, p.maxW, p.maxH)
  return (
    <Image
      className={`logo-img ${className || ''}`}
      style={{ '--lw': box.w, '--lh': box.h } as CSSProperties}
      src={logo.url}
      alt={logo.alt || `${name} logo`}
      width={logo.width}
      height={logo.height}
      sizes={`${Math.ceil(box.w)}px`}
      // The marquee keeps moving, so its logos load up front (at low priority) instead of popping in
      // as they slide into view. Wall logos stay lazy.
      loading={variant === 'marquee' ? 'eager' : 'lazy'}
      fetchPriority={variant === 'marquee' ? 'low' : undefined}
      unoptimized={logo.url.endsWith('.svg')}
    />
  )
}
