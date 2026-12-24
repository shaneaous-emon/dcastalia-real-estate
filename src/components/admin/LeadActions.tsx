'use client'
import { toast, useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { Reply } from '../../collections/Leads'
import type { EmailStatus } from '../../lib/mailer'
import { size } from '../../lib/files'
import { enquiryRows, type ReplyLead, replyLinks, replySubject, replyText, type ReplyTemplate } from '../../lib/reply'
import { api } from './api'

type FileDoc = { id: number; original?: string; url?: string; filesize?: number }
const when = (d: string) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })

/** Reply to an enquiry. The client gets the words with their own enquiry in a box, never this screen. */
export function LeadActions() {
  const { data, id } = useDocumentInfo()
  const router = useRouter()
  const asked = useSearchParams().get('reply') === '1'
  const [template, setTemplate] = useState<ReplyTemplate | null>(null)
  const [canSend, setCanSend] = useState(false)
  const [files, setFiles] = useState<FileDoc[]>([])
  const [open, setOpen] = useState(asked)
  const [draft, setDraft] = useState<{ subject: string; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [replies, setReplies] = useState<Reply[]>((data?.replies as Reply[]) || [])
  const form = useFormFields(([f]) => Object.fromEntries(['name', 'phone', 'email', 'company', 'message', 'budget', 'details', 'alert', 'alertNote'].map((k) => [k, String(f[k]?.value || '')])))

  useEffect(() => {
    api<ReplyTemplate>('/globals/email-settings').then(setTemplate).catch(() => setTemplate({}))
    api<EmailStatus>('/globals/email-settings/status').then((s) => setCanSend(s.connected && !s.testSender)).catch(() => {})
    if (id) api<{ files?: FileDoc[] }>(`/leads/${id}?depth=1`).then((l) => setFiles((l.files || []).filter((f) => typeof f === 'object'))).catch(() => {})
  }, [id])

  const lead = { ...form, id, token: data?.token, files: data?.files, createdAt: data?.createdAt } as unknown as ReplyLead
  const links = replyLinks(lead, template || {})
  const now = draft || { subject: replySubject(lead, template || {}), text: replyText(lead, template || {}) }
  const [before, after = ''] = now.text.split('{enquiry}')

  const send = async () => {
    setBusy(true)
    setProblem('')
    try {
      const r = await api<{ replies: Reply[] }>(`/leads/${id}/reply`, 'POST', now)
      setReplies(r.replies)
      setOpen(false)
      setDraft(null)
      toast.success(`Reply sent to ${form.email}`)
      router.refresh()
    } catch (e) {
      setProblem((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="dre-reply">
      <div className="dre-reply__btns">
        {form.email && (canSend
          ? <button type="button" className="dre-btn" aria-expanded={open} onClick={() => setOpen(!open)}>Reply by email</button>
          : <a className="dre-btn" href={links.email || undefined}>Reply by email</a>)}
        {form.phone && <a className={`dre-btn${form.email ? ' dre-btn--ghost' : ''}`} href={links.whatsapp} target="_blank" rel="noreferrer">Reply on WhatsApp</a>}
        {form.phone && <a className="dre-btn dre-btn--ghost" href={links.call}>Call</a>}
      </div>
      {open && canSend && form.email && (
        <section className="dre-card dre-write" aria-label="Reply by email">
          <div>
            <label className="dre-field"><span>To {form.email}</span><input type="text" aria-label="Subject" value={now.subject} onChange={(e) => setDraft({ ...now, subject: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault() }} /></label>
            <label className="dre-field"><span>Your message. {'{enquiry}'} is where the box goes.</span><textarea rows={14} value={now.text} onChange={(e) => setDraft({ ...now, text: e.target.value })} /></label>
            <div className="dre-reply__btns">
              <button type="button" className="dre-btn" disabled={busy || !now.text.trim() || !now.subject.trim()} onClick={send}>{busy ? 'Sending…' : 'Send reply'}</button>
              <a className="dre-btn dre-btn--ghost" href={links.email || undefined}>Open in my mail app</a>
            </div>
            {problem && <p className="dre-say dre-say--bad" role="alert">{problem}</p>}
          </div>
          <div className="dre-write__see">
            <span>What {form.name} sees</span>
            <div>
              <p>{before.trim()}</p>
              <dl>{enquiryRows(lead).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              {after.trim() && <p>{after.trim()}</p>}
            </div>
          </div>
        </section>
      )}
      {files.length > 0 && (
        <ul className="dre-files">
          {files.map((f) => <li key={f.id}><a href={f.url} target="_blank" rel="noreferrer">{f.original || 'File'}</a>{f.filesize ? <span>{size(f.filesize)}</span> : null}</li>)}
        </ul>
      )}
      <p>
        {data?.createdAt && `Received ${when(data.createdAt)}. `}
        {form.alert === 'off' ? 'No email was sent for this one.' : `${form.alert === 'failed' ? 'Email alert failed. ' : ''}${form.alertNote}`}
      </p>
      {replies.length > 0 && (
        <details className="dre-sent">
          <summary>{replies.length === 1 ? '1 reply sent' : `${replies.length} replies sent`}, last {when(replies[replies.length - 1].at)}</summary>
          {[...replies].reverse().map((r) => <div key={r.at}><strong>{r.subject}</strong><small>{r.by}, {when(r.at)}</small><p>{r.text.replace('{enquiry}', '(their enquiry)')}</p></div>)}
        </details>
      )}
    </div>
  )
}
