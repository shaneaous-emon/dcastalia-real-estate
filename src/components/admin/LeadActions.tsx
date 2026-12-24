'use client'
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useEffect, useState } from 'react'
import { replyLinks, type ReplyTemplate } from '../../lib/reply'
import { api } from './api'

/** Reply to an enquiry with one tap. */
export function LeadActions() {
  const { data } = useDocumentInfo()
  const [template, setTemplate] = useState<ReplyTemplate>({})
  useEffect(() => { api<ReplyTemplate>('/globals/email-settings').then(setTemplate).catch(() => {}) }, [])
  const [name, phone, email, company, message, budget, alert, note] = useFormFields(([f]) => ['name', 'phone', 'email', 'company', 'message', 'budget', 'alert', 'alertNote'].map((k) => String(f[k]?.value || '')))
  const reply = replyLinks({ name, phone, email, company, message, budget, createdAt: data?.createdAt }, template)
  const got = data?.createdAt ? new Date(data.createdAt).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }) : ''
  return (
    <div className="dre-reply">
      <div className="dre-reply__btns">
        {reply.email && <a className="dre-btn" href={reply.email}>Reply by email</a>}
        {phone && <a className={`dre-btn${reply.email ? ' dre-btn--ghost' : ''}`} href={reply.whatsapp} target="_blank" rel="noreferrer">Reply on WhatsApp</a>}
        {phone && <a className="dre-btn dre-btn--ghost" href={reply.call}>Call</a>}
      </div>
      <p>
        {got && `Received ${got}. `}
        {alert === 'sent' ? note : alert === 'failed' ? `Email alert failed. ${note}` : 'No email alert was sent for this one.'}
      </p>
    </div>
  )
}
