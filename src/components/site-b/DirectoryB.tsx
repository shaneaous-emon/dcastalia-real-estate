'use client'
import { useMemo, useState } from 'react'
import { ClientLogo } from '../site/ClientLogo'
import type { WallClient } from '../site/ClientWall'

/** The lobby board: every brand on one list, with a search box. Order comes from the admin. */
export function DirectoryB({ title, subtitle, clients, mobileInitial, moreLabel }: { title: string; subtitle?: string | null; clients: WallClient[]; mobileInitial: number; moreLabel: string }) {
  const [q, setQ] = useState('')
  const [all, setAll] = useState(false)
  const term = q.trim().toLowerCase()
  const shown = useMemo(() => new Set(clients.filter((c) => c.name.toLowerCase().includes(term)).map((c) => c.id)), [clients, term])
  if (!clients.length) return null
  const [a, ...b] = title.split('\n')
  return (
    <section id="clients" className="b-dir">
      <div className="b-wrap">
        <header className="b-sec">
          <h2>{a} <br />{b.join(' ')}</h2>
          <div className="b-dir__find">
            {subtitle && <p id="b-dir-hint">{subtitle}</p>}
            <input type="search" name="brand" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a brand" aria-label="Find a brand" aria-describedby="b-dir-hint" autoComplete="off" />
          </div>
        </header>
        <ul className={`b-dir__list${all || term ? ' is-all' : ''}`} style={{ '--m': mobileInitial } as React.CSSProperties}>
          {clients.map((c, i) => {
            const links = [
              !c.archived && c.liveUrl ? [c.liveUrl, 'Visit site'] : null,
              c.caseStudyUrl ? [c.caseStudyUrl, 'Case study'] : null,
              c.behanceUrl ? [c.behanceUrl, 'Behance'] : null,
            ].filter(Boolean) as [string, string][]
            return (
              <li key={c.id} hidden={!shown.has(c.id)} data-late={i >= mobileInitial || undefined}>
                <span className="b-dir__logo"><ClientLogo logo={c.logo} name={c.name} variant="bay" /></span>
                <span className="b-dir__text">
                  <strong>{c.name}</strong>
                  <span>
                    {links.map(([href, label]) => <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={`${c.name}: ${label}`}>{label}</a>)}
                    {!links.length && c.archived && <i>Archive</i>}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
        <p className="b-dir__none" role="status">{shown.size === 0 ? `No brand on the list matches “${q.trim()}”.` : ''}</p>
        {!all && !term && clients.length > mobileInitial && (
          <p className="b-more b-more--m"><button type="button" className="b-btn b-btn--ink" onClick={() => setAll(true)}>{moreLabel}</button></p>
        )}
      </div>
    </section>
  )
}
