import type { CollectionConfig } from 'payload'
import { loggedIn, publishedOrLoggedIn } from '../lib/access'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'

export const Works: CollectionConfig = {
  slug: 'works',
  labels: { singular: 'Project', plural: 'Selected work' },
  orderable: true,
  admin: {
    group: false,
    hideAPIURL: true,
    useAsTitle: 'name',
    defaultColumns: ['name', 'thumbnail', 'url', 'published'],
    listSearchableFields: ['name', 'description'],
    pagination: { defaultLimit: 25, limits: [10, 25, 50] },
    components: { Description: '@/components/admin/PageHead#WorksHead' },
  },
  access: { read: publishedOrLoggedIn, create: loggedIn, update: loggedIn, delete: loggedIn },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'description', label: 'Short description (optional)', type: 'textarea', admin: { description: 'Not shown on the page at the moment.' }, maxLength: 140 },
    { name: 'thumbnail', label: 'Cover picture', type: 'upload', relationTo: 'media', required: true, admin: { description: 'WebP, JPG or PNG, 4:3, about 1450 px wide or more.', components: { Cell: '@/components/admin/PictureCell#PictureCell' } } },
    {
      type: 'row',
      fields: [
        {
          name: 'linkType',
          label: 'Link text',
          type: 'select',
          defaultValue: 'live',
          admin: { isClearable: false },
          options: [
            { label: 'Visit site', value: 'live' },
            { label: 'Case study', value: 'case' },
            { label: 'Behance', value: 'behance' },
          ],
        },
        { name: 'url', type: 'text', label: 'Link', admin: { placeholder: 'https://', components: { Cell: '@/components/admin/Cells#LinksCell' } } },
      ],
    },
    { name: 'published', type: 'checkbox', label: 'On the page', defaultValue: true, admin: { components: { Cell: '@/components/admin/Cells#SwitchCell' } } },
  ],
}
