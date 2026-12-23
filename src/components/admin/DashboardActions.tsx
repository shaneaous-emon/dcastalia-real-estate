'use client'
import { toast } from '@payloadcms/ui'
import { useState } from 'react'
import { type CopyMode, whatsappList } from '../../lib/clientLinks'

type ClientRow = {
  id: number | string
  name: string
  liveUrl?: string | null
  caseStudyUrl?: string | null
  behanceUrl?: string | null
  archived?: boolean | null
}

export type LayoutProps = {
  worksDesktopInitial: number
  worksMobileInitial: number
  worksMobileLayout: 'stack' | 'slider'
  clientsInitial: number
  clientsMobileInitial: number
}

const MODE_LABELS: { value: CopyMode; label: string }[] = [
  { value: 'best', label: 'Best link (WhatsApp)' },
  { value: 'live', label: 'Live sites only' },
  { value: 'case', label: 'Case studies only' },
  { value: 'all', label: 'All links' },
  { value: 'names', label: 'Names only' },
]

export function DashboardActions({ initial }: { initial: LayoutProps }) {
  const [copyMode, setCopyMode] = useState<CopyMode>('best')
  const [copying, setCopying] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)

  const [worksDesktop, setWorksDesktop] = useState(initial.worksDesktopInitial)
  const [worksMobile, setWorksMobile] = useState(initial.worksMobileInitial)
  const [mobileLayout, setMobileLayout] = useState<'stack' | 'slider'>(initial.worksMobileLayout)
  const [clientsDesktop, setClientsDesktop] = useState(initial.clientsInitial)
  const [clientsMobile, setClientsMobile] = useState(initial.clientsMobileInitial)
  const [saving, setSaving] = useState(false)

  const fetchClientsText = async (mode: CopyMode) => {
    const res = await fetch('/api/clients?limit=2000&depth=0&sort=_order&where[published][equals]=true', { credentials: 'include' })
    if (!res.ok) throw new Error('Could not load client list')
    const data = (await res.json()) as { docs: ClientRow[] }
    return whatsappList(data.docs, mode)
  }

  const handleCopy = async () => {
    setCopying(true)
    try {
      const text = await fetchClientsText(copyMode)
      if (!text) {
        toast.info('No matching clients found for this filter.')
        return
      }
      await navigator.clipboard.writeText(text)
      const count = text.split('\n').length
      toast.success(`Copied ${count} real estate brands to clipboard.`)
    } catch (e) {
      toast.error(`Copy failed: ${(e as Error).message}`)
    } finally {
      setCopying(false)
    }
  }

  const handlePreview = async () => {
    if (preview !== null) {
      setPreview(null)
      return
    }
    setCopying(true)
    try {
      const text = await fetchClientsText(copyMode)
      setPreview(text || 'No clients match this filter.')
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setCopying(false)
    }
  }

  const saveLayout = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/globals/page-content', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          worksDesktopInitial: Math.max(2, Number(worksDesktop) || 20),
          worksMobileInitial: Math.max(1, Number(worksMobile) || 20),
          worksMobileLayout: mobileLayout,
          clientsInitial: Math.max(4, Number(clientsDesktop) || 16),
          clientsMobileInitial: Math.max(4, Number(clientsMobile) || 10),
        }),
      })
      if (!res.ok) throw new Error((await res.text()).slice(0, 160))
      toast.success('Live display settings updated. Public page refreshed.')
    } catch (e) {
      toast.error(`Save failed: ${(e as Error).message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="dre-dash-grid">
      <div className="dre-panel">
        <div className="dre-panel__head">
          <div>
            <h2>Share real estate client list</h2>
            <p>Copy your numbered client list with verified links in the exact order shown on the page.</p>
          </div>
          <a className="dre-inline-link" href="/admin/collections/clients">Manage serial order →</a>
        </div>
        <div className="dre-mode-pills" role="radiogroup" aria-label="Copy format">
          {MODE_LABELS.map((m) => (
            <button
              key={m.value}
              type="button"
              className={`dre-pill${copyMode === m.value ? ' is-active' : ''}`}
              onClick={() => { setCopyMode(m.value); setPreview(null) }}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="dre-panel__actions">
          <button type="button" className="dre-btn" onClick={handleCopy} disabled={copying}>
            {copying ? 'Preparing…' : 'Copy for WhatsApp'}
          </button>
          <button type="button" className="dre-btn dre-btn--ghost" onClick={handlePreview} disabled={copying}>
            {preview !== null ? 'Hide preview' : 'Preview list'}
          </button>
        </div>
        {preview !== null && (
          <pre className="dre-preview">{preview}</pre>
        )}
      </div>

      <div className="dre-panel">
        <div className="dre-panel__head">
          <div>
            <h2>Display &amp; mobile layout</h2>
            <p>Control how many projects &amp; clients appear initially and switch Selected Work mobile layout live.</p>
          </div>
          <a className="dre-inline-link" href="/admin/collections/works">Edit selected work →</a>
        </div>

        <div className="dre-controls-grid">
          <label className="dre-field">
            <span>Selected work (Desktop)</span>
            <input
              type="number"
              min={2}
              max={48}
              value={worksDesktop}
              onChange={(e) => setWorksDesktop(Number(e.target.value))}
            />
          </label>
          <label className="dre-field">
            <span>Selected work (Mobile)</span>
            <input
              type="number"
              min={1}
              max={48}
              value={worksMobile}
              onChange={(e) => setWorksMobile(Number(e.target.value))}
            />
          </label>
          <label className="dre-field">
            <span>Client wall (Desktop)</span>
            <input
              type="number"
              min={4}
              max={100}
              value={clientsDesktop}
              onChange={(e) => setClientsDesktop(Number(e.target.value))}
            />
          </label>
          <label className="dre-field">
            <span>Client wall (Mobile)</span>
            <input
              type="number"
              min={4}
              max={50}
              value={clientsMobile}
              onChange={(e) => setClientsMobile(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="dre-field dre-field--full">
          <span>Selected work — Mobile layout</span>
          <div className="dre-seg">
            <button
              type="button"
              className={mobileLayout === 'stack' ? 'is-active' : ''}
              onClick={() => setMobileLayout('stack')}
            >
              Stacked + Load more
            </button>
            <button
              type="button"
              className={mobileLayout === 'slider' ? 'is-active' : ''}
              onClick={() => setMobileLayout('slider')}
            >
              Horizontal drag-to-scroll
            </button>
          </div>
        </div>

        <div className="dre-panel__actions">
          <button type="button" className="dre-btn" onClick={saveLayout} disabled={saving}>
            {saving ? 'Saving…' : 'Save layout settings'}
          </button>
        </div>
      </div>
    </div>
  )
}
