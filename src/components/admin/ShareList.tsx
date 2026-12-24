'use client'
import { toast } from '@payloadcms/ui'
import { useState } from 'react'
import { type CopyMode, whatsappList } from '../../lib/clientLinks'
import { api } from './api'

type Row = Parameters<typeof whatsappList>[0][number]

/** The client list as text, ready to paste into WhatsApp. */
export function ShareList() {
  const [mode, setMode] = useState<CopyMode>('best')
  const [busy, setBusy] = useState(false)
  const [text, setText] = useState<string | null>(null)
  const load = async (m: CopyMode) => whatsappList((await api<{ docs: Row[] }>('/clients?limit=2000&depth=0&sort=_order&where[published][equals]=true')).docs, m)
  const run = async (what: 'copy' | 'show') => {
    if (what === 'show' && text !== null) return setText(null)
    setBusy(true)
    try {
      const list = await load(mode)
      if (what === 'show') return setText(list || 'No client matches this choice.')
      await navigator.clipboard.writeText(list)
      toast.success(`${list ? list.split('\n').length : 0} clients copied. Paste them into WhatsApp.`)
    } catch (e) {
      toast.error(`Not copied. ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="dre-share">
      <div className="dre-share__row">
        <select className="dre-select" aria-label="What to copy" value={mode} onChange={(e) => { setMode(e.target.value as CopyMode); setText(null) }}>
          <option value="best">Names with the best link</option>
          <option value="live">Live websites only</option>
          <option value="case">Case studies only</option>
          <option value="all">Names with all links</option>
          <option value="names">Names only</option>
        </select>
        <button type="button" className="dre-btn" disabled={busy} onClick={() => run('copy')}>Copy for WhatsApp</button>
        <button type="button" className="dre-btn dre-btn--ghost" disabled={busy} onClick={() => run('show')}>{text === null ? 'Preview' : 'Hide'}</button>
      </div>
      {text !== null && <pre className="dre-preview">{text}</pre>}
    </div>
  )
}
