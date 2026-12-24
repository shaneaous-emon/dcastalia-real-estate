/**
 * Writes the content in ./data.ts into the database through Payload's Local API.
 *
 * - seedContent(): fills an empty database (local dev, first deploy).
 * - updateContent(): one-off update for a database that already has content. It puts the clients
 *   in the agreed sequence with the logos from the Figma branding file, swaps the Selected work
 *   screenshots for case-study covers, and shortens the services copy. It never deletes a client
 *   and never overwrites a link or text that was edited in the admin.
 *
 * After it has run, everything stays editable in the admin: drag rows to change any sequence.
 */
import fs from 'fs'
import path from 'path'
import type { BasePayload, PayloadRequest } from 'payload'
import { SERVICES_DEFAULT, SERVICES_OLD_TITLES, WORK_SUBTITLE } from '../lib/servicesContent'
import { CLIENTS, QUOTES, RETIRED_LIVE_LINKS, WORKS, WORKS_HELD_BACK, type SeedClient } from './data'

const seedDir = path.resolve(process.cwd(), 'seed')
type Ctx = { payload: BasePayload; req?: PayloadRequest }

async function upload({ payload, req }: Ctx, file: string, alt: string) {
  if (!fs.existsSync(file)) return undefined
  const existing = await payload.find({ collection: 'media', where: { filename: { equals: path.basename(file) } }, limit: 1, req })
  if (existing.docs[0]) return existing.docs[0].id
  const doc = await payload.create({ collection: 'media', data: { alt }, filePath: file, req })
  return doc.id
}

const logoFile = (c: SeedClient) => path.join(seedDir, 'logos', `${c.file}.png`)
const coverFile = (cover: string) => path.join(seedDir, 'covers', cover)

/**
 * Position keys for Payload's drag-and-drop order. Digits only and equal length, so they sort the
 * same way in every database collation, and the admin can still insert between them later.
 */
function orderKey(i: number) {
  if (i > 99) throw new Error('orderKey supports up to 100 rows')
  return { _order: `b${String(i).padStart(2, '0')}` } as Record<string, string>
}

async function syncClients(ctx: Ctx) {
  const { payload, req } = ctx
  const listed = new Set<number | string>()
  for (const [i, c] of CLIENTS.entries()) {
    const logo = await upload(ctx, logoFile(c), `${c.name} logo`)
    if (!logo) payload.logger.warn(`Logo missing for ${c.name}`)
    const found = await payload.find({ collection: 'clients', where: { name: { equals: c.name } }, limit: 1, depth: 0, req })
    const doc = found.docs[0]
    if (doc) {
      // Sequence, logo and marquee follow the agreed list. Links are filled where still empty, and
      // the retired live links come off.
      await payload.update({
        collection: 'clients',
        id: doc.id,
        req,
        data: {
          ...(logo ? { logo } : {}),
          inMarquee: !!c.inMarquee,
          liveUrl: (doc.liveUrl && !RETIRED_LIVE_LINKS.includes(doc.liveUrl) ? doc.liveUrl : c.liveUrl) || null,
          caseStudyUrl: doc.caseStudyUrl || c.caseStudyUrl || null,
          behanceUrl: doc.behanceUrl || c.behanceUrl || null,
          ...orderKey(i),
        },
      })
      listed.add(doc.id)
    } else {
      const created = await payload.create({
        collection: 'clients',
        req,
        data: {
          name: c.name,
          logo,
          liveUrl: c.liveUrl || null,
          caseStudyUrl: c.caseStudyUrl || null,
          behanceUrl: c.behanceUrl || null,
          inMarquee: !!c.inMarquee,
          archived: !!c.archived,
          published: true,
          ...orderKey(i),
        },
      })
      listed.add(created.id)
      payload.logger.info(`Client added: ${c.name}`)
    }
  }
  // Anything else already in the admin keeps its place after the agreed sequence.
  const all = await payload.find({ collection: 'clients', sort: '_order', limit: 500, depth: 0, pagination: false, req })
  let next = CLIENTS.length
  for (const doc of all.docs) {
    if (listed.has(doc.id)) continue
    await payload.update({ collection: 'clients', id: doc.id, data: orderKey(next++), req })
  }
}

async function syncWorks(ctx: Ctx) {
  const { payload, req } = ctx
  const listed = new Set<number | string>()
  for (const [i, w] of WORKS.entries()) {
    const thumbnail = await upload(ctx, coverFile(w.cover), `${w.name} website case study cover`)
    if (!thumbnail) {
      payload.logger.warn(`Cover missing for ${w.name}, skipped`)
      continue
    }
    const found = await payload.find({ collection: 'works', where: { name: { equals: w.name } }, limit: 1, depth: 0, req })
    if (found.docs[0]) {
      // Keep the description and link as they are in the admin; only the cover and position change.
      await payload.update({ collection: 'works', id: found.docs[0].id, data: { thumbnail, published: true, ...orderKey(i) }, req })
      listed.add(found.docs[0].id)
    } else {
      const created = await payload.create({ collection: 'works', data: { name: w.name, description: w.description, thumbnail, linkType: w.linkType, url: w.url, published: true, ...orderKey(i) }, req })
      listed.add(created.id)
      payload.logger.info(`Work added: ${w.name}`)
    }
  }
  // Other projects already in the admin come after the list; the ones held back are unpublished, not deleted.
  const all = await payload.find({ collection: 'works', sort: '_order', limit: 200, depth: 0, pagination: false, req })
  let next = WORKS.length
  for (const doc of all.docs) {
    if (listed.has(doc.id)) continue
    const held = WORKS_HELD_BACK.includes(doc.name)
    await payload.update({ collection: 'works', id: doc.id, data: { ...(held ? { published: false } : {}), ...orderKey(next++) }, req })
  }
}

