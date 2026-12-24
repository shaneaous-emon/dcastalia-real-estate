'use server'
import config from '@payload-config'
import { headers } from 'next/headers'
import { after } from 'next/server'
import { getPayload } from 'payload'
import { alertEnquiry } from '../../lib/mailer'

export type EnquiryState = { ok: boolean; error?: string; fields?: Record<string, string> }

const recent = new Map<string, number[]>()

function rateLimited(key: string) {
  const now = Date.now()
  const hits = (recent.get(key) || []).filter((t) => now - t < 10 * 60_000)
  hits.push(now)
  recent.set(key, hits)
  return hits.length > 5
}

export async function submitEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const get = (k: string) => String(form.get(k) || '').trim().slice(0, 2000)
  const fields = { name: get('name'), phone: get('phone'), company: get('company'), message: get('message') }

  // Honeypot and minimum fill time stop most bots without a captcha.
  if (get('website')) return { ok: true }
  const started = Number(get('t'))
  if (started && Date.now() - started < 2500) return { ok: true }

  if (fields.name.length < 2) return { ok: false, error: 'Please add your name.', fields }
  if (!/^[+\d][\d\s()-]{6,}$/.test(fields.phone)) return { ok: false, error: 'Please add a phone or WhatsApp number we can call.', fields }

  const h = await headers()
  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || 'local'
  if (rateLimited(ip)) return { ok: false, error: 'Too many attempts. Please call or email us instead.', fields }

  try {
    const payload = await getPayload({ config })
    const lead = await payload.create({
      collection: 'leads',
      overrideAccess: true,
      data: { ...fields, source: 'Real estate landing page', status: 'new' },
    })
    // The visitor gets the answer at once; the email goes out right after.
    after(() => alertEnquiry(payload, lead))
    return { ok: true }
  } catch (err) {
    console.error('Enquiry failed', err)
    return { ok: false, error: 'Something went wrong on our side. Please call or email us instead.', fields }
  }
}
