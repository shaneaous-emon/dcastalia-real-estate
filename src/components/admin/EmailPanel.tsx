'use client'
import { useFormFields } from '@payloadcms/ui'
import { useEffect, useState } from 'react'
import type { EmailStatus } from '../../lib/mailer'
import { api } from './api'

type Result = { connected?: boolean; sent: string[]; failed: { to: string; reason: string }[] }

export function EmailPanel() {
  const saved = useFormFields(([f]) => String(f.recipients?.value || ''))
  const [status, setStatus] = useState<EmailStatus | null>(null)
  const [key, setKey] = useState('')
  const [busy, setBusy] = useState('')
  const [say, setSay] = useState<{ ok: boolean; text: string } | null>(null)

  const load = () => api<EmailStatus>('/globals/email-settings/status').then(setStatus).catch((e: Error) => setSay({ ok: false, text: e.message }))
  useEffect(() => { void load() }, [])

  const run = async (what: 'connect' | 'test' | 'disconnect') => {
    setBusy(what)
    setSay(null)
    try {
      const r = await api<Result>(`/globals/email-settings/${what}`, 'POST', what === 'connect' ? { key } : {})
      if (what === 'connect' && r.connected) setKey('')
      if (what !== 'disconnect') {
        const parts = [r.sent.length ? `Test email sent to ${r.sent.join(', ')}. Look in the inbox, and in spam the first time.` : '', ...r.failed.map((f) => `${f.to ? `${f.to}: ` : ''}${f.reason}`)]
        setSay({ ok: !r.failed.length, text: parts.filter(Boolean).join(' ') })
      }
      await load()
    } catch (e) {
      setSay({ ok: false, text: (e as Error).message })
    } finally {
      setBusy('')
    }
  }

  if (!status) return <div className="dre-card dre-email" aria-busy="true"><p>{say?.text || 'Checking…'}</p></div>
  const to = status.recipients.join(', ')
  return (
    <section className="dre-card dre-email">
      <h2>{status.connected ? 'Email alerts are on' : 'Connect email once'}</h2>
      {status.connected ? (
        <>
          <p>New enquiries go to {to || 'nobody yet. Add an address below and save'}.</p>
          {status.testSender && (
            <div className="dre-say dre-say--wait">
              <strong>One step left, so that email reaches everyone</strong>
              <p>The sender is still Resend&rsquo;s test address, and that one can only write to the owner of the Resend account. Other people on the list and your clients get nothing yet.</p>
              <ol>
                <li>In Resend, open <a href="https://resend.com/domains" target="_blank" rel="noreferrer">Domains</a>, press Add domain and type mail.dcastalia.com.</li>
                <li>Choose to set it up through Cloudflare and approve it with the Cloudflare login of dcastalia.com. Your normal Gmail is not touched.</li>
                <li>When it says Verified, set the sender address below to hello@mail.dcastalia.com, save, and send a test.</li>
              </ol>
            </div>
          )}
          <div className="dre-email__row">
            <button type="button" className="dre-btn" disabled={!!busy} onClick={() => run('test')}>{busy === 'test' ? 'Sending…' : 'Send a test email'}</button>
            {!status.fromServer && <button type="button" className="dre-btn dre-btn--ghost" disabled={!!busy} onClick={() => run('disconnect')}>{busy === 'disconnect' ? 'Turning off…' : 'Turn off alerts'}</button>}
          </div>
        </>
      ) : (
        <>
          <p>Emails go out through Resend, which is free for up to 100 emails a day.</p>
          <ol>
            <li>Open a free account at <a href="https://resend.com/signup" target="_blank" rel="noreferrer">resend.com</a> with {status.recipients[0] || 'the address that should get the alerts'}. Use that same address, because a new account can only send to its own email.</li>
            <li>In Resend, open <a href="https://resend.com/api-keys" target="_blank" rel="noreferrer">API keys</a>, press Create API key, choose &ldquo;Sending access&rdquo; and copy the key.</li>
            <li>Paste it here.</li>
          </ol>
          <div className="dre-email__row">
            <label className="dre-field">
              <span>Resend key</span>
              <input
                type="text" className="dre-secret" value={key} placeholder="re_" autoComplete="off" spellCheck={false} data-1p-ignore data-lpignore="true"
                onChange={(e) => setKey(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (key.trim()) void run('connect') } }}
              />
            </label>
            <button type="button" className="dre-btn" disabled={!!busy || !key.trim()} onClick={() => run('connect')}>{busy === 'connect' ? 'Connecting…' : 'Connect and send a test'}</button>
          </div>
          <p className="dre-email__small">The key is stored encrypted and is never shown again.</p>
        </>
      )}
      {say && <p className={`dre-say${say.ok ? '' : ' dre-say--bad'}`} role="status">{say.text}</p>}
      {to !== saved.split(/[\s,;]+/).filter(Boolean).join(', ') && <p className="dre-email__small">Press Save to use the new address.</p>}
    </section>
  )
}
