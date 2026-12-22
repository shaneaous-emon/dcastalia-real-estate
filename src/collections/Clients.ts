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
    group: 'Content',
    useAsTitle: 'name',
    defaultColumns: ['name', 'logo', 'liveUrl', 'caseStudyUrl', 'behanceUrl', 'inMarquee', 'published'],
    listSearchableFields: ['name'],
    pagination: { defaultLimit: 50, limits: [25, 50, 100, 200] },
    description:
      'Every client on the "150+ brands" wall. Drag rows to change the order shown on the page. Links are optional: a card shows only the links you fill in.',
    components: { beforeListTable: ['@/components/admin/ClientTools#ClientTools'] },
  },
  access: { read: publishedOrLoggedIn, create: loggedIn, update: loggedIn, delete: loggedIn },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'logo', type: 'upload', relationTo: 'media', admin: { description: 'Original-colour logo. SVG or transparent PNG works best.' } },
    {
      name: 'logoOnDark',
      type: 'checkbox',
      label: 'Logo is white or light (show it on a dark tile)',
      defaultValue: false,
      admin: { description: 'Tick this when the logo is made for dark backgrounds, so it stays visible. The logo file itself is never recoloured on the card.' },
    },
    {
      type: 'row',
      fields: [url('liveUrl', 'Live website'), url('caseStudyUrl', 'Case study'), url('behanceUrl', 'Behance')],
    },
    {
      name: 'archived',
      type: 'checkbox',
      label: 'Site no longer live (show "Archive")',
      defaultValue: false,
    },
    {
      type: 'row',
      fields: [
        { name: 'inMarquee', type: 'checkbox', label: 'Show in logo marquee', defaultValue: false },
        { name: 'published', type: 'checkbox', label: 'Show on page', defaultValue: true },
      ],
    },
  ],
}
