import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Clients } from './collections/Clients'
import { EnquiryFiles } from './collections/EnquiryFiles'
import { Leads } from './collections/Leads'
import { Media } from './collections/Media'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'
import { Works } from './collections/Works'
import { EmailSettings } from './globals/EmailSettings'
import { PageContent } from './globals/PageContent'
import { SiteSettings } from './globals/SiteSettings'
import { mailer } from './lib/mailer'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || ''

export default buildConfig({
  serverURL,
  admin: {
    user: Users.slug,
    avatar: 'default',
    dateFormat: 'd MMM yyyy, h:mm a',
    // Home is our own screen, so none of Payload's cards.
    dashboard: { defaultLayout: [], widgets: [] },
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · Dcastalia Real Estate',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/brand/dcastalia-icon.svg' }],
    },
    components: {
      graphics: {
        Logo: '@/components/admin/Logo#Logo',
        Icon: '@/components/admin/Icon#Icon',
      },
      beforeDashboard: ['@/components/admin/Home#Home'],
      beforeNavLinks: ['@/components/admin/SideNav#SideNav'],
    },
  },
  collections: [Clients, Works, Testimonials, Leads, EnquiryFiles, Media, Users],
  globals: [PageContent, SiteSettings, EmailSettings],
  editor: lexicalEditor(),
  i18n: { translations: { en: { general: { createNew: 'Add new', dashboard: 'Home', createdAt: 'Added', updatedAt: 'Changed', lastModified: 'Changed', creatingNewLabel: 'Fill in and save', noResultsFound: 'Nothing here', noResultsDescription: 'There is nothing yet, or nothing matches your search.' } } } },
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL || '' },
    // Local dev pushes schema automatically; production uses migrations (see /src/migrations)
    push: process.env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  email: mailer,
  sharp,
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true, 'enquiry-files': true },
      token: process.env.BLOB_READ_WRITE_TOKEN || '',
      clientUploads: true,
    }),
  ],
})
