/**
 * Writes the content in ./data.ts into the database through Payload's Local API.
 *
 * - seedContent(): fills an empty database (local dev, first deploy).
 * - updateContentV11(): one-off update for a database that already has content. It only adds or
 *   fills in what v1.1 introduced, and never deletes a client or overwrites text that was edited
 *   in the admin.
 */
import fs from 'fs'
import path from 'path'
import type { BasePayload, PayloadRequest } from 'payload'
import { SERVICES_DEFAULT, SERVICES_OLD_TITLES } from '../lib/servicesContent'
import { BASE_CLIENTS, CLIENTS, NEW_CLIENTS, QUOTES, WORKS, type SeedClient } from './data'

const seedDir = path.resolve(process.cwd(), 'seed')
type Ctx = { payload: BasePayload; req?: PayloadRequest }

async function upload({ payload, req }: Ctx, file: string, alt: string) {
  if (!fs.existsSync(file)) return undefined
  const existing = await payload.find({ collection: 'media', where: { filename: { equals: path.basename(file) } }, limit: 1, req })
  if (existing.docs[0]) return existing.docs[0].id
  const doc = await payload.create({ collection: 'media', data: { alt }, filePath: file, req })
  return doc.id
}

const logoFile = (c: SeedClient) => (c.file ? path.join(seedDir, 'logos', `${c.file}.png`) : '')
const coverFile = (cover: string) => path.join(seedDir, 'covers', `${cover}.jpg`)

async function createClient(ctx: Ctx, c: SeedClient) {
  const logo = c.file ? await upload(ctx, logoFile(c), `${c.name} logo`) : undefined
  await ctx.payload.create({
    collection: 'clients',
    req: ctx.req,
    data: {
      name: c.name,
      logo,
      logoOnDark: !!c.logoOnDark && !!logo,
      liveUrl: c.liveUrl || null,
      caseStudyUrl: c.caseStudyUrl || null,
      behanceUrl: c.behanceUrl || null,
      inMarquee: !!c.inMarquee && !!logo,
      archived: !!c.archived,
      published: true,
    },
  })
  ctx.payload.logger.info(`Client added: ${c.name}`)
}

/** Order keys that sort the same way in every database collation (digits only). */
const orderKey = (i: number) => (i < 10 ? `a${i}` : `a9${i - 9}`)

async function syncWorks(ctx: Ctx) {
  const { payload, req } = ctx
  for (const [i, w] of WORKS.entries()) {
    const thumbnail = await upload(ctx, coverFile(w.cover), `${w.name} website case study cover`)
    if (!thumbnail) {
      payload.logger.warn(`Cover missing for ${w.name}, skipped`)
      continue
    }
    const found = await payload.find({ collection: 'works', where: { name: { equals: w.name } }, limit: 1, depth: 0, req })
    const order = { _order: orderKey(i) } as Record<string, string>
    if (found.docs[0]) {
      // Keep the description and link as they are in the admin; only the cover and position change.
      await payload.update({ collection: 'works', id: found.docs[0].id, data: { thumbnail, ...order }, req })
      payload.logger.info(`Work cover updated: ${w.name}`)
    } else {
      await payload.create({ collection: 'works', data: { name: w.name, description: w.description, thumbnail, linkType: w.linkType, url: w.url, published: true, ...order }, req })
      payload.logger.info(`Work added: ${w.name}`)
    }
  }
}

export async function seedContent(ctx: Ctx) {
  const { payload, req } = ctx
  for (const c of CLIENTS) {
    const found = await payload.find({ collection: 'clients', where: { name: { equals: c.name } }, limit: 1, depth: 0, req })
    if (!found.docs.length) await createClient(ctx, c)
  }
  await syncWorks(ctx)
  for (const q of QUOTES) {
    const found = await payload.find({ collection: 'testimonials', where: { author: { equals: q.author } }, limit: 1, depth: 0, req })
    if (found.docs.length) continue
    await payload.create({ collection: 'testimonials', data: { ...q, type: 'text', source: 'Clutch', rating: 5, published: true }, req })
  }
  // Make sure the globals exist with their defaults.
  await payload.updateGlobal({ slug: 'page-content', data: {}, req })
  await payload.updateGlobal({ slug: 'site-settings', data: {}, req })
}

export async function updateContentV11(ctx: Ctx) {
  const { payload, req } = ctx
  const total = (await payload.count({ collection: 'clients', req })).totalDocs
  if (!total) {
    payload.logger.info('v1.1 content update: empty database, the seed will add everything')
    return
  }

  // 1. New clients. Existing ones (matched by name) are left exactly as they are.
  for (const c of NEW_CLIENTS) {
    const found = await payload.find({ collection: 'clients', where: { name: { equals: c.name } }, limit: 1, depth: 0, req })
    if (!found.docs.length) await createClient(ctx, c)
  }

  // 2. Behance case studies for clients already on the page, only where the field is still empty.
  for (const c of BASE_CLIENTS.filter((x) => x.behanceUrl)) {
    const found = await payload.find({ collection: 'clients', where: { name: { equals: c.name } }, limit: 1, depth: 0, req })
    const doc = found.docs[0]
    if (doc && !doc.behanceUrl) await payload.update({ collection: 'clients', id: doc.id, data: { behanceUrl: c.behanceUrl }, req })
  }

  // 3. Selected work: case-study covers instead of homepage screenshots, plus four new projects.
  await syncWorks(ctx)

  // 4. Services copy, only if it is still the original generic list.
  const content = await payload.findGlobal({ slug: 'page-content', depth: 0, req })
  const titles = (content.serviceGroups || []).map((g) => g.title)
  const untouched = titles.length === SERVICES_OLD_TITLES.length && titles.every((t, i) => t === SERVICES_OLD_TITLES[i])
  if (untouched) {
    await payload.updateGlobal({
      slug: 'page-content',
      data: { servicesTitle: SERVICES_DEFAULT.title, servicesSubtitle: SERVICES_DEFAULT.subtitle, serviceGroups: SERVICES_DEFAULT.groups },
      req,
    })
    payload.logger.info('Services copy updated')
  } else {
    payload.logger.info('Services copy was edited in the admin, left as it is')
  }
}
