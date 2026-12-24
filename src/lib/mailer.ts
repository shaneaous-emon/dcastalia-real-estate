import type { BasePayload, EmailAdapter, SendEmailOptions } from 'payload'
import type { Lead } from '../payload-types'
import { enquiryRows, refNo, type ReplyLead, replyLinks, type ReplyTemplate } from './reply'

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

const isTest = (from: string) => from.endsWith('@resend.dev')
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
  return { key, recipients: splitEmails(s.recipients), from: s.fromAddress?.trim() || TEST_SENDER, name: s.fromName?.trim() || 'Client enquiry', reply: { replySubject: s.replySubject, replyText: s.replyText }, confirm: { confirmClient: s.confirmClient, confirmSubject: s.confirmSubject, confirmText: s.confirmText } }
}

export async function emailStatus(payload: BasePayload): Promise<EmailStatus> {
  const s = await settings(payload)
  return { connected: Boolean(s.key), recipients: s.recipients, from: s.from, testSender: isTest(s.from), fromServer: Boolean(process.env.RESEND_API_KEY) }
}

/** Turns Resend's answer into something a person can act on. */
function explain(status: number, message: string) {
  if (status === 401 || /api key is invalid/i.test(message)) return 'The key is not valid. Copy it again from Resend.'
  if (/only send testing emails to your own/i.test(message)) return 'Until a domain is verified in Resend, alerts can only go to the email address of the Resend account itself.'
  if (/domain is not verified/i.test(message)) return 'The sender address uses a domain that is not verified in Resend.'
  if (status === 429) return 'The daily or monthly limit of the Resend plan is reached.'
  return message || `Resend answered with error ${status}.`
}

type Mail = { to: string; subject: string; html?: string; text: string; replyTo?: string | string[]; bcc?: string; attachments?: MailFile[] }

