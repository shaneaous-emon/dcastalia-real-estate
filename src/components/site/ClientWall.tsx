'use client'
import { useEffect, useState } from 'react'
import type { Img } from '../../lib/getData'
import { Arrow } from './Arrow'
import { ClientLogo } from './ClientLogo'

export type WallClient = {
  id: number | string
  name: string
  logo: Img
  liveUrl?: string | null
  caseStudyUrl?: string | null
  behanceUrl?: string | null
  archived?: boolean | null
}

function Links({ c }: { c: WallClient }) {
  const links = [
    !c.archived && c.liveUrl ? { href: c.liveUrl, label: 'Visit site' } : null,
    c.caseStudyUrl ? { href: c.caseStudyUrl, label: 'Case study' } : null,
    c.behanceUrl ? { href: c.behanceUrl, label: 'Behance' } : null,
  ].filter(Boolean) as { href: string; label: string }[]
  if (!links.length) return c.archived ? <span className="client__archive">Archive</span> : null
  return (
    <>
      {links.map((l) => (
        <a key={l.label} className="text-link" href={l.href} target="_blank" rel="noreferrer" aria-label={`${c.name}: ${l.label}`}>
          {l.label}<Arrow />
        </a>
      ))}
    </>
  )
}

export function ClientWall({ title, subtitle, clients, initial, moreLabel }: {
  title: string
  subtitle?: string | null
  clients: WallClient[]
  initial: number
  moreLabel: string
}) {
  const [all, setAll] = useState(false)
  const [limit, setLimit] = useState(initial)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const set = () => setLimit(mq.matches ? Math.min(10, initial) : initial)
    set()
    mq.addEventListener('change', set)
    return () => mq.removeEventListener('change', set)
  }, [initial])

  if (!clients.length) return null
  const heading = title.split('\n')
  const hiddenCount = clients.length - limit

  return (
    <section id="clients" className="section section--paper wall">
      <div className="wrap">
        <header className="section-head">
          <h2 className="section-title">
            {heading[0]}<br className="br-desktop" />{' '}<span className="muted">{heading.slice(1).join(' ')}</span>
          </h2>
          {subtitle && <p className="section-sub">{subtitle}</p>}
        </header>
        <ul className="wall__grid">
          {clients.map((c, i) => (
            <li key={c.id} className="client" hidden={!all && i >= limit}>
              <div className="client__logo">
                <ClientLogo logo={c.logo} name={c.name} sizes="(min-width: 768px) 160px, 112px" />
              </div>
              <div className="client__foot">
                <p className="client__name">{c.name}</p>
                <div className="client__links"><Links c={c} /></div>
              </div>
            </li>
          ))}
        </ul>
        {!all && hiddenCount > 0 && (
          <div className="wall__more">
            <button type="button" className="btn btn--outline" onClick={() => setAll(true)}>
              {moreLabel}
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 0v10M0 5h10" stroke="currentColor" strokeWidth="1.2" /></svg>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
