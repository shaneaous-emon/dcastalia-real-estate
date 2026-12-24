import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import type { Client, PageContent, SiteSetting, Testimonial, Work } from '../payload-types'

export { img, type Img } from './img'

export const getPageData = cache(async () => {
  const payload = await getPayload({ config })
  const [content, settings, clients, works, testimonials] = await Promise.all([
    payload.findGlobal({ slug: 'page-content', depth: 1 }) as Promise<PageContent>,
    payload.findGlobal({ slug: 'site-settings', depth: 1 }) as Promise<SiteSetting>,
    payload.find({ collection: 'clients', where: { published: { equals: true } }, sort: '_order', limit: 1000, depth: 1, pagination: false }),
    payload.find({ collection: 'works', where: { published: { equals: true } }, sort: '_order', limit: 50, depth: 1, pagination: false }),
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
