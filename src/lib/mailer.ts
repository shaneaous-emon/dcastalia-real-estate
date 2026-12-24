import type { BasePayload, EmailAdapter, SendEmailOptions } from 'payload'
import type { Lead } from '../payload-types'
import { replyLinks, type ReplyTemplate } from './reply'

/**
 * Email for the whole site, sent through Resend.
 *
 * The key is pasted once in the admin (Email alerts) and kept encrypted in the database, so no
 * server setting or new deployment is needed. RESEND_API_KEY on the server wins when it is set.
 * Used for new enquiries and for "Forgot password".
 */
export const TEST_SENDER = 'onboarding@resend.dev'
export const NOT_CONNECTED = 'Email is not connected yet'

export type EmailStatus = { connected: boolean; recipients: string[]; from: string; testSender: boolean; fromServer: boolean }

export const splitEmails = (v?: string | null) => (v || '').split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean)
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

async function settings(payload: BasePayload) {
  const s = await payload.findGlobal({ slug: 'email-settings', depth: 0, overrideAccess: true })
  let key = process.env.RESEND_API_KEY || ''
  if (!key && s.keySecret) {
    try {
      key = payload.decrypt(s.keySecret)
    } catch {
      payload.logger.error('The saved email key could not be read. Connect email again in the admin.')
    }
  }
  return { key, recipients: splitEmails(s.recipients), from: s.fromAddress?.trim() || TEST_SENDER, name: s.fromName?.trim() || 'Client enquiry', reply: { replySubject: s.replySubject, replyText: s.replyText } }
}

export async function emailStatus(payload: BasePayload): Promise<EmailStatus> {
  const s = await settings(payload)
  return { connected: Boolean(s.key), recipients: s.recipients, from: s.from, testSender: s.from.endsWith('@resend.dev'), fromServer: Boolean(process.env.RESEND_API_KEY) }
}

/** Turns Resend's answer into something a person can act on. */
function explain(status: number, message: string) {
  if (status === 401 || /api key is invalid/i.test(message)) return 'The key is not valid. Copy it again from Resend.'
  if (/only send testing emails to your own/i.test(message)) return 'Until a domain is verified in Resend, alerts can only go to the email address of the Resend account itself.'
  if (/domain is not verified/i.test(message)) return 'The sender address uses a domain that is not verified in Resend.'
  if (status === 429) return 'The daily or monthly limit of the Resend plan is reached.'
  return message || `Resend answered with error ${status}.`
}

type Mail = { to: string; subject: string; html?: string; text: string; replyTo?: string }

async function send(from: string, key: string, mail: Mail) {
  const res = await fetch(process.env.RESEND_API_URL || 'https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: mail.to, subject: mail.subject, html: mail.html, text: mail.text, reply_to: mail.replyTo }),
    signal: AbortSignal.timeout(10_000),
  })
  if (res.ok) return
  const body = (await res.json().catch(() => ({}))) as { message?: string }
  throw new Error(explain(res.status, body.message || ''))
}

const address = (v: SendEmailOptions['to']): string[] =>
  !v ? [] : Array.isArray(v) ? v.flatMap(address) : [typeof v === 'string' ? v : v.address]

/** Payload's own emails ("Forgot password") go the same way. */
export const mailer: EmailAdapter = ({ payload }) => ({
  name: 'resend-from-admin',
  defaultFromAddress: TEST_SENDER,
  defaultFromName: 'Dcastalia Real Estate',
  sendEmail: async (m) => {
    const s = await settings(payload)
    if (!s.key) {
      payload.logger.warn(`${NOT_CONNECTED}: "${m.subject}" was not sent`)
      return
    }
    for (const to of address(m.to)) await send(`Dcastalia Real Estate <${s.from}>`, s.key, { to, subject: m.subject || '', html: m.html?.toString(), text: m.text?.toString() || '' })
  },
})

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

type EnquiryMail = Pick<Lead, 'name' | 'phone' | 'company' | 'message' | 'email' | 'budget'> & { id?: number | string; createdAt?: string }

