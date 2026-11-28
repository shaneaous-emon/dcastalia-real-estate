/**
 * Seeds the database with the content from the approved v6 design:
 * clients (with logos exported from Figma & verified live/case study URLs),
 * selected work (with real homepage screenshots), testimonials and an admin user.
 * Safe to re-run: existing records (matched by name) are left alone.
 *
 *   pnpm seed                       # uses DATABASE_URL from .env
 *   SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... pnpm seed
 */
import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const root = path.resolve(import.meta.dirname, '..', 'seed')

export type SeedClient = {
  name: string
  file: string
  inMarquee: boolean
  archived: boolean
  liveUrl?: string
  caseStudyUrl?: string
  behanceUrl?: string
}

// Order = order on the page. Every URL verified via HTTP 200 + dcastalia.com sitemap.
export const CLIENTS: SeedClient[] = [
  { name: 'Rupayan Housing Estate', file: 'rupayan-housing-estate', inMarquee: true, archived: false, liveUrl: 'https://rupayanhousingestateltd.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/rupayan-housing-estate-limited' },
  { name: 'JCX Developments', file: 'jcx-developments', inMarquee: true, archived: false, liveUrl: 'https://jcxbd.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/jcx-development-limited' },
  { name: 'Shanta Holdings', file: 'shanta-holdings', inMarquee: true, archived: false, liveUrl: 'https://shantaholdings.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/shanta-holdings-website' },
  { name: 'Sanmar Properties', file: 'sanmar-properties', inMarquee: true, archived: false, liveUrl: 'https://mysanmar.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/sanmar-properties-website' },
  { name: 'InnStar Limited', file: 'innstar-limited', inMarquee: true, archived: false, liveUrl: 'https://www.innstarbd.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/innstar-limited' },
  { name: 'Concord', file: 'concord', inMarquee: true, archived: false, liveUrl: 'https://concordrealestatebd.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/concord-real-estate' },
  { name: 'Sheltech', file: 'sheltech', inMarquee: true, archived: false, liveUrl: 'https://www.sheltech-bd.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/sheltech-limited' },
  { name: 'Edison Real Estate', file: 'edison-real-estate', inMarquee: true, archived: false, liveUrl: 'https://edisonrealestatebd.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/edison-real-estate-website' },
  { name: 'Assurance Developments', file: 'assurance-developments', inMarquee: true, archived: false, liveUrl: 'https://www.assurance.com.bd/', caseStudyUrl: 'https://dcastalia.com/case-studies/assurance-developments' },
  { name: 'bti', file: 'bti', inMarquee: true, archived: true, caseStudyUrl: 'https://dcastalia.com/case-studies/bti-lead-management-portal' },
  { name: 'Anwar Landmark', file: 'anwar-landmark', inMarquee: true, archived: false, liveUrl: 'https://anwarlandmark.com/' },
  { name: 'Ventura Properties', file: 'ventura-properties', inMarquee: true, archived: false, liveUrl: 'https://www.venturabd.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/ventura-properties' },
  { name: 'Infinity Holdings', file: 'infinity-holdings', inMarquee: true, archived: false, liveUrl: 'https://infinityholdingsbd.com/' },
  { name: 'Credence Housing', file: 'credence-housing', inMarquee: true, archived: false, liveUrl: 'https://www.credencehousingltd.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/credence-housing-limited' },
  { name: 'Eastern Housing', file: 'eastern-housing', inMarquee: true, archived: false, liveUrl: 'https://easternhousing.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/eastern-housing-limited' },
  { name: 'Rancon Real Estate', file: 'rancon-real-estate', inMarquee: true, archived: false, liveUrl: 'https://rrelbd.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/rancon-real-estate-website' },
  { name: 'Tropical Homes', file: 'tropical-homes', inMarquee: true, archived: false, liveUrl: 'https://www.tropicalhomesltd.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/tropical-homes' },
  { name: 'Mir Real Estate', file: 'mir-real-estate', inMarquee: true, archived: false, liveUrl: 'https://www.mirrealestate.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/mir-real-estate-limited' },
  { name: 'JAMS Group', file: 'jams-group', inMarquee: true, archived: false, liveUrl: 'https://jamsgroup.org/', caseStudyUrl: 'https://dcastalia.com/case-studies/jams-group-website' },
  { name: 'Signature11', file: 'signature11', inMarquee: false, archived: false, liveUrl: 'https://signature11.com/' },
  { name: 'Rupayan City', file: 'rupayan-city', inMarquee: false, archived: false, liveUrl: 'https://rupayancity.com/' },
  { name: 'Amin Mohammad Foundation', file: 'amin-mohammad-foundation', inMarquee: false, archived: false, liveUrl: 'https://www.amflbd.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/amin-mohammad-foundation' },
  { name: 'ANZ Properties', file: 'anz-properties', inMarquee: false, archived: false, liveUrl: 'https://www.anzproperties.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/anz-properties' },
  { name: 'Bhaiya Housing', file: 'bhaiya-housing', inMarquee: false, archived: false, liveUrl: 'https://bhaiyahousing.com/' },
  { name: 'Swadesh Properties', file: 'swadesh-properties', inMarquee: false, archived: false, liveUrl: 'https://www.swadeshproperties.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/swadesh-properties' },
  { name: 'Unimass Property Solutions', file: 'unimass-property-solutions', inMarquee: false, archived: false, liveUrl: 'https://ups-bd.com/' },
  { name: 'Asian Town Development', file: 'asian-town-development', inMarquee: false, archived: false, liveUrl: 'https://asiantown.com.bd/' },
  { name: 'Akter Properties', file: 'akter-properties', inMarquee: false, archived: false, liveUrl: 'https://akterproperties.com/', caseStudyUrl: 'https://dcastalia.com/case-studies/akter-properties' },
  { name: 'Nandan Kanon', file: 'nandan-kanon', inMarquee: false, archived: false, liveUrl: 'https://www.nandankanon.com/' },
  { name: 'GLG Properties', file: 'glg-properties', inMarquee: false, archived: false, liveUrl: 'https://glgassets.com/' },
  { name: 'Lanco Developments', file: 'lanco-developments', inMarquee: false, archived: true },
  { name: 'Besthome Properties', file: 'besthome-properties', inMarquee: false, archived: false, liveUrl: 'https://www.besthomepropertiesltd.com/' },
  { name: 'Basic Builders', file: 'basic-builders', inMarquee: false, archived: false, liveUrl: 'https://basicbuildersltd.com/' },
  { name: 'AWR Real Estate', file: 'awr-real-estate', inMarquee: false, archived: false, liveUrl: 'https://awr-developments.com.bd/' },
  { name: 'Green Land Development', file: 'green-land-development', inMarquee: false, archived: false, liveUrl: 'https://greenlanddevelopment.com.bd/' },
]

