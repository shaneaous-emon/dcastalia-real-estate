import type { CollectionConfig } from 'payload'
import { loggedIn, publishedOrLoggedIn } from '../lib/access'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'

export const Works: CollectionConfig = {
  slug: 'works',
  labels: { singular: 'Selected work', plural: 'Selected work' },
  orderable: true,
  admin: {
    group: 'Content',
    useAsTitle: 'name',
    defaultColumns: ['name', 'thumbnail', 'linkType', 'url', 'published'],
    listSearchableFields: ['name', 'description'],
    pagination: { defaultLimit: 25, limits: [10, 25, 50] },
    description: 'Featured projects in "Digital flagships". Drag rows by the handle to change the live serial order.',
    components: { beforeListTable: ['@/components/admin/WorksTools#WorksTools'] },
  },
  access: { read: publishedOrLoggedIn, create: loggedIn, update: loggedIn, delete: loggedIn },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'description', type: 'textarea', required: true, admin: { description: 'One short line.' }, maxLength: 140 },
    { name: 'thumbnail', type: 'upload', relationTo: 'media', required: true, admin: { description: 'Case-study style cover (a designed mockup, not a plain homepage screenshot). 4:3, at least 1600px wide.' } },
    {
      type: 'row',
      fields: [
        {
          name: 'linkType',
          type: 'select',
          defaultValue: 'live',
          options: [
            { label: 'Visit site', value: 'live' },
            { label: 'Case study', value: 'case' },
            { label: 'Behance', value: 'behance' },
          ],
        },
        { name: 'url', type: 'text', label: 'Link', admin: { placeholder: 'https://' } },
      ],
    },
    { name: 'published', type: 'checkbox', label: 'Show on page', defaultValue: true },
  ],
}
