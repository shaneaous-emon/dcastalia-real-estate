import { waNumber } from './phone'

export const REPLY_SUBJECT = 'Your enquiry to Dcastalia'
export const REPLY_TEXT = `Hi {name},

Thank you for getting in touch with Dcastalia. This is about the enquiry you sent us:

{enquiry}

I would like to know a little more about your project before I suggest a solution. When is a good time for a short call?

Best regards,
Dcastalia Limited`

export type ReplyLead = { name: string; phone: string; email?: string | null; company?: string | null; message?: string | null; budget?: string | null; createdAt?: string }
export type ReplyTemplate = { replySubject?: string | null; replyText?: string | null }

/**
 * The client's side of an enquiry: a reply that is ready to send and repeats what they asked for,
 * so they see at once what it is about. Opens in the mail app or WhatsApp; nothing is sent by itself.
 */
export function replyLinks(lead: ReplyLead, t: ReplyTemplate = {}) {
  const sent = new Date(lead.createdAt || Date.now()).toLocaleDateString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long', year: 'numeric' })
  const enquiry = [
    ['Sent', sent],
    ['Company', lead.company],
    ['You need', lead.message],
    ['Budget', lead.budget],
  ].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n')
  // Functions, so a "$" typed by a visitor stays a plain character.
  const text = (t.replyText?.trim() || REPLY_TEXT).replace(/\{name\}/g, () => lead.name).replace(/\{enquiry\}/g, () => enquiry)
  const subject = `${t.replySubject?.trim() || REPLY_SUBJECT}${lead.message ? `: ${lead.message.split('\n')[0].slice(0, 80)}` : ''}`
  const enc = (v: string) => encodeURIComponent(v.replace(/\r?\n/g, '\r\n'))
  return {
    email: lead.email ? `mailto:${encodeURIComponent(lead.email).replace('%40', '@')}?subject=${enc(subject)}&body=${enc(text)}` : null,
    whatsapp: `https://wa.me/${waNumber(lead.phone)}?text=${encodeURIComponent(text)}`,
    call: `tel:${lead.phone.replace(/[^+\d]/g, '')}`,
  }
}
