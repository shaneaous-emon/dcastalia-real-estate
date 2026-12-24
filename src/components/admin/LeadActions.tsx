'use client'
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { waNumber } from '../../lib/phone'

/** Reply to an enquiry with one tap. */
export function LeadActions() {
  const { data } = useDocumentInfo()
  const [phone, email, alert, note] = useFormFields(([f]) => [f.phone?.value, f.email?.value, f.alert?.value, f.alertNote?.value].map((v) => String(v || '')))
  const got = data?.createdAt ? new Date(data.createdAt).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }) : ''
  return (
    <div className="dre-reply">
      <div className="dre-reply__btns">
        {phone && <a className="dre-btn" href={`https://wa.me/${waNumber(phone)}`} target="_blank" rel="noreferrer">Reply on WhatsApp</a>}
        {phone && <a className="dre-btn dre-btn--ghost" href={`tel:${phone.replace(/[^+\d]/g, '')}`}>Call</a>}
        {email && <a className="dre-btn dre-btn--ghost" href={`mailto:${email}`}>Send an email</a>}
      </div>
      <p>
        {got && `Received ${got}. `}
        {alert === 'sent' ? note : alert === 'failed' ? `Email alert failed. ${note}` : 'No email alert was sent for this one.'}
      </p>
    </div>
  )
}