export function enquiryEmail(lead: EnquiryMail, test = false, template: ReplyTemplate = {}) {
  const reply = replyLinks(lead, template)
  const base = process.env.NEXT_PUBLIC_SERVER_URL || ''
  const when = new Date(lead.createdAt || Date.now()).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
  const rows: [string, string][] = [
    ['Name', lead.name],
    ['Phone or WhatsApp', lead.phone],
    ['Email', lead.email || 'Not given'],
    ['Company', lead.company || 'Not given'],
    ['What they need', lead.message || 'Not given'],
    ['Budget', lead.budget || 'Not given'],
    ['Received', `${when} (Dhaka)`],
  ]
  const button = (href: string, label: string, dark: boolean) =>
    `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 18px;border-radius:999px;border:1px solid #171a1c;font-size:14px;text-decoration:none;${dark ? 'background:#171a1c;color:#ffffff' : 'background:#ffffff;color:#171a1c'}">${label}</a>`
  const subject = test ? 'Test: enquiry alerts are working' : `${lead.name}${lead.company ? `, ${lead.company}` : ''}: ${[lead.message, lead.budget].filter(Boolean).join(', ') || 'new enquiry'}`
  const html = `<!doctype html><html><body style="margin:0;padding:24px 12px;background:#f4f5f5;font-family:Graphik,'Hanken Grotesk',Arial,sans-serif;color:#171a1c">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e4e7e8;border-radius:12px"><tr><td style="padding:28px 28px 20px">
<p style="margin:0 0 20px;font-size:14px;color:#5f686d">Dcastalia real estate page</p>
<h1 style="margin:0 0 20px;font-size:24px;font-weight:400;line-height:1.25">${test ? 'This is how a new enquiry will look' : `${esc(lead.name)} sent an enquiry`}</h1>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;line-height:1.5">${rows.map(([k, v]) => `<tr><td style="padding:10px 16px 10px 0;border-top:1px solid #e4e7e8;color:#5f686d;width:140px;vertical-align:top">${k}</td><td style="padding:10px 0;border-top:1px solid #e4e7e8;vertical-align:top">${esc(v)}</td></tr>`).join('')}</table>
<div style="padding-top:20px">${reply.email ? button(reply.email, 'Reply by email', true) : ''}${button(reply.whatsapp, 'Reply on WhatsApp', !reply.email)}${button(reply.call, 'Call', false)}${base ? button(`${base}/admin/collections/leads${lead.id ? `/${lead.id}` : ''}`, 'Open in admin', false) : ''}</div>
</td></tr></table></td></tr></table></body></html>`
  return { subject, html, text: rows.map(([k, v]) => `${k}: ${v}`).join('\n') }
}

/** Sends one alert to every recipient on its own, so one bad address does not stop the others. */
export async function deliver(payload: BasePayload, lead: EnquiryMail, test = false): Promise<{ sent: string[]; failed: { to: string; reason: string }[] }> {
  const s = await settings(payload)
  if (!s.key) throw new Error(NOT_CONNECTED)
  if (!s.recipients.length) throw new Error('No email address to send to')
  const mail = enquiryEmail(lead, test, s.reply)
  const sent: string[] = []
  const failed: { to: string; reason: string }[] = []
  for (const to of s.recipients) {
    try {
      await send(`${s.name} <${s.from}>`, s.key, { to, ...mail, replyTo: lead.email || undefined })
      sent.push(to)
    } catch (err) {
      failed.push({ to, reason: (err as Error).message })
    }
  }
  return { sent, failed }
}

/** Called after an enquiry is saved. Never throws: the enquiry is already safe in the admin. */
export async function alertEnquiry(payload: BasePayload, lead: Lead) {
  let alert: 'sent' | 'failed' | 'off' = 'off'
  let alertNote = ''
  try {
    const { sent, failed } = await deliver(payload, lead)
    alert = sent.length ? 'sent' : 'failed'
    alertNote = [sent.length && `Sent to ${sent.join(', ')}.`, ...failed.map((f) => `${f.to}: ${f.reason}`)].filter(Boolean).join(' ')
  } catch (err) {
    alertNote = (err as Error).message
    if (alertNote !== NOT_CONNECTED) alert = 'failed'
  }
  if (alert === 'failed') payload.logger.error(`Enquiry alert failed: ${alertNote}`)
  await payload.update({ collection: 'leads', id: lead.id, data: { alert, alertNote }, overrideAccess: true }).catch((err) => payload.logger.error({ err }, 'Enquiry alert status not saved'))
}
