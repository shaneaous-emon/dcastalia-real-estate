import type { CollectionConfig } from 'payload'
import { loggedIn } from '../lib/access'

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: {
    group: false,
    hideAPIURL: true,
    useAsTitle: 'name',
    defaultColumns: ['name', 'phone', 'message', 'budget', 'status', 'createdAt'],
    listSearchableFields: ['name', 'phone', 'company', 'email', 'message', 'budget'],
    components: { Description: '@/components/admin/PageHead#LeadsHead' },
  },
  defaultSort: '-createdAt',
  // Only the form on the page adds enquiries (a server action), never this API.
  access: { read: loggedIn, create: () => false, update: loggedIn, delete: loggedIn },
  fields: [
    { name: 'actions', type: 'ui', admin: { disableListColumn: true, components: { Field: '@/components/admin/LeadActions#LeadActions' } } },
    { type: 'row', fields: [{ name: 'name', type: 'text', required: true }, { name: 'company', type: 'text' }] },
    { type: 'row', fields: [{ name: 'phone', type: 'text', required: true, label: 'Phone or WhatsApp', admin: { components: { Cell: '@/components/admin/Cells#PhoneCell' } } }, { name: 'email', type: 'email' }] },
    { type: 'row', fields: [{ name: 'message', type: 'text', label: 'What they need', admin: { components: { Cell: '@/components/admin/Cells#TextCell' } } }, { name: 'budget', type: 'text', label: 'Budget', admin: { components: { Cell: '@/components/admin/Cells#TextCell' } } }] },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Proposal sent', value: 'proposal' },
        { label: 'Won', value: 'won' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: { position: 'sidebar', isClearable: false, components: { Cell: '@/components/admin/Cells#StatusCell' } },
    },
    { name: 'notes', type: 'textarea', label: 'Your notes', admin: { position: 'sidebar', description: 'Only your team sees these.', rows: 5 } },
    {
      name: 'alert',
      label: 'Email alert',
      type: 'select',
      defaultValue: 'off',
      options: [
        { label: 'Sent', value: 'sent' },
        { label: 'Failed', value: 'failed' },
        { label: 'Not sent', value: 'off' },
      ],
      admin: { hidden: true, components: { Cell: '@/components/admin/Cells#AlertCell' } },
    },
    { name: 'alertNote', type: 'text', admin: { hidden: true, disableListColumn: true } },
    { name: 'source', type: 'text', admin: { hidden: true, disableListColumn: true } },
  ],
}