async function send(from: string, key: string, mail: Mail) {
  const res = await fetch(process.env.RESEND_API_URL || 'https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: mail.to, subject: mail.subject, html: mail.html, text: mail.text, reply_to: mail.replyTo, bcc: mail.bcc, attachments: mail.attachments?.length ? mail.attachments : undefined }),
    signal: AbortSignal.timeout(20_000),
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
const br = (v: string) => esc(v).replace(/\r?\n/g, '<br>')

type EnquiryMail = ReplyLead & Pick<Lead, 'message' | 'budget'>
export type MailFile = { filename: string; content: string }

const FONT = "font-family:Graphik,'Hanken Grotesk',Arial,sans-serif;color:#171a1c"
const table = (rows: [string, string][]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;line-height:1.5">${rows.map(([k, v], i) => `<tr><td style="padding:10px 16px 10px 0;${i ? 'border-top:1px solid #e4e7e8;' : ''}color:#5f686d;width:128px;vertical-align:top">${k}</td><td style="padding:10px 0;${i ? 'border-top:1px solid #e4e7e8;' : ''}vertical-align:top;word-break:break-word">${br(v)}</td></tr>`).join('')}</table>`
const box = (inner: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #e4e7e8;border-radius:12px"><tr><td style="padding:12px 24px">${inner}</td></tr></table>`
const button = (href: string, label: string, dark: boolean) =>
  `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 18px;border-radius:999px;border:1px solid #171a1c;font-size:14px;text-decoration:none;${dark ? 'background:#171a1c;color:#ffffff' : 'background:#ffffff;color:#171a1c'}">${label}</a>`
const p = (text: string, style = '') => `<p style="margin:0 0 16px;font-size:16px;line-height:1.55;${style}">${br(text)}</p>`
const paragraphs = (text: string) => text.trim().split(/\n\s*\n/).filter(Boolean).map((x) => p(x.trim())).join('')

/** One look for every email: wordmark, words, and the enquiry in a box. */
function page(inner: string) {
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
  const logo = base ? `<img src="${esc(base)}/brand/dcastalia-wordmark-email.png" width="132" alt="Dcastalia" style="display:block;border:0;margin:0 0 28px">` : ''
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f4f5f5"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f5"><tr><td align="center" style="padding:32px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px"><tr><td style="${FONT}">${logo}${inner}</td></tr></table></td></tr></table></body></html>`
}
const footer = (site: string) => `<p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#5f686d">Dcastalia Limited, House 91, Road 04, Banani, Dhaka${site ? `<br><a href="${esc(site)}" style="color:#5f686d">${esc(site.replace(/^https?:\/\//, ''))}</a>` : ''}</p>`
const plain = (rows: [string, string][]) => rows.map(([k, v]) => `${k}: ${v}`).join('\n')

/** To the team. The box is written so that it can also be seen by the client: a normal Reply quotes it. */
export function enquiryEmail(lead: EnquiryMail, test = false, template: ReplyTemplate = {}, canSend = false) {
  const links = replyLinks(lead, template)
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
  const admin = base ? `${base}/admin/collections/leads${lead.id && !test ? `/${lead.id}` : ''}` : ''
  const when = new Date(lead.createdAt || Date.now()).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
  const rows: [string, string][] = [
    ['Name', lead.name],
    ['Phone', lead.phone],
    ['Email', lead.email || 'Not given'],
    ['Company', lead.company || 'Not given'],
    ['Need', lead.message || 'Not given'],
    ['Budget', lead.budget || 'Not given'],
    ...(lead.details ? [['Message', lead.details] as [string, string]] : []),
    ...(lead.files?.length ? [['Attached', `${lead.files.length} ${lead.files.length === 1 ? 'file' : 'files'}`] as [string, string]] : []),
    ['Received', `${when} (Dhaka)`],
  ]
  const subject = test ? 'Test: enquiry alerts are working' : `${lead.name}${lead.company ? `, ${lead.company}` : ''}: ${[lead.message, lead.budget].filter(Boolean).join(', ') || 'new enquiry'}`
  const email = lead.email ? (canSend && admin && !test ? `${admin}?reply=1` : links.email) : null
  const html = page(`<h1 style="margin:0 0 16px;font-size:24px;font-weight:400;line-height:1.25">${test ? 'This is how a new enquiry will look' : `Enquiry ${refNo(lead.id)} from ${esc(lead.name)}`}</h1>${box(table(rows))}
<div style="padding-top:20px">${email ? button(email, 'Reply by email', true) : ''}${button(links.whatsapp, 'Reply on WhatsApp', !email)}${button(links.call, 'Call', false)}${admin ? button(admin, 'Open in admin', false) : ''}</div>`)
  return { subject, html, text: plain(rows) }
}

export const CONFIRM_SUBJECT = 'We have received your enquiry'
export const CONFIRM_TEXT = `Hi {name},

Thank you for contacting Dcastalia. We have received your enquiry and will get back to you within one working day.

{enquiry}

If you want to add something, just reply to this email.

Dcastalia Limited`

const LINK = /https?:|www\.|[a-z0-9-]+\.(com|net|org|info|xyz|ru|cn|io|top|site|online|shop|link|click|bd)\b/i

/** Text with the enquiry as a box where {enquiry} stands, or below the text when it is not there. */
function withBox(text: string, lead: EnquiryMail) {
  const rows = enquiryRows(lead)
  const [before, after = ''] = text.split('{enquiry}')
  const site = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
  return {
    html: page(`${paragraphs(before)}<div style="margin:4px 0 24px">${box(table(rows))}</div>${paragraphs(after)}${footer(site)}`),
    text: `${before.trim()}\n\n${plain(rows)}\n\n${after.trim()}`.trim(),
  }
}

/** To the client, right after the form. Anyone can type anyone's address there, so words with links are left out. */
export function confirmEmail(lead: EnquiryMail, t: { confirmSubject?: string | null; confirmText?: string | null }) {
  const safe = (v?: string | null, max = 600) => (v && !LINK.test(v) ? v.slice(0, max) : '')
  const name = safe(lead.name, 60)
  const shown = { ...lead, name, company: safe(lead.company, 80), details: safe(lead.details) }
  const text = (t.confirmText?.trim() || CONFIRM_TEXT).replace(/\{name\}/g, () => name || 'there')
  return { subject: `${t.confirmSubject?.trim() || CONFIRM_SUBJECT} (${refNo(lead.id)})`, ...withBox(text, shown) }
}

/** Sends one alert to every recipient on its own, so one bad address does not stop the others. */
export async function deliver(payload: BasePayload, lead: EnquiryMail, test = false, attachments: MailFile[] = []): Promise<{ sent: string[]; failed: { to: string; reason: string }[] }> {
  const s = await settings(payload)
  if (!s.key) throw new Error(NOT_CONNECTED)
  if (!s.recipients.length) throw new Error('No email address to send to')
  const mail = enquiryEmail(lead, test, s.reply, !isTest(s.from))
  const sent: string[] = []
  const failed: { to: string; reason: string }[] = []
  for (const to of s.recipients) {
    try {
      await send(`${s.name} <${s.from}>`, s.key, { to, ...mail, replyTo: lead.email || undefined, attachments })
      sent.push(to)
    } catch (err) {
      failed.push({ to, reason: (err as Error).message })
    }
  }
  return { sent, failed }
}

async function confirm(payload: BasePayload, lead: Lead): Promise<string> {
  const s = await settings(payload)
  if (!s.key || !lead.email || s.confirm.confirmClient === false) return ''
  // Resend's own test address can only write to the owner of the Resend account.
  if (isTest(s.from) && !s.recipients.includes(lead.email)) return 'The client got no confirmation: the sender address in Email alerts is still the test one.'
  const day = new Date(Date.now() - 24 * 3600_000).toISOString()
  const today = await payload.count({ collection: 'leads', where: { and: [{ email: { equals: lead.email } }, { createdAt: { greater_than: day } }] } })
  if (today.totalDocs > 3) return 'No confirmation sent: this address already got several today.'
  try {
    await send(`Dcastalia <${s.from}>`, s.key, { to: lead.email, ...confirmEmail(lead, s.confirm), replyTo: s.recipients })
    return `Confirmation sent to ${lead.email}.`
  } catch (err) {
    return `The client got no confirmation. ${(err as Error).message}`
  }
}

/** A reply written in the admin. The client sees the words, and their own enquiry in a box. */
export async function sendReply(payload: BasePayload, lead: Lead, user: { email: string; name?: string | null }, subject: string, text: string) {
  const s = await settings(payload)
  if (!s.key) throw new Error(NOT_CONNECTED)
  if (!lead.email) throw new Error('This client gave no email address.')
  if (isTest(s.from) && !s.recipients.includes(lead.email)) throw new Error('First verify a Dcastalia domain in Resend and set the sender address in Email alerts.')
  await send(`${user.name ? `${user.name.replace(/[<>",;:@\\]/g, '')}, Dcastalia` : 'Dcastalia'}`.replace(/^(.*)$/, `"$1" <${s.from}>`), s.key, { to: lead.email, subject, ...withBox(text, lead), replyTo: user.email, bcc: user.email })
}

/** Called after an enquiry is saved. Never throws: the enquiry is already safe in the admin. */
export async function alertEnquiry(payload: BasePayload, lead: Lead, attachments: MailFile[] = []) {
  let alert: 'sent' | 'failed' | 'off' = 'off'
  const notes: string[] = []
  try {
    const { sent, failed } = await deliver(payload, lead, false, attachments)
    alert = sent.length ? 'sent' : 'failed'
    if (sent.length) notes.push(`Sent to ${sent.join(', ')}.`)
    notes.push(...failed.map((f) => `${f.to}: ${f.reason}`))
    notes.push(await confirm(payload, lead))
  } catch (err) {
    notes.push((err as Error).message)
    if (notes[0] !== NOT_CONNECTED) alert = 'failed'
  }
  const alertNote = notes.filter(Boolean).join(' ')
  if (alert === 'failed') payload.logger.error(`Enquiry alert failed: ${alertNote}`)
  await payload.update({ collection: 'leads', id: lead.id, data: { alert, alertNote }, overrideAccess: true }).catch((err) => payload.logger.error({ err }, 'Enquiry alert status not saved'))
}
