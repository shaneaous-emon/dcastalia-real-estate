'use client'
import { useLayoutEffect, useRef } from 'react'
import { EASE, gsap, prefersReducedMotion } from '../../lib/motion'
import { HeroArt } from './HeroArt'

type Stat = { value: number; suffix?: string | null; label: string; note?: string | null; id?: string | null }

const useIso = typeof window === 'undefined' ? () => {} : useLayoutEffect

export function Hero({ title, subtitle, stats }: { title: string; subtitle?: string | null; stats: Stat[] }) {
  const root = useRef<HTMLElement>(null)
  const lines = title.split('\n').map((l) => l.trim()).filter(Boolean)

  useIso(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const ground = el.querySelectorAll<SVGLineElement>('.art-ground')
      const frames = el.querySelectorAll<SVGLineElement>('.art-frame')
      const details = el.querySelectorAll<SVGLineElement>('.art-detail')
      const crane = el.querySelectorAll<SVGLineElement>('.art-crane')
      const hook = el.querySelectorAll<SVGLineElement>('.art-hook')
      const allLines = el.querySelectorAll<SVGLineElement>('.art-line')

      // Architectural blueprint draw sequence: calm, deliberate, layered.
      gsap.set(allLines, { strokeDasharray: 1.04, strokeDashoffset: 1.04 })
      const artTl = gsap.timeline({ delay: 0.15 })
      artTl
        .to(ground, { strokeDashoffset: 0, duration: 1.35, ease: EASE, stagger: 0.1 }, 0)
        .to(frames, { strokeDashoffset: 0, duration: 1.55, ease: EASE, stagger: { amount: 0.55, from: 'start' } }, 0.25)
        .to(details, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: { amount: 1.1, from: 'start' } }, 0.65)
        .to(crane, { strokeDashoffset: 0, duration: 1.5, ease: EASE, stagger: { amount: 0.85, from: 'start' } }, 1.05)
        .to(hook, { strokeDashoffset: 0, duration: 1.15, ease: EASE, stagger: 0.08 }, 1.75)

      // Subtle living motion on the suspended crane hook after it finishes drawing.
      gsap.to('.art-hook-group', {
        y: 5,
        duration: 4.2,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 2.9,
      })

      // Subtle scroll-linked architectural parallax depth on desktop.
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px)', () => {
        gsap.to('.hero__art', {
          y: 56,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 1.1 },
        })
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
      <HeroArt className="hero__art" />
      <div className="wrap hero__body">
        <h1 className="hero__title">
          {lines.map((l, i) => (
            <span key={i} className={`hero__line${i > 0 ? ' is-muted' : ''}`}>
              <span>{l}</span>{' '}
            </span>
          ))}
        </h1>
        {subtitle && <p className="hero__sub">{subtitle}</p>}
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
