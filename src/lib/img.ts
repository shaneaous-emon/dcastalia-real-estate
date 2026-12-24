import images from './images.json'
import type { Media } from '../payload-types'

export type Img = { url: string; width: number; height: number; alt: string; srcSet?: string } | null

const READY = images as unknown as Record<string, { bytes: number; size: [number, number]; stem: string; widths: number[] }>

/** Same-origin media is served by Payload; keep the address relative. */
function local(url: string) {
  const origin = process.env.NEXT_PUBLIC_SERVER_URL
  return origin && url.startsWith(origin) ? url.slice(origin.length) : url
}

/**
 * Address and sizes of an image. Files that ship with the site use the ready-made ones in public/img
 * (scripts/build-images.mjs). Anything uploaded in the admin uses the sizes Payload made on upload.
 * Neither goes through Vercel's image service.
 */
export function img(m: number | Media | null | undefined): Img {
  if (!m || typeof m !== 'object' || !m.url) return null
  const base = { width: m.width || 1, height: m.height || 1, alt: m.alt || '' }
  const ready = m.filename ? READY[m.filename] : undefined
  // Payload saves a WebP again on upload, so its byte size changes; compare the picture size there.
  const same = ready && (m.filename!.endsWith('.webp') ? ready.size[0] === m.width && ready.size[1] === m.height : ready.bytes === m.filesize)
  if (ready && same) {
    const at = (w: number) => `/img/${ready.stem}-${w}.webp`
    return { ...base, url: at(ready.widths.find((w) => w >= 640) || ready.widths[ready.widths.length - 1]), srcSet: ready.widths.length > 1 ? ready.widths.map((w) => `${at(w)} ${w}w`).join(', ') : undefined }
  }
  const sizes = [m.sizes?.thumb, m.sizes?.card, m.sizes?.large].flatMap((s) => (s?.url && s.width ? [{ url: local(s.url), w: s.width }] : []))
  if (!sizes.length) return { ...base, url: local(m.url) }
  return { ...base, url: sizes[Math.min(1, sizes.length - 1)].url, srcSet: sizes.map((s) => `${s.url} ${s.w}w`).join(', ') }
}
