import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import type { Client, Media, PageContent, SiteSetting, Testimonial, Work } from '../payload-types'

export type Img = { url: string; width: number; height: number; alt: string } | null

export function img(m: number | Media | null | undefined, size?: 'thumb' | 'card' | 'large'): Img {
  if (!m || typeof m !== 'object' || !m.url) return null
  const s = size && m.sizes?.[size]
  let url = (s && s.url) || m.url
  // Same-origin media is served by Payload; keep it relative so next/image treats it as local.
  const origin = process.env.NEXT_PUBLIC_SERVER_URL
  if (origin && url.startsWith(origin)) url = url.slice(origin.length)
  const width = (s && s.width) || m.width || 1
  const height = (s && s.height) || m.height || 1
  return { url, width, height, alt: m.alt || '' }
}

export const getPageData = cache(async () => {
  const payload = await getPayload({ config })
  const [content, settings, clients, works, testimonials] = await Promise.all([
    payload.findGlobal({ slug: 'page-content', depth: 1 }) as Promise<PageContent>,
    payload.findGlobal({ slug: 'site-settings', depth: 1 }) as Promise<SiteSetting>,
    payload.find({ collection: 'clients', where: { published: { equals: true } }, sort: '_order', limit: 1000, depth: 1, pagination: false }),
    payload.find({ collection: 'works', where: { published: { equals: true } }, sort: '_order', limit: 12, depth: 1, pagination: false }),
    payload.find({ collection: 'testimonials', where: { published: { equals: true } }, sort: '_order', limit: 24, depth: 0, pagination: false }),
  ])
  return {
    content,
    settings,
    clients: clients.docs as Client[],
    works: works.docs as Work[],
    testimonials: testimonials.docs as Testimonial[],
  }
})

export type PageData = Awaited<ReturnType<typeof getPageData>>
