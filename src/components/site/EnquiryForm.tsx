'use client'
import { type FormEvent, startTransition, useActionState, useEffect, useState } from 'react'
import { submitEnquiry, type EnquiryState } from '../../app/(frontend)/actions'
import type { FormOptions } from '../../lib/budget'
import { Budget } from './Budget'
import { Files } from './Files'

/** The enquiry form, shared by both page designs. Look comes from the surrounding section's CSS. */
export function EnquiryForm({ options, whatsapp, button, success }: { options: FormOptions; whatsapp?: string | null; button: string; success: string }) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, { ok: false })
  const [started, setStarted] = useState('')
  const [need, setNeed] = useState(state.fields?.message || '')
  useEffect(() => setStarted(String(Date.now())), [])
  const [files, setFiles] = useState<File[]>([])
  const f = state.fields || {}
  // React empties a form after its action runs. Sent by hand, everything stays when something needs correcting.
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    for (const file of files) data.append('files', file)
    startTransition(() => action(data))
  }

  return state.ok ? (
    <div className="form-done" role="status">
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="19.5" stroke="currentColor" opacity=".3" /><path d="m13 20.5 5 5 9-11" stroke="currentColor" strokeWidth="1.5" /></svg>
      <p className="form-done__title">Enquiry sent</p>
      <p>{success}</p>
    </div>
  ) : (
    <form className="form" action={action} onSubmit={send}>
      <input type="hidden" name="t" value={started} />
      <div className="hp" aria-hidden="true">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="form__pair">
        <label className="field">
          <span className="sr-only">Name</span>
          <input name="name" placeholder="Name" autoComplete="name" required minLength={2} defaultValue={f.name} />
        </label>
        <label className="field">
          <span className="sr-only">Company</span>
          <input name="company" placeholder="Company" autoComplete="organization" defaultValue={f.company} />
        </label>
        <label className="field">
          <span className="sr-only">Phone or WhatsApp</span>
          <input name="phone" type="tel" placeholder="Phone or WhatsApp" autoComplete="tel" required inputMode="tel" defaultValue={f.phone} />
        </label>
        <label className="field">
          <span className="sr-only">Email{options.emailRequired ? '' : ' (optional)'}</span>
          <input name="email" type="email" placeholder={options.emailRequired ? 'Email' : 'Email (optional)'} autoComplete="email" inputMode="email" required={options.emailRequired} defaultValue={f.email} />
        </label>
      </div>
      {options.needs.length > 0 && <label className="field field--select">
        <span className="sr-only">What do you need?</span>
        <select name="message" value={need} onChange={(e) => setNeed(e.target.value)} className={need ? '' : 'is-empty'}>
          <option value="" disabled hidden>What do you need?</option>
          {options.needs.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m3 4.5 3 3 3-3" stroke="currentColor" fill="none" strokeWidth="1.2" /></svg>
      </label>}
      {options.message && <label className="field field--text">
        <span className="sr-only">Message (optional)</span>
        <textarea name="details" rows={3} maxLength={2000} placeholder="Tell us about your project (optional)" defaultValue={f.details} />
      </label>}
      {options.files && <Files files={files} onChange={setFiles} />}
      {options.budget && <Budget label={options.budget.label} steps={options.budget.steps} />}
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <div className="form__actions">
        <button type="submit" className="btn btn--light" disabled={pending}>{pending ? 'Sending…' : button}</button>
        {whatsapp && (
          <a className="form__alt" href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">or chat on WhatsApp</a>
        )}
      </div>
    </form>
  )
}
