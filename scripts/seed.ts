/**
 * Seeds the database with the content from the approved v6 design:
 * clients (with logos exported from Figma), selected work, testimonials and an admin user.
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

// Order = order on the page. [name, logo file, inMarquee, archived]
const CLIENTS: [string, string, boolean, boolean][] = [
  ['Rupayan Housing Estate', 'rupayan-housing-estate', true, false],
  ['JCX Developments', 'jcx-developments', true, false],
  ['Shanta Holdings', 'shanta-holdings', true, false],
  ['Sanmar Properties', 'sanmar-properties', true, false],
  ['InnStar Limited', 'innstar-limited', true, false],
  ['Concord', 'concord', true, false],
  ['Sheltech', 'sheltech', true, false],
  ['Edison Real Estate', 'edison-real-estate', true, false],
  ['Assurance Developments', 'assurance-developments', true, false],
  ['bti', 'bti', true, true],
  ['Anwar Landmark', 'anwar-landmark', true, false],
  ['Ventura Properties', 'ventura-properties', true, false],
  ['Infinity Holdings', 'infinity-holdings', false, false],
  ['Credence Housing', 'credence-housing', true, true],
  ['Eastern Housing', 'eastern-housing', true, false],
  ['Rancon Real Estate', 'rancon-real-estate', true, false],
  ['Tropical Homes', 'tropical-homes', true, false],
  ['Mir Real Estate', 'mir-real-estate', true, false],
  ['JAMS Group', 'jams-group', true, false],
  ['Signature11', 'signature11', false, false],
  ['Rupayan City', 'rupayan-city', false, false],
  ['Amin Mohammad Foundation', 'amin-mohammad-foundation', false, false],
  ['ANZ Properties', 'anz-properties', false, false],
  ['Bhaiya Housing', 'bhaiya-housing', false, false],
  ['Swadesh Properties', 'swadesh-properties', false, false],
  ['Unimass Property Solutions', 'unimass-property-solutions', false, false],
  ['Asian Town Development', 'asian-town-development', false, false],
  ['Akter Properties', 'akter-properties', false, false],
  ['Nandan Kanon', 'nandan-kanon', false, false],
  ['GLG Properties', 'glg-properties', false, false],
  ['Lanco Developments', 'lanco-developments', false, false],
  ['Besthome Properties', 'besthome-properties', false, false],
  ['Basic Builders', 'basic-builders', false, false],
  ['AWR Real Estate', 'awr-real-estate', false, false],
  ['Green Land Development', 'green-land-development', false, false],
]

const WORKS: [string, string, string, 'live' | 'case'][] = [
  ['Infinity Holdings', 'Luxury residential flagship and curated project showcase', 'infinity-holdings', 'live'],
  ['InnStar Limited', 'Architectural digital experience and interactive buyer journey', 'innstar-limited', 'live'],
  ['Rupayan Housing Estate', 'Project catalogue with filters, location map and lead capture', 'rupayan-housing-estate', 'live'],
  ['Signature11', 'Brand-led website for a boutique luxury developer', 'signature11', 'live'],
  ['JCX Developments', 'Ongoing, upcoming and completed projects in one place', 'jcx-developments', 'case'],
  ['Sanmar Properties', 'Lifestyle developer website with project and amenity maps', 'sanmar-properties', 'live'],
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

  for (const [name, file, inMarquee, archived] of CLIENTS) {
    const found = await payload.find({ collection: 'clients', where: { name: { equals: name } }, limit: 1 })
    if (found.docs.length) continue
    const logo = await upload(path.join(root, 'logos', `${file}.png`), `${name} logo`)
    await payload.create({ collection: 'clients', data: { name, logo, inMarquee, archived, published: true } })
    payload.logger.info(`Client: ${name}`)
  }

  for (const [name, description, file, linkType] of WORKS) {
    const found = await payload.find({ collection: 'works', where: { name: { equals: name } }, limit: 1 })
    if (found.docs.length) continue
    const thumbnail = await upload(path.join(root, 'thumbs', `${file}.jpg`), `${name} website`)
    if (!thumbnail) continue
    await payload.create({ collection: 'works', data: { name, description, thumbnail, linkType, published: true } })
    payload.logger.info(`Work: ${name}`)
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
