'use client'
import { useEffect, useRef, useState } from 'react'
import { EASE, gsap, prefersReducedMotion } from '../../lib/motion'

type Group = { id?: string | null; title: string; items?: { id?: string | null; text: string }[] | null }

const ICONS = [
  // brand & design: triangle
  <path key="a" d="M8 2.5 13.5 12h-11z" />,
  // websites: browser window
  <g key="b"><rect x="2" y="3" width="12" height="10" rx="1" /><path d="M2 6h12" /></g>,
  // software & apps: phone
  <g key="c"><rect x="4.5" y="1.5" width="7" height="13" rx="1.2" /><path d="M7 12.5h2" /></g>,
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
                  <ul>
                    {(g.items || []).map((it, j) => <li key={it.id || j}>{it.text}</li>)}
                  </ul>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
