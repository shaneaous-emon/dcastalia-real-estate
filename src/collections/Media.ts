import type { CollectionConfig } from 'payload'
import { loggedIn } from '../lib/access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Picture', plural: 'Pictures' },
  admin: { group: false, hideAPIURL: true, defaultColumns: ['filename', 'alt', 'updatedAt'], components: { Description: '@/components/admin/PageHead#MediaHead' } },
  access: { read: () => true, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [{ name: 'alt', type: 'text', label: 'What the picture shows', admin: { description: 'One short line. Google and screen readers use it.' } }],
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
