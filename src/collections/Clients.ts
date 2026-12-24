import type { CollectionConfig } from 'payload'
import { loggedIn, publishedOrLoggedIn } from '../lib/access'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'

const url = (name: string, label: string, description?: string) => ({
  name,
  label,
  type: 'text' as const,
  admin: { description, placeholder: 'https://' },
  validate: (v: string | null | undefined) =>
    !v || /^https?:\/\/\S+\.\S+/.test(v) ? true : 'Enter a full link starting with https://',
})

export const Clients: CollectionConfig = {
  slug: 'clients',
  labels: { singular: 'Client', plural: 'Clients' },
  orderable: true,
  admin: {
    group: false,
    hideAPIURL: true,
    useAsTitle: 'name',
    defaultColumns: ['name', 'logo', 'links', 'inMarquee', 'published'],
    listSearchableFields: ['name'],
    pagination: { defaultLimit: 50, limits: [25, 50, 100, 200] },
    components: { Description: '@/components/admin/PageHead#ClientsHead', beforeListTable: ['@/components/admin/ClientTools#ClientTools'] },
  },
  access: { read: publishedOrLoggedIn, create: loggedIn, update: loggedIn, delete: loggedIn },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'logo', type: 'upload', relationTo: 'media', admin: { description: 'In its original colours. SVG or a PNG without background works best.', components: { Cell: '@/components/admin/PictureCell#PictureCell' } } },
    { name: 'links', label: 'Links', type: 'ui', admin: { components: { Field: '@/components/admin/SectionNote#Nothing', Cell: '@/components/admin/Cells#LinksCell' } } },
    {
      type: 'row',
      fields: [url('liveUrl', 'Live website'), url('caseStudyUrl', 'Case study'), url('behanceUrl', 'Behance')],
    },
    {
      name: 'archived',
      type: 'checkbox',
      label: 'The site is no longer live (shows "Archive")',
      defaultValue: false,
    },
    {
      type: 'row',
      fields: [
        { name: 'inMarquee', type: 'checkbox', label: 'In the logo strip', defaultValue: false, admin: { components: { Cell: '@/components/admin/Cells#SwitchCell' } } },
        { name: 'published', type: 'checkbox', label: 'On the page', defaultValue: true, admin: { components: { Cell: '@/components/admin/Cells#SwitchCell' } } },
      ],
    },
  ],
}
