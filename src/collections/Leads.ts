import type { CollectionConfig } from 'payload'
import { loggedIn } from '../lib/access'
import { sendReply } from '../lib/mailer'

export type Reply = { at: string; by: string; subject: string; text: string }

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: {
    group: false,
    hideAPIURL: true,
    useAsTitle: 'name',
    defaultColumns: ['name', 'phone', 'message', 'budget', 'status', 'createdAt'],
    listSearchableFields: ['name', 'phone', 'company', 'email', 'message', 'budget', 'details'],
    components: { Description: '@/components/admin/PageHead#LeadsHead' },
  },
  defaultSort: '-createdAt',
  // Only the form on the page adds enquiries (a server action), never this API.
  access: { read: loggedIn, create: () => false, update: loggedIn, delete: loggedIn },
  endpoints: [
    {
      path: '/:id/reply',
      method: 'post',
      handler: async (req) => {
        if (!req.user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
        const body = ((await req.json?.()) || {}) as { subject?: string; text?: string }
        const subject = String(body.subject || '').replace(/\s+/g, ' ').trim().slice(0, 200)
        const text = String(body.text || '').trim().slice(0, 8000)
        if (!subject || !text) return Response.json({ error: 'Write a subject and a message first.' }, { status: 400 })
        const id = String(req.routeParams?.id)
        try {
          const lead = await req.payload.findByID({ collection: 'leads', id, depth: 0, req })
          await sendReply(req.payload, lead, req.user, subject, text)
          const replies = [...((lead.replies as Reply[] | null) || []), { at: new Date().toISOString(), by: req.user.name || req.user.email, subject, text }]
          await req.payload.update({ collection: 'leads', id, data: { replies, ...(lead.status === 'new' ? { status: 'contacted' as const } : {}) }, req })
          return Response.json({ ok: true, replies })
        } catch (err) {
          return Response.json({ error: (err as Error).message }, { status: 400 })
        }
      },
    },
  ],
  fields: [
    { name: 'actions', type: 'ui', admin: { disableListColumn: true, components: { Field: '@/components/admin/LeadActions#LeadActions' } } },
    { type: 'row', fields: [{ name: 'name', type: 'text', required: true }, { name: 'company', type: 'text' }] },
    { type: 'row', fields: [{ name: 'phone', type: 'text', required: true, label: 'Phone or WhatsApp', admin: { components: { Cell: '@/components/admin/Cells#PhoneCell' } } }, { name: 'email', type: 'email' }] },
    { type: 'row', fields: [{ name: 'message', type: 'text', label: 'What they need', admin: { components: { Cell: '@/components/admin/Cells#TextCell' } } }, { name: 'budget', type: 'text', label: 'Budget', admin: { components: { Cell: '@/components/admin/Cells#TextCell' } } }] },
    { name: 'details', type: 'textarea', label: 'Message', admin: { disableListColumn: true, rows: 4 } },
    { name: 'files', type: 'upload', relationTo: 'enquiry-files', hasMany: true, label: 'Files', admin: { hidden: true, disableListColumn: true } },
    { name: 'token', type: 'text', index: true, admin: { hidden: true, disableListColumn: true } },
    { name: 'replies', type: 'json', admin: { hidden: true, disableListColumn: true } },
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
