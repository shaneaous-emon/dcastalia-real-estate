import { waNumber } from './phone'

export const REPLY_SUBJECT = 'Your enquiry to Dcastalia'
export const REPLY_TEXT = `Hi {name},

Thank you for getting in touch with Dcastalia. This is about the enquiry you sent us:

{enquiry}

I would like to know a little more about your project before I suggest a solution. When is a good time for a short call?

Best regards,
Dcastalia Limited`

export type ReplyLead = {
  id?: number | string; token?: string | null; name: string; phone: string; email?: string | null; company?: string | null
  message?: string | null; budget?: string | null; details?: string | null; files?: unknown[] | null; createdAt?: string
}
export type ReplyTemplate = { replySubject?: string | null; replyText?: string | null }

export const refNo = (id?: number | string) => (id ? `DC-${1000 + Number(id)}` : 'DC-1000')
const base = () => (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
/** A page only this client has the address of. In WhatsApp it shows as a card with their enquiry on it. */
export const refUrl = (lead: ReplyLead) => (lead.token && base() ? `${base()}/enquiry/${lead.token}` : '')

/** What the client sent, in words for the client. */
export function enquiryRows(lead: ReplyLead): [string, string][] {
  const sent = new Date(lead.createdAt || Date.now()).toLocaleDateString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long', year: 'numeric' })
  const n = lead.files?.length || 0
  return ([
    ['Reference', refNo(lead.id)],
    ['Sent', sent],
    ['Name', lead.name],
    ['Company', lead.company],
    ['You need', lead.message],
    ['Budget', lead.budget],
    ['Your message', lead.details],
    ['Attached', n ? `${n} ${n === 1 ? 'file' : 'files'}` : ''],
  ] as [string, string | null | undefined][]).filter((r): r is [string, string] => Boolean(r[1]))
}

export const replySubject = (lead: ReplyLead, t: ReplyTemplate = {}) =>
  `${t.replySubject?.trim() || REPLY_SUBJECT}${lead.message ? `: ${lead.message.split('\n')[0].slice(0, 80)}` : ''}`

/** The reply with the name in it. {enquiry} stays, so each channel can put the enquiry there its own way. */
// A function as replacement, so a "$" typed by a visitor stays a plain character.
export const replyText = (lead: ReplyLead, t: ReplyTemplate = {}) => (t.replyText?.trim() || REPLY_TEXT).replace(/\{name\}/g, () => lead.name)

/** Ready replies that repeat what the client asked for. They open in the mail app or WhatsApp; nothing is sent by itself. */
export function replyLinks(lead: ReplyLead, t: ReplyTemplate = {}) {
  const short = (v: string) => (v.length > 280 ? `${v.slice(0, 280).trim()}…` : v)
  const url = refUrl(lead)
  const enquiry = [...enquiryRows(lead).filter(([k]) => k !== 'Name').map(([k, v]) => `${k}: ${short(v)}`), ...(url ? ['', url] : [])].join('\n')
  const text = replyText(lead, t).replace(/\{enquiry\}/g, () => enquiry)
  const enc = (v: string) => encodeURIComponent(v.replace(/\r?\n/g, '\r\n'))
  return {
    email: lead.email ? `mailto:${encodeURIComponent(lead.email).replace('%40', '@')}?subject=${enc(replySubject(lead, t))}&body=${enc(text)}` : null,
    whatsapp: `https://wa.me/${waNumber(lead.phone)}?text=${encodeURIComponent(text)}`,
    call: `tel:${lead.phone.replace(/[^+\d]/g, '')}`,
  }
}
