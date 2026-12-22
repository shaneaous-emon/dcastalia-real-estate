'use client'
import Image from 'next/image'
import { useState } from 'react'
import type { Img } from '../../lib/getData'

type Item = { id: number | string; name: string; description?: string | null; url?: string | null; linkType?: string | null; thumb: Img }
const LABEL: Record<string, string> = { live: 'Visit site', case: 'Case study', behance: 'Behance' }

export function WorkB({ title, subtitle, items, initial, moreLabel }: { title: string; subtitle?: string | null; items: Item[]; initial: number; moreLabel: string }) {
  const [all, setAll] = useState(false)
  if (!items.length) return null
  const [a, ...b] = title.split('\n')
  // Always an even count, so the last row is never half empty.
  const first = Math.min(items.length, Math.max(2, initial) + (Math.max(2, initial) % 2))
  return (
    <section id="work" className="b-work">
      <div className="b-wrap">
        <header className="b-sec">
          <h2>{a} <br />{b.join(' ')}</h2>
          {subtitle && <p>{subtitle}</p>}
        </header>
        <ul className="b-work__grid">
          {items.map((w, i) => {
            const inner = (
              <>
                <span className="b-work__img">
                  {w.thumb && <Image src={w.thumb.url} alt={w.thumb.alt || `${w.name} website`} fill sizes="(min-width: 768px) 56vw, 100vw" />}
                </span>
                <span className="b-work__cap">
                  <span><strong>{w.name}</strong>{w.description && <small>{w.description}</small>}</span>
                  {w.url && <em>{LABEL[w.linkType || 'live']}</em>}
                </span>
              </>
            )
            return (
              <li key={w.id} hidden={!all && i >= first}>
                {w.url ? <a href={w.url} target="_blank" rel="noreferrer">{inner}</a> : <div>{inner}</div>}
              </li>
            )
          })}
        </ul>
        {!all && items.length > first && (
          <p className="b-more"><button type="button" className="b-btn b-btn--ink" onClick={() => setAll(true)}>{moreLabel}</button></p>
        )}
      </div>
    </section>
  )
}