export type SeedWork = {
  name: string
  description: string
  file: string
  linkType: 'live' | 'case' | 'behance'
  url: string
}

export const WORKS: SeedWork[] = [
  { name: 'Infinity Holdings', description: 'Luxury residential flagship and curated project showcase', file: 'infinity-holdings', linkType: 'live', url: 'https://infinityholdingsbd.com/' },
  { name: 'InnStar Limited', description: 'Architectural digital experience and interactive buyer journey', file: 'innstar-limited', linkType: 'live', url: 'https://www.innstarbd.com/' },
  { name: 'Rupayan Housing Estate', description: 'Project catalogue with filters, location map and lead capture', file: 'rupayan-housing-estate', linkType: 'live', url: 'https://rupayanhousingestateltd.com/' },
  { name: 'Signature11', description: 'Brand-led website for a boutique luxury developer', file: 'signature11', linkType: 'live', url: 'https://signature11.com/' },
  { name: 'JCX Developments', description: 'Ongoing, upcoming and completed projects in one place', file: 'jcx-developments', linkType: 'case', url: 'https://dcastalia.com/case-studies/jcx-development-limited' },
  { name: 'Sanmar Properties', description: 'Lifestyle developer website with project and amenity maps', file: 'sanmar-properties', linkType: 'live', url: 'https://mysanmar.com/' },
  { name: 'Edison Real Estate', description: 'Modern residential and commercial property showcase with quick search', file: 'edison-real-estate', linkType: 'live', url: 'https://edisonrealestatebd.com/' },
  { name: 'Anwar Landmark', description: 'Flagship developer portal for residential, commercial and landowner journeys', file: 'anwar-landmark', linkType: 'live', url: 'https://anwarlandmark.com/' },
]

