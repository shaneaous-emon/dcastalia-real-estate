'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Img } from '../../lib/getData'
import { EASE, gsap, prefersReducedMotion, ScrollTrigger } from '../../lib/motion'
import { Arrow } from './Arrow'

export type WorkItem = {
  id: number | string
  name: string
  description: string
  url?: string | null
  linkType?: string | null
  thumb: Img
}

const LABEL: Record<string, string> = { live: 'Visit site', case: 'Case study', behance: 'Behance' }

function Card({ w, order, hidden }: { w: WorkItem; order: number; hidden?: boolean }) {
  const label = LABEL[w.linkType || 'live'] || 'Visit site'
  const inner = (
    <>
      <div className="work__media">
        {w.thumb ? (
          <span className="work__img">
            <Image src={w.thumb.url} alt={w.thumb.alt || `${w.name} website`} fill sizes="(min-width: 768px) 44vw, 90vw" />
          </span>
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
    <article className="work" style={{ order }} hidden={hidden}>
      {w.url ? (
        <a href={w.url} target="_blank" rel="noreferrer" aria-label={`${w.name}: ${label}`}>{inner}</a>
      ) : (
        <div>{inner}</div>
      )}
    </article>
  )
}

export function Works({
  title,
  subtitle,
  items,
  desktopInitial = 6,
  mobileInitial = 4,
  mobileLayout = 'stack',
  moreLabel = 'Show more projects',
}: {
  title: string
  subtitle?: string | null
  items: WorkItem[]
  desktopInitial?: number | null
  mobileInitial?: number | null
  mobileLayout?: 'stack' | 'slider' | null
  moreLabel?: string | null
}) {
  const root = useRef<HTMLElement>(null)
  const sliderRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [activeSlide, setActiveSlide] = useState(0)

  const deskLimit = Math.max(2, desktopInitial || 6)
  const mobLimit = Math.max(1, mobileInitial || 4)
  const mode = mobileLayout === 'slider' ? 'slider' : 'stack'

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const sync = () => {
      setIsMobile(mq.matches)
      requestAnimationFrame(() => ScrollTrigger.refresh())
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Active slide tracker for horizontal drag-to-scroll mobile slider mode
  const updateSlide = useCallback(() => {
    const t = sliderRef.current
    if (!t) return
    const card = t.firstElementChild as HTMLElement | null
    const step = card ? card.offsetWidth + parseFloat(getComputedStyle(t).columnGap || '14') : 1
    setActiveSlide(Math.max(0, Math.min(items.length - 1, Math.round(t.scrollLeft / step))))
  }, [items.length])

  useEffect(() => {
    if (!isMobile || mode !== 'slider') return
    const t = sliderRef.current
    if (!t) return
    updateSlide()
    t.addEventListener('scroll', updateSlide, { passive: true })

    // Pointer drag-to-scroll support for desktop testing & touch-like mouse dragging
    let down = false
    let startX = 0
    let startLeft = 0
    let dragged = false
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      down = true
      dragged = false
      startX = e.clientX
      startLeft = t.scrollLeft
      t.classList.add('is-dragging')
    }
    const onMove = (e: PointerEvent) => {
      if (!down) return
      const dx = e.clientX - startX
      if (Math.abs(dx) > 6) dragged = true
      t.scrollLeft = startLeft - dx
    }
    const onUp = () => {
      down = false
      t.classList.remove('is-dragging')
    }
    const onClick = (e: MouseEvent) => {
      if (dragged) {
        e.preventDefault()
        dragged = false
      }
    }
    t.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    t.addEventListener('click', onClick, true)
    return () => {
      t.removeEventListener('scroll', updateSlide)
      t.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      t.removeEventListener('click', onClick, true)
    }
  }, [isMobile, mode, updateSlide])

  // Covers reveal with a clip-path as they enter. On desktop each cover also drifts a few pixels
  // inside its own frame while it crosses the screen. Nothing outside the frame ever moves, so the
  // layout (gaps, the "Show more" button, the next section) stays exactly where CSS puts it.
  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.work:not([hidden]) .work__media').forEach((m) => {
        gsap.fromTo(
          m,
          { clipPath: 'inset(10% 0% 0% 0%)', opacity: 0.001 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 1.15,
            ease: EASE,
            scrollTrigger: { trigger: m, start: 'top 90%', once: true },
          },
        )
      })
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px) and (pointer: fine)', () => {
        gsap.utils.toArray<HTMLElement>('.work:not([hidden]) .work__img').forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -2.1 },
            { yPercent: 2.1, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
          )
        })
      })
    }, el)
    return () => ctx.revert()
  }, [items.length, mode, expanded])

  const handleLoadMore = () => {
    setExpanded(true)
    requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      if (!prefersReducedMotion() && root.current) {
        const newlyShown = root.current.querySelectorAll('.work')
        const startIdx = isMobile ? mobLimit : deskLimit
        const targets = Array.from(newlyShown).slice(startIdx)
        if (targets.length) {
          gsap.fromTo(targets, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: EASE, stagger: 0.08 })
        }
      }
    })
  }

  const goToSlide = (i: number) => {
    const t = sliderRef.current
    const card = t?.children[i] as HTMLElement | undefined
    if (t && card) t.scrollTo({ left: card.offsetLeft - t.offsetLeft, behavior: 'smooth' })
  }

  if (!items.length) return null
  const heading = title.split('\n')
  const indexed = items.map((w, i) => ({ w, i }))
  const colA = indexed.filter(({ i }) => i % 2 === 0)
  const colB = indexed.filter(({ i }) => i % 2 === 1)

  const currentLimit = isMobile ? mobLimit : deskLimit
  const showSlider = isMobile && mode === 'slider'
  const remaining = items.length - currentLimit
  const showMoreBtn = !showSlider && !expanded && remaining > 0

  return (
    <section id="work" className="section section--paper works" ref={root}>
      <div className="wrap">
        <header className="section-head">
          <h2 className="section-title">
            {heading[0]}<br className="br-desktop" />{' '}<span className="muted">{heading.slice(1).join(' ')}</span>
          </h2>
          {subtitle && <p className="section-sub">{subtitle}</p>}
        </header>

        {showSlider ? (
          <>
            <div className="works__slider" ref={sliderRef} role="region" aria-label="Selected projects">
              {items.map((w, i) => (
                <Card key={w.id} w={w} order={i} />
              ))}
            </div>
            <div className="works__slider-foot">
              <div className="dots dots--visible" role="tablist" aria-label="Choose project">
                {items.map((w, i) => (
                  <button
                    key={w.id}
                    type="button"
                    role="tab"
                    aria-selected={activeSlide === i}
                    aria-label={`Project ${i + 1}: ${w.name}`}
                    className={activeSlide === i ? 'is-active' : ''}
                    onClick={() => goToSlide(i)}
                  />
                ))}
              </div>
              <span className="works__counter" aria-live="polite">
                {String(activeSlide + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </span>
            </div>
          </>
        ) : (
          <div className="works__grid">
            <div className="works__col works__col--a">
              {colA.map(({ w, i }) => (
                <Card key={w.id} w={w} order={i} hidden={!expanded && i >= currentLimit} />
              ))}
            </div>
            <div className="works__col works__col--b">
              {colB.map(({ w, i }) => (
                <Card key={w.id} w={w} order={i} hidden={!expanded && i >= currentLimit} />
              ))}
            </div>
          </div>
        )}

        {showMoreBtn && (
          <div className="works__more">
            <button type="button" className="btn btn--outline" onClick={handleLoadMore}>
              {moreLabel || 'Show more projects'}
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                <path d="M5 0v10M0 5h10" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
