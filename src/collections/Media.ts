import type { CollectionConfig } from 'payload'
import { loggedIn } from '../lib/access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Settings', description: 'Logos, thumbnails and images used on the page.' },
  access: { read: () => true, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [{ name: 'alt', type: 'text', label: 'Alt text (for SEO and screen readers)' }],
  upload: {
    mimeTypes: ['image/*'],
    imageSizes: [
      { name: 'thumb', width: 480 },
      { name: 'card', width: 960 },
      { name: 'large', width: 1600 },
    ],
    adminThumbnail: 'thumb',
    focalPoint: true,
  },
}
