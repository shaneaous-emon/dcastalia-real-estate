import type { CollectionConfig } from 'payload'
import { loggedIn, publishedOrLoggedIn } from '../lib/access'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: 'Review', plural: 'Reviews' },
  orderable: true,
  admin: {
    group: false,
    hideAPIURL: true,
    useAsTitle: 'author',
    defaultColumns: ['author', 'company', 'quote', 'published'],
    listSearchableFields: ['author', 'company', 'quote'],
    components: { Description: '@/components/admin/PageHead#ReviewsHead' },
  },
  access: { read: publishedOrLoggedIn, create: loggedIn, update: loggedIn, delete: loggedIn },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'text',
      // Video reviews are not on the page yet, so the choice stays out of the way.
      admin: { hidden: true },
      options: [
        { label: 'Text quote', value: 'text' },
        { label: 'Video (coming soon)', value: 'video' },
      ],
    },
    { name: 'quote', label: 'Review', type: 'textarea', required: true, admin: { description: 'Word for word, as the client wrote it.', rows: 4 } },
    { name: 'video', type: 'text', label: 'Video URL', admin: { condition: (_, s) => s?.type === 'video' } },
    { type: 'row', fields: [{ name: 'author', label: 'Name', type: 'text', required: true }, { name: 'role', label: 'Position', type: 'text' }] },
    { type: 'row', fields: [{ name: 'company', type: 'text' }, { name: 'source', label: 'Where the review is from', type: 'text', defaultValue: 'Clutch' }] },
    { name: 'rating', label: 'Stars', type: 'number', min: 1, max: 5, defaultValue: 5 },
    { name: 'published', type: 'checkbox', label: 'On the page', defaultValue: true, admin: { components: { Cell: '@/components/admin/Cells#SwitchCell' } } },
  ],
}
