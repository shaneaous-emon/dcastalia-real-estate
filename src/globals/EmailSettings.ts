import type { Endpoint, GlobalConfig, PayloadRequest } from 'payload'
import { loggedIn } from '../lib/access'
import { REPLY_SUBJECT, REPLY_TEXT } from '../lib/reply'
import { CONFIRM_SUBJECT, CONFIRM_TEXT, deliver, emailStatus, isEmail, splitEmails } from '../lib/mailer'

const json = (data: unknown, status = 200) => Response.json(data, { status })
const sample = (req: PayloadRequest) => ({ name: 'Sample visitor', phone: '+880 1400 999 666', company: 'Sample Developments Ltd', message: 'New website', budget: 'BDT 1 to 1.5 lakh', details: 'We are launching two projects in Bashundhara next year and need a website for both.', id: undefined, createdAt: new Date().toISOString(), email: req.user?.email })

async function trySend(req: PayloadRequest) {
  try {
    const { sent, failed } = await deliver(req.payload, sample(req), true)
    return { sent, failed }
  } catch (err) {
    return { sent: [], failed: [{ to: '', reason: (err as Error).message }] }
  }
}

/** Signed-in staff only. The key goes in, and never comes out again. */
const connect: Endpoint = {
  path: '/connect',
  method: 'post',
  handler: async (req) => {
    if (!req.user) return json({ error: 'Sign in first.' }, 401)
    const { key } = ((await req.json?.()) || {}) as { key?: string }
    const clean = String(key || '').trim()
    if (!/^re_[A-Za-z0-9_-]{8,}$/.test(clean)) return json({ error: 'That does not look like a Resend key. It starts with re_' }, 400)
    const before = await req.payload.findGlobal({ slug: 'email-settings', depth: 0, overrideAccess: true })
    await req.payload.updateGlobal({ slug: 'email-settings', data: { keySecret: req.payload.encrypt(clean) }, overrideAccess: true })
    const result = await trySend(req)
    const invalid = !result.sent.length && result.failed.some((f) => /key is not valid/i.test(f.reason))
    // A wrong key is not kept, so a working connection is never lost to a typing mistake.
    if (invalid) await req.payload.updateGlobal({ slug: 'email-settings', data: { keySecret: before.keySecret || null }, overrideAccess: true })
    return json({ connected: !invalid, ...result })
  },
}

const test: Endpoint = {
  path: '/test',
  method: 'post',
  handler: async (req) => (req.user ? json(await trySend(req)) : json({ error: 'Sign in first.' }, 401)),
}

const status: Endpoint = {
  path: '/status',
  method: 'get',
  handler: async (req) => (req.user ? json(await emailStatus(req.payload)) : json({ error: 'Sign in first.' }, 401)),
}

const disconnect: Endpoint = {
  path: '/disconnect',
  method: 'post',
  handler: async (req) => {
    if (!req.user) return json({ error: 'Sign in first.' }, 401)
    await req.payload.updateGlobal({ slug: 'email-settings', data: { keySecret: null }, overrideAccess: true })
    return json({ connected: false })
  },
}

export const EmailSettings: GlobalConfig = {
  slug: 'email-settings',
  label: 'Email alerts',
  admin: { group: false, hideAPIURL: true, components: { elements: { Description: '@/components/admin/PageHead#EmailHead' } } },
  access: { read: loggedIn, update: loggedIn },
  endpoints: [status, connect, test, disconnect],
  fields: [
    { name: 'panel', type: 'ui', admin: { components: { Field: '@/components/admin/EmailPanel#EmailPanel' } } },
    {
      name: 'recipients',
      label: 'Send new enquiries to',
      type: 'text',
      required: true,
      defaultValue: 'emon@dcastalia.com, turzo@dcastalia.com',
      validate: (v: unknown) => {
        const list = splitEmails(v as string)
        const bad = list.find((x) => !isEmail(x))
        if (!list.length) return 'Add at least one email address'
        return bad ? `"${bad}" is not an email address` : true
      },
      admin: { description: 'For more than one person, put a comma between the addresses.' },
    },
    { name: 'fromName', label: 'Sender name in your inbox', type: 'text', defaultValue: 'Client enquiry' },
    {
      type: 'collapsible',
      label: 'Automatic email to the client',
      fields: [
        { name: 'confirmClient', label: 'Send it as soon as the form is submitted', type: 'checkbox', defaultValue: true },
        { name: 'confirmSubject', label: 'Subject', type: 'text', defaultValue: CONFIRM_SUBJECT, admin: { description: 'The reference number is added after it.' } },
        { name: 'confirmText', label: 'Text', type: 'textarea', defaultValue: CONFIRM_TEXT, admin: { rows: 12, description: '{name} becomes the client\'s name and {enquiry} becomes a box with what they sent.' } },
      ],
    },
    {
      type: 'collapsible',
      label: 'Your reply to the client',
      fields: [
        { name: 'replySubject', label: 'Subject', type: 'text', defaultValue: REPLY_SUBJECT, admin: { description: 'What the client needs is added after it.' } },
        { name: 'replyText', label: 'Text', type: 'textarea', defaultValue: REPLY_TEXT, admin: { rows: 13, description: 'Opens ready to send when you press Reply by email or Reply on WhatsApp. {name} becomes the client\'s name and {enquiry} becomes what they sent.' } },
      ],
    },
    { name: 'fromAddress', label: 'Sender address', type: 'email', defaultValue: 'onboarding@resend.dev', admin: { description: 'After verifying a domain in Resend, for example hello@mail.dcastalia.com.' } },
    // Encrypted. Not readable through the API, not even by signed-in staff.
    { name: 'keySecret', type: 'text', admin: { hidden: true, disableListColumn: true }, access: { read: () => false, update: () => false } },
  ],
}
