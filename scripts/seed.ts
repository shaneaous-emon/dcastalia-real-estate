/**
 * Seeds an empty database with the starter content in src/content/data.ts:
 * clients (logos, verified links), selected work (case-study covers), testimonials and an admin user.
 * Content is only seeded into an empty database, so clients deleted in the admin never come back.
 *
 *   pnpm seed                       # uses DATABASE_URL from .env
 *   SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... pnpm seed
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import { seedContent } from '../src/content/sync'
import config from '../src/payload.config'

async function main() {
  const payload = await getPayload({ config })

  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (email && password) {
    const u = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
    if (!u.docs.length) {
      await payload.create({ collection: 'users', data: { email, password, name: process.env.SEED_ADMIN_NAME || 'Admin' } })
      payload.logger.info(`Created admin ${email}`)
    }
  }

  const hasContent = (await payload.count({ collection: 'clients' })).totalDocs > 0
  if (hasContent) {
    payload.logger.info('Database already has content, skipping content seed')
    process.exit(0)
  }

  await seedContent({ payload })
  payload.logger.info('Seed complete')
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