const OLD_WORK_SUBTITLE = 'A look at recent engagements spanning luxury residential websites, interactive maps, and integrated buyer platforms.'

/** v2.1: the agreed 20 projects in order, all visible at once in the compact grid. */
export async function updateWorks(ctx: Ctx) {
  const { payload, req } = ctx
  const total = (await payload.count({ collection: 'works', req })).totalDocs
  if (!total) return
  await syncWorks(ctx)
  const content = await payload.findGlobal({ slug: 'page-content', depth: 0, req })
  await payload.updateGlobal({
    slug: 'page-content',
    data: {
      worksDesktopInitial: WORKS.length,
      worksMobileInitial: WORKS.length,
      ...(content.workSubtitle === OLD_WORK_SUBTITLE ? { workSubtitle: WORK_SUBTITLE } : {}),
    },
    req,
  })
}

/** Adds the reviews that are not there yet and puts the listed ones in order. Nothing is removed or reworded. */
async function syncTestimonials({ payload, req }: Ctx) {
  const listed = new Set<number | string>()
  for (const [i, q] of QUOTES.entries()) {
    const found = await payload.find({ collection: 'testimonials', where: { author: { equals: q.author } }, limit: 1, depth: 0, req })
    if (found.docs[0]) {
      await payload.update({ collection: 'testimonials', id: found.docs[0].id, data: orderKey(i), req })
      listed.add(found.docs[0].id)
    } else {
      const created = await payload.create({ collection: 'testimonials', data: { ...q, type: 'text', source: 'Clutch', rating: 5, published: true, ...orderKey(i) }, req })
      listed.add(created.id)
      payload.logger.info(`Review added: ${q.author}, ${q.company}`)
    }
  }
  const all = await payload.find({ collection: 'testimonials', sort: '_order', limit: 200, depth: 0, pagination: false, req })
  let next = QUOTES.length
  for (const doc of all.docs) if (!listed.has(doc.id)) await payload.update({ collection: 'testimonials', id: doc.id, data: orderKey(next++), req })
}

export async function seedContent(ctx: Ctx) {
  const { payload, req } = ctx
  await syncClients(ctx)
  await syncWorks(ctx)
  await syncTestimonials(ctx)
  // Make sure the globals exist with their defaults.
  await payload.updateGlobal({ slug: 'page-content', data: {}, req })
  await payload.updateGlobal({ slug: 'site-settings', data: {}, req })
}

export async function updateContent(ctx: Ctx) {
  const { payload, req } = ctx
  const total = (await payload.count({ collection: 'clients', req })).totalDocs
  if (!total) {
    payload.logger.info('Content update: empty database, the seed will add everything')
    return
  }
  await syncClients(ctx)
  await syncWorks(ctx)

  // Services copy, only if it is still the original generic list.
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

/** v2.2: ten more Clutch reviews for the slider, and the Fortress cover with the site's opening screen. */
export async function updateV22(ctx: Ctx) {
  const { payload, req } = ctx
  const total = (await payload.count({ collection: 'clients', req })).totalDocs
  if (!total) return
  await syncTestimonials(ctx)
  const fortress = WORKS.find((w) => w.name === 'Fortress Developments')
  const found = await payload.find({ collection: 'works', where: { name: { equals: 'Fortress Developments' } }, limit: 1, depth: 1, req })
  const work = found.docs[0]
  const current = work && typeof work.thumbnail === 'object' ? work.thumbnail?.filename : null
  // Only where the earlier cover is still in place, so a cover chosen in the admin stays.
  if (fortress && work && (!current || current === 'cover-fortress-developments-v4.jpg')) {
    const thumbnail = await upload(ctx, coverFile(fortress.cover), `${fortress.name} website case study cover`)
    if (thumbnail) await payload.update({ collection: 'works', id: work.id, data: { thumbnail }, req })
  }
}

/**
 * v2.2: phones show Selected work as the agreed two-column grid. The live admin still had the old
 * "one row, swipe sideways" choice from v1.0. It can be switched back in the admin at any time.
 */
export async function useMobileGrid({ payload, req }: Ctx) {
  const content = await payload.findGlobal({ slug: 'page-content', depth: 0, req })
  if (content.worksMobileLayout === 'slider') await payload.updateGlobal({ slug: 'page-content', data: { worksMobileLayout: 'stack' }, req })
}

/** v2.7: the covers the user supplied as WebP for all 20 projects. Only the picture changes. */
export async function updateV27(ctx: Ctx) {
  const { payload, req } = ctx
  for (const w of WORKS) {
    const found = await payload.find({ collection: 'works', where: { name: { equals: w.name } }, limit: 1, depth: 0, req })
    if (!found.docs[0]) continue
    const thumbnail = await upload(ctx, coverFile(w.cover), `${w.name} website case study cover`)
    if (!thumbnail) throw new Error(`Cover missing: ${w.cover}`)
    await payload.update({ collection: 'works', id: found.docs[0].id, data: { thumbnail }, req })
  }
}
