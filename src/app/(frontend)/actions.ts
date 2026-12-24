'use server'
import config from '@payload-config'
import { randomBytes } from 'crypto'
import { headers } from 'next/headers'
import { after } from 'next/server'
import { getPayload } from 'payload'
import { budgetFrom, formOptions } from '../../lib/budget'
import { cleanName, FILES, fileType } from '../../lib/files'
import { alertEnquiry, isEmail, type MailFile } from '../../lib/mailer'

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
  const fields = { name: get('name'), phone: get('phone'), email: get('email').slice(0, 200), company: get('company'), message: get('message'), details: get('details') }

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
    const options = formOptions(await payload.findGlobal({ slug: 'page-content', depth: 0 }))
    if (!fields.email && options.emailRequired) return { ok: false, error: 'Please add your email address so we can reply.', fields }
    if (fields.email && !isEmail(fields.email)) return { ok: false, error: 'Please check your email address.', fields }
    const sent = options.files ? form.getAll('files').filter((f): f is File => f instanceof File && f.size > 0) : []
    if (sent.length > FILES.max || sent.reduce((n, f) => n + f.size, 0) > FILES.bytes) return { ok: false, error: `Please attach at most ${FILES.max} files, 4 MB together.`, fields }
    const files: number[] = []
    const attachments: MailFile[] = []
    const ready: { name: string; type: string; data: Buffer }[] = []
    for (const f of sent) {
      const data = Buffer.from(await f.arrayBuffer())
      const type = fileType(f.name, data)
      if (!type) return { ok: false, error: `${cleanName(f.name)} cannot be attached. Use PDF, Word, Excel, PowerPoint or a picture.`, fields }
      ready.push({ name: cleanName(f.name), type, data })
    }
    for (const f of ready) {
      // The stored name cannot be guessed; the visitor's own name is kept beside it.
      const doc = await payload.create({ collection: 'enquiry-files', overrideAccess: true, data: { original: f.name }, file: { data: f.data, mimetype: f.type, name: `${randomBytes(12).toString('hex')}.${f.name.split('.').pop()!.toLowerCase()}`, size: f.data.length } })
      files.push(doc.id)
      attachments.push({ filename: f.name, content: f.data.toString('base64') })
    }
    const lead = await payload.create({
      collection: 'leads',
      overrideAccess: true,
      depth: 0,
      data: { ...fields, message: options.needs.includes(fields.message) ? fields.message : '', details: options.message ? fields.details : '', files, token: randomBytes(12).toString('base64url'), email: fields.email || undefined, budget: budgetFrom(get, options), source: 'Real estate landing page', status: 'new' },
    })
    // The visitor gets the answer at once; the email goes out right after.
    after(() => alertEnquiry(payload, lead, attachments))
    return { ok: true }
  } catch (err) {
    console.error('Enquiry failed', err)
    return { ok: false, error: 'Something went wrong on our side. Please call or email us instead.', fields }
  }
}
