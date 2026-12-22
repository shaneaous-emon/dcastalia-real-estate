'use client'
import { useEffect, useRef, useState } from 'react'
import type { Img } from '../../lib/getData'
import { EASE, gsap, prefersReducedMotion, ScrollTrigger } from '../../lib/motion'
import { Arrow } from './Arrow'
import { ClientLogo } from './ClientLogo'

export type WallClient = {
  id: number | string
  name: string
  logo: Img
  logoOnDark?: boolean | null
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

export function ClientWall({
  title,
  subtitle,
  clients,
  initial,
  mobileInitial = 10,
  moreLabel,
}: {
  title: string
  subtitle?: string | null
  clients: WallClient[]
  initial: number
  mobileInitial?: number | null
  moreLabel: string
}) {
  const root = useRef<HTMLElement>(null)
  const [all, setAll] = useState(false)
  const [limit, setLimit] = useState(initial)
  const mobLim = Math.max(4, mobileInitial || 10)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const set = () => {
      setLimit(mq.matches ? Math.min(mobLim, initial) : initial)
      requestAnimationFrame(() => ScrollTrigger.refresh())
    }
    set()
    mq.addEventListener('change', set)
    return () => mq.removeEventListener('change', set)
  }, [initial, mobLim])

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const grid = el.querySelector<HTMLElement>('.wall__grid')
    if (!grid) return
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return
        io.disconnect()
        const cards = Array.from(el.querySelectorAll<HTMLElement>('.client:not([hidden])')).slice(0, 16)
        if (cards.length) {
          gsap.fromTo(cards, { y: 18, opacity: 0.01 }, { y: 0, opacity: 1, duration: 0.8, ease: EASE, stagger: { amount: 0.35, from: 'start' } })
        }
      },
      { rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(grid)
    return () => io.disconnect()
  }, [])

  const handleShowAll = () => {
    const prevLimit = limit
    setAll(true)
    requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      if (!prefersReducedMotion() && root.current) {
        const revealed = Array.from(root.current.querySelectorAll<HTMLElement>('.client')).slice(prevLimit)
        if (revealed.length) {
          gsap.fromTo(
            revealed,
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75, ease: EASE, stagger: { amount: 0.4, from: 'start' } },
          )
        }
      }
    })
  }

  if (!clients.length) return null
  const heading = title.split('\n')
  const hiddenCount = clients.length - limit

  return (
    <section id="clients" className="section section--paper wall" ref={root}>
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
              <div className={`client__logo${c.logo && c.logoOnDark ? ' client__logo--dark' : ''}`}>
                <ClientLogo logo={c.logo} name={c.name} variant="card" />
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
            <button type="button" className="btn btn--outline" onClick={handleShowAll}>
              {moreLabel}
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 0v10M0 5h10" stroke="currentColor" strokeWidth="1.2" /></svg>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
