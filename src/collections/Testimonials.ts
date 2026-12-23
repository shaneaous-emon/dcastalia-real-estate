import type { CollectionConfig } from 'payload'
import { loggedIn, publishedOrLoggedIn } from '../lib/access'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  orderable: true,
  admin: {
    group: 'Content',
    useAsTitle: 'author',
    defaultColumns: ['author', 'company', 'type', 'published'],
    description: 'Client reviews in the "Rated 4.9" slider. Drag rows to change the order.',
  },
  access: { read: publishedOrLoggedIn, create: loggedIn, update: loggedIn, delete: loggedIn },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'text',
      options: [
        { label: 'Text quote', value: 'text' },
        { label: 'Video (coming soon)', value: 'video' },
      ],
    },
    { name: 'quote', type: 'textarea', required: true },
    { name: 'video', type: 'text', label: 'Video URL', admin: { condition: (_, s) => s?.type === 'video' } },
    { type: 'row', fields: [{ name: 'author', type: 'text', required: true }, { name: 'role', type: 'text' }] },
    { type: 'row', fields: [{ name: 'company', type: 'text' }, { name: 'source', type: 'text', defaultValue: 'Clutch', admin: { description: 'e.g. Clutch, Google' } }] },
    { name: 'rating', type: 'number', min: 1, max: 5, defaultValue: 5 },
    { name: 'published', type: 'checkbox', label: 'Show on page', defaultValue: true },
  ],
}
