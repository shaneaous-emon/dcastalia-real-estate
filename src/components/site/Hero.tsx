'use client'
import { useLayoutEffect, useRef } from 'react'
import { EASE, gsap, prefersReducedMotion } from '../../lib/motion'
import { HeroPixels } from './HeroPixels'

type Stat = { value: number; suffix?: string | null; label: string; note?: string | null; id?: string | null }

const LABELS = ['Project', 'Website', 'Sales software', 'App']

const useIso = typeof window === 'undefined' ? () => {} : useLayoutEffect

export function Hero({ title, subtitle, labels, stats }: { title: string; subtitle?: string | null; labels: string[]; stats: Stat[] }) {
  const root = useRef<HTMLElement>(null)
  const lines = title.split('\n').map((l) => l.trim()).filter(Boolean)

  useIso(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px)', () => {
        gsap.from('.hero__line > span', { yPercent: 110, duration: 1.15, ease: EASE, stagger: 0.12, delay: 0.12 })
      })
      mm.add('(max-width: 767px)', () => {
        // Never hide H1 with opacity: 0 on mobile (protects LCP).
        gsap.from('.hero__line > span', { y: 12, duration: 0.9, ease: EASE, stagger: 0.1 })
      })

      gsap.from('.hero__sub', { y: 16, opacity: 0, duration: 1.05, ease: EASE, delay: 0.42 })

      const nums = el.querySelectorAll<HTMLElement>('[data-count]')
      nums.forEach((n) => (n.textContent = '0'))
      gsap.set('.stat__rule', { scaleX: 0, transformOrigin: '0 50%' })
      gsap.timeline({ scrollTrigger: { trigger: '.hero__stats', start: 'top 92%', once: true } })
        .to('.stat__rule', { scaleX: 1, duration: 1.15, ease: EASE, stagger: 0.15 }, 0)
        .from('.stat__text', { y: 10, opacity: 0, duration: 0.9, ease: EASE, stagger: 0.14 }, 0.15)
        .add(() => {
          nums.forEach((n) => {
            const to = Number(n.dataset.count || 0)
            const obj = { v: 0 }
            gsap.to(obj, { v: to, duration: 1.4, ease: 'power3.out', onUpdate: () => { n.textContent = String(Math.round(obj.v)) } })
          })
        }, 0)
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section id="top" className="hero" ref={root}>
      <div className="wrap hero__main">
        <div className="hero__copy">
          <h1 className="hero__title">
            {lines.map((l, i) => (
              <span key={i} className={`hero__line${i > 0 ? ' is-muted' : ''}`}>
                <span>{l}</span>{' '}
              </span>
            ))}
          </h1>
          {subtitle && <p className="hero__sub">{subtitle}</p>}
        </div>
        <HeroPixels labels={LABELS.map((l, i) => labels[i]?.trim() || l)} />
      </div>
      <div className="wrap hero__stats">
        {stats.map((s, i) => (
          <div className="stat" key={s.id || i}>
            <span className="stat__rule" aria-hidden="true" />
            <p className="stat__num">
              <span data-count={s.value}>{s.value}</span>
              {s.suffix && <sup>{s.suffix}</sup>}
            </p>
            <div className="stat__text">
              <p className="stat__label">{s.label}</p>
              {s.note && <p className="stat__note">{s.note}</p>}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
