'use client'
import Image from 'next/image'
import { useEffect, useRef } from 'react'
import type { Img } from '../../lib/getData'
import { EASE, gsap, prefersReducedMotion } from '../../lib/motion'
import { Arrow } from './Arrow'

export type WorkItem = { id: number | string; name: string; description: string; url?: string | null; linkType?: string | null; thumb: Img }

const LABEL: Record<string, string> = { live: 'Visit site', case: 'Case study', behance: 'Behance' }

function Card({ w, order }: { w: WorkItem; order: number }) {
  const label = LABEL[w.linkType || 'live'] || 'Visit site'
  const inner = (
    <>
      <div className="work__media">
        {w.thumb ? (
          <Image src={w.thumb.url} alt={w.thumb.alt || `${w.name} website`} fill sizes="(min-width: 768px) 44vw, 92vw" />
        ) : (
          <span className="work__placeholder">{w.name}</span>
        )}
      </div>
      <div className="work__meta">
        <div>
          <h3 className="work__name">{w.name}</h3>
          <p className="work__desc">{w.description}</p>
        </div>
        {w.url && <span className="text-link">{label}<Arrow /></span>}
      </div>
    </>
  )
  return (
    <article className="work" style={{ order }}>
      {w.url ? (
        <a href={w.url} target="_blank" rel="noreferrer" aria-label={`${w.name}: ${label}`}>{inner}</a>
      ) : (
        <div>{inner}</div>
      )}
    </article>
  )
}

export function Works({ title, subtitle, items }: { title: string; subtitle?: string | null; items: WorkItem[] }) {
  const root = useRef<HTMLElement>(null)
  const indexed = items.map((w, i) => ({ w, i }))
  const colA = indexed.filter(({ i }) => i % 2 === 0)
  const colB = indexed.filter(({ i }) => i % 2 === 1)

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.work__media').forEach((m) => {
        gsap.fromTo(m, { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.001 }, {
          clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1.2, ease: EASE,
          scrollTrigger: { trigger: m, start: 'top 88%', once: true },
        })
      })
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px)', () => {
        gsap.fromTo('.works__col--b', { yPercent: -4 }, {
          yPercent: 6, ease: 'none',
          scrollTrigger: { trigger: '.works__grid', start: 'top bottom', end: 'bottom top', scrub: true },
        })
        gsap.fromTo('.works__col--a', { yPercent: 2 }, {
          yPercent: -2, ease: 'none',
          scrollTrigger: { trigger: '.works__grid', start: 'top bottom', end: 'bottom top', scrub: true },
        })
      })
    }, el)
    return () => ctx.revert()
  }, [])

  if (!items.length) return null
  const heading = title.split('\n')
  return (
    <section id="work" className="section section--paper works" ref={root}>
      <div className="wrap">
        <header className="section-head">
          <h2 className="section-title">
            {heading[0]}<br className="br-desktop" />{' '}<span className="muted">{heading.slice(1).join(' ')}</span>
          </h2>
          {subtitle && <p className="section-sub">{subtitle}</p>}
        </header>
        <div className="works__grid">
          <div className="works__col works__col--a">{colA.map(({ w, i }) => <Card key={w.id} w={w} order={i} />)}</div>
          <div className="works__col works__col--b">{colB.map(({ w, i }) => <Card key={w.id} w={w} order={i} />)}</div>
        </div>
      </div>
    </section>
  )
}
