import type { CollectionConfig } from 'payload'
import { loggedIn } from '../lib/access'

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: {
    group: 'Enquiries',
    useAsTitle: 'name',
    defaultColumns: ['name', 'company', 'phone', 'status', 'createdAt'],
    description: 'Submissions from the contact form. Update the status as you follow up.',
  },
  // Public form submissions go through a server action, never this API directly.
  access: { read: loggedIn, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [
    { type: 'row', fields: [{ name: 'name', type: 'text', required: true }, { name: 'company', type: 'text' }] },
    { type: 'row', fields: [{ name: 'phone', type: 'text', required: true, label: 'Phone or WhatsApp' }, { name: 'email', type: 'email' }] },
    { name: 'message', type: 'textarea', label: 'What they need' },
    { name: 'source', type: 'text', admin: { readOnly: true, position: 'sidebar' } },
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
      admin: { position: 'sidebar' },
    },
    { name: 'notes', type: 'textarea', admin: { position: 'sidebar', description: 'Internal notes' } },
  ],
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return doc
        const settings = await req.payload.findGlobal({ slug: 'site-settings', req })
        const to = settings?.notifyEmail
        if (!to || !process.env.RESEND_API_KEY) return doc
        try {
          await req.payload.sendEmail({
            to,
            ...(doc.email ? { replyTo: doc.email } : {}),
            subject: `New enquiry: ${doc.name}${doc.company ? ` (${doc.company})` : ''}`,
            text: [
              `Name: ${doc.name}`,
              `Company: ${doc.company || '-'}`,
              `Email: ${doc.email || '-'}`,
              `Phone: ${doc.phone || '-'}`,
              '',
              doc.message || '',
            ].join('\n'),
          })
        } catch (err) {
          req.payload.logger.error({ err }, 'Enquiry email failed')
        }
        return doc
      },
    ],
  },
}
