'use client'
import { Button, toast } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

type PageContentSlice = {
  worksDesktopInitial?: number | null
  worksMobileInitial?: number | null
  worksMobileLayout?: 'stack' | 'slider' | null
  worksMoreLabel?: string | null
}

export function WorksTools() {
  const [desktop, setDesktop] = useState(6)
  const [mobile, setMobile] = useState(4)
  const [layout, setLayout] = useState<'stack' | 'slider'>('stack')
  const [moreLabel, setMoreLabel] = useState('Show more projects')
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/globals/page-content?depth=0', { credentials: 'include' })
      .then((r) => r.json())
      .then((d: PageContentSlice) => {
        if (d.worksDesktopInitial) setDesktop(d.worksDesktopInitial)
        if (d.worksMobileInitial) setMobile(d.worksMobileInitial)
        if (d.worksMobileLayout === 'slider' || d.worksMobileLayout === 'stack') setLayout(d.worksMobileLayout)
        if (d.worksMoreLabel) setMoreLabel(d.worksMoreLabel)
        setLoaded(true)
      })
      .catch(() => setLoaded(true))
  }, [])

  const save = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/globals/page-content', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          worksDesktopInitial: Math.max(2, Number(desktop) || 6),
          worksMobileInitial: Math.max(1, Number(mobile) || 4),
          worksMobileLayout: layout,
          worksMoreLabel: moreLabel.trim() || 'Show more projects',
        }),
      })
      if (!res.ok) throw new Error((await res.text()).slice(0, 160))
      toast.success('Selected Work layout saved and published.')
    } catch (e) {
      toast.error(`Could not save: ${(e as Error).message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="dre-tools dre-tools--works">
      <div className="dre-tools__head">
        <div>
          <strong>Selected Work Display &amp; Serial Order</strong>
          <p className="dre-tools__note">
            Drag any row by the left handle to rearrange the serial order on the page. Control how many projects load initially on desktop &amp; mobile below.
          </p>
        </div>
        <Button buttonStyle="primary" size="small" margin={false} onClick={save} disabled={!loaded || saving}>
          {saving ? 'Saving…' : 'Save display settings'}
        </Button>
      </div>
      <div className="dre-works-bar">
        <label className="dre-inline-field">
          <span>Desktop initial</span>
          <input type="number" min={2} max={24} value={desktop} onChange={(e) => setDesktop(Number(e.target.value))} />
        </label>
        <label className="dre-inline-field">
          <span>Mobile initial</span>
          <input type="number" min={1} max={24} value={mobile} onChange={(e) => setMobile(Number(e.target.value))} />
        </label>
        <label className="dre-inline-field">
          <span>Mobile layout</span>
          <select value={layout} onChange={(e) => setLayout(e.target.value as 'stack' | 'slider')}>
            <option value="stack">Stacked list + Load more</option>
            <option value="slider">Horizontal drag-to-scroll</option>
          </select>
        </label>
        <label className="dre-inline-field dre-inline-field--wide">
          <span>&ldquo;Load more&rdquo; label</span>
          <input type="text" value={moreLabel} onChange={(e) => setMoreLabel(e.target.value)} />
        </label>
      </div>
    </div>
  )
}