const QUOTES = [
  { quote: 'The degree of professionalism in their project management style was outstanding.', author: 'Rahmanur Rashid Hillol', role: 'Senior Marketing Executive', company: 'Rangs Properties' },
  { quote: 'Dcastalia Limited was very engaging, and each member demonstrated great expertise in their respective area.', author: 'Rafid Khan', role: 'Director', company: 'Assurance Developments' },
  { quote: 'They provided consistent performance with their projects through the years, which was highly appreciated.', author: 'Md. Rafiuzzaman', role: 'Sr. Executive', company: 'Credence Housing' },
]

async function main() {
  const payload = await getPayload({ config })

  const upload = async (file: string, alt: string) => {
    if (!fs.existsSync(file)) return undefined
    const existing = await payload.find({ collection: 'media', where: { filename: { equals: path.basename(file) } }, limit: 1 })
    if (existing.docs[0]) return existing.docs[0].id
    const doc = await payload.create({ collection: 'media', data: { alt }, filePath: file })
    return doc.id
  }

  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (email && password) {
    const u = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
    if (!u.docs.length) {
      await payload.create({ collection: 'users', data: { email, password, name: process.env.SEED_ADMIN_NAME || 'Admin' } })
      payload.logger.info(`Created admin ${email}`)
    }
  }

  // Content is only seeded into an empty database, so clients deleted in the admin never come back.
  const hasContent = (await payload.count({ collection: 'clients' })).totalDocs > 0
  if (hasContent) {
    payload.logger.info('Database already has content, skipping content seed')
    process.exit(0)
  }

  for (const c of CLIENTS) {
    const found = await payload.find({ collection: 'clients', where: { name: { equals: c.name } }, limit: 1 })
    if (found.docs.length) continue
    const logo = await upload(path.join(root, 'logos', `${c.file}.png`), `${c.name} logo`)
    await payload.create({
      collection: 'clients',
      data: {
        name: c.name,
        logo,
        liveUrl: c.liveUrl || null,
        caseStudyUrl: c.caseStudyUrl || null,
        behanceUrl: c.behanceUrl || null,
        inMarquee: c.inMarquee,
        archived: c.archived,
        published: true,
      },
    })
    payload.logger.info(`Client: ${c.name}`)
  }

  for (const w of WORKS) {
    const found = await payload.find({ collection: 'works', where: { name: { equals: w.name } }, limit: 1 })
    if (found.docs.length) continue
    const thumbnail = await upload(path.join(root, 'thumbs', `${w.file}.jpg`), `${w.name} website`)
    if (!thumbnail) continue
    await payload.create({
      collection: 'works',
      data: { name: w.name, description: w.description, thumbnail, linkType: w.linkType, url: w.url, published: true },
    })
    payload.logger.info(`Work: ${w.name}`)
  }

  for (const q of QUOTES) {
    const found = await payload.find({ collection: 'testimonials', where: { author: { equals: q.author } }, limit: 1 })
    if (found.docs.length) continue
    await payload.create({ collection: 'testimonials', data: { ...q, type: 'text', source: 'Clutch', rating: 5, published: true } })
  }

  // Make sure the globals exist with their defaults.
  await payload.updateGlobal({ slug: 'page-content', data: {} })
  await payload.updateGlobal({ slug: 'site-settings', data: {} })

  payload.logger.info('Seed complete')
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
