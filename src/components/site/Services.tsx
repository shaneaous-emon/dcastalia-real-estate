'use client'
import { useEffect, useRef, useState } from 'react'
import { EASE, gsap, prefersReducedMotion } from '../../lib/motion'

type Group = { id?: string | null; title: string; problem?: string | null; items?: { id?: string | null; text: string }[] | null }

const ICONS = [
  // launch: a building going up
  <g key="a"><path d="M3 14V4.5L8 2l5 2.5V14" /><path d="M6.5 14v-3h3v3M6.5 6.5h3M6.5 8.75h3" /></g>,
  // buyers: location pin
  <g key="b"><path d="M8 14.5s4.5-4.2 4.5-7.8A4.5 4.5 0 0 0 3.5 6.7C3.5 10.3 8 14.5 8 14.5z" /><circle cx="8" cy="6.6" r="1.6" /></g>,
  // handover: key
  <g key="c"><circle cx="5.2" cy="10.8" r="2.7" /><path d="M7.2 8.8 13.5 2.5M11 5l1.8 1.8M9.4 6.6l1.3 1.3" /></g>,
]

export function Services({ title, subtitle, groups }: { title: string; subtitle?: string | null; groups: Group[] }) {
  const [open, setOpen] = useState(1)
  const root = useRef<HTMLElement>(null)
  const heading = title.split('\n')

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion() || !window.matchMedia('(min-width: 768px)').matches) return
    const grid = el.querySelector<HTMLElement>('.services__grid')
    if (!grid) return
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return
        io.disconnect()
        gsap.fromTo(
          el.querySelectorAll('.svc'),
          { y: 24, opacity: 0.01 },
          { y: 0, opacity: 1, duration: 1.0, ease: EASE, stagger: 0.11 },
        )
      },
      { rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(grid)
    return () => io.disconnect()
  }, [])

  return (
    <section id="services" className="section section--dark services" ref={root}>
      <div className="wrap">
        <header className="section-head">
          <h2 className="section-title">
            {heading[0]}<br className="br-desktop" />{' '}<span className="muted">{heading.slice(1).join(' ')}</span>
          </h2>
          {subtitle && <p className="section-sub">{subtitle}</p>}
        </header>
        <div className="services__grid">
          {groups.map((g, i) => {
            const isOpen = open === i
            const panelId = `svc-${i}`
            return (
              <div className={`svc${isOpen ? ' is-open' : ''}`} key={g.id || i}>
                <h3 className="svc__title">
                  <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpen(isOpen ? -1 : i)}>
                    <span>{g.title}</span>
                    <svg className="svc__icon" width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
                      {ICONS[i % ICONS.length]}
                    </svg>
                    <span className="svc__plus" aria-hidden="true" />
                  </button>
                </h3>
                <div className="svc__panel" id={panelId}>
                  <div className="svc__body">
                  {g.problem && <p className="svc__problem">{g.problem}</p>}
                  <ul>
                    {(g.items || []).map((it, j) => <li key={it.id || j}>{it.text}</li>)}
                  </ul>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
