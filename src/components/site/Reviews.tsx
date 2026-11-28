'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { EASE, gsap, prefersReducedMotion } from '../../lib/motion'
import { Arrow } from './Arrow'

type Rating = { id?: string | null; value?: string | null; title: string; note?: string | null; showStars?: boolean | null }
type Quote = { id: number | string; quote: string; author: string; role?: string | null; company?: string | null }

function Stars() {
  return (
    <span className="stars" role="img" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="m5 .6 1.3 2.9 3.1.3-2.4 2.1.7 3.1L5 7.4 2.3 9l.7-3.1L.6 3.8l3.1-.3z" fill="currentColor" /></svg>
      ))}
    </span>
  )
}

function Laurel() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      <path d="M6 16c-2.5-1.5-4-4-4-7M14 16c2.5-1.5 4-4 4-7M3 12.5l1.8-.3M2.4 9.6l1.8.2M17 12.5l-1.8-.3M17.6 9.6l-1.8.2" />
      <path d="m10 5 1.2 2.4 2.6.4-1.9 1.8.5 2.6L10 11l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z" />
    </svg>
  )
}

export function Reviews({ title, ratings, quotes, linkLabel, linkUrl }: {
  title: string
  ratings: Rating[]
  quotes: Quote[]
  linkLabel?: string | null
  linkUrl?: string | null
}) {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)

  const update = useCallback(() => {
    const t = track.current
    if (!t) return
    const card = t.firstElementChild as HTMLElement | null
    const step = card ? card.offsetWidth + parseFloat(getComputedStyle(t).columnGap || '0') : 1
    setActive(Math.round(t.scrollLeft / step))
    setCanPrev(t.scrollLeft > 4)
    setCanNext(t.scrollLeft + t.clientWidth < t.scrollWidth - 4)
  }, [])

  useEffect(() => {
    update()
    const t = track.current
    if (!t) return
    t.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)

    // Mouse drag-to-scroll for testimonials track
    let down = false
    let startX = 0
    let startLeft = 0
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      down = true
      startX = e.clientX
      startLeft = t.scrollLeft
      t.classList.add('is-dragging')
    }
    const onMove = (e: PointerEvent) => {
      if (!down) return
      t.scrollLeft = startLeft - (e.clientX - startX)
    }
    const onUp = () => {
      down = false
      t.classList.remove('is-dragging')
    }
    t.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)

    return () => {
      t.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      t.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [update])

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return
        io.disconnect()
        gsap.fromTo(
          el.querySelectorAll('.rating'),
          { y: 16, opacity: 0.01 },
          { y: 0, opacity: 1, duration: 0.85, ease: EASE, stagger: 0.07 },
        )
        gsap.fromTo(
          el.querySelectorAll('.quote'),
          { y: 20, opacity: 0.01 },
          { y: 0, opacity: 1, duration: 0.9, ease: EASE, stagger: 0.09, delay: 0.12 },
        )
      },
      { rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const go = (dir: number) => {
    const t = track.current
    if (!t) return
    const card = t.firstElementChild as HTMLElement | null
    const step = card ? card.offsetWidth + parseFloat(getComputedStyle(t).columnGap || '0') : t.clientWidth
    t.scrollBy({ left: dir * step, behavior: 'smooth' })
  }
  const goTo = (i: number) => {
    const t = track.current
    const card = t?.children[i] as HTMLElement | undefined
    if (t && card) t.scrollTo({ left: card.offsetLeft - t.offsetLeft, behavior: 'smooth' })
  }

  const heading = title.split('\n')
  return (
    <section id="reviews" className="section reviews" ref={root}>
      <div className="wrap">
        <header className="section-head reviews__head">
          <h2 className="section-title">
            {heading[0]}<br className="br-desktop" />{' '}<span className="muted">{heading.slice(1).join(' ')}</span>
          </h2>
          {quotes.length > 1 && (
            <div className="slider-nav" aria-label="Testimonials navigation">
              <button type="button" onClick={() => go(-1)} disabled={!canPrev} aria-label="Previous testimonial">
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 2.5 4 6l3.5 3.5" stroke="currentColor" fill="none" strokeWidth="1.3" /></svg>
              </button>
              <button type="button" onClick={() => go(1)} disabled={!canNext} aria-label="Next testimonial">
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6 4.5 9.5" stroke="currentColor" fill="none" strokeWidth="1.3" /></svg>
              </button>
            </div>
          )}
        </header>

        {ratings.length > 0 && (
          <ul className="ratings">
            {ratings.map((r, i) => (
              <li key={r.id || i} className={`rating${r.value ? '' : ' rating--award'}`}>
                {r.value ? <span className="rating__value">{r.value}</span> : <Laurel />}
                <span className="rating__text">
                  {r.showStars && <Stars />}
                  <strong>{r.title}</strong>
                  {r.note && <small>{r.note}</small>}
                </span>
              </li>
            ))}
          </ul>
        )}

        {quotes.length > 0 && (
          <>
            <div className="quotes" ref={track} tabIndex={0} aria-label="Client testimonials" role="region">
              {quotes.map((q) => (
                <figure key={q.id} className="quote">
                  <span className="quote__mark" aria-hidden="true">&ldquo;</span>
                  <blockquote>{q.quote}</blockquote>
                  <figcaption>
                    <strong>{q.author}</strong>
                    <span>{[q.role, q.company].filter(Boolean).join(', ')}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className="reviews__foot">
              <div className="dots" role="tablist" aria-label="Choose testimonial">
                {quotes.map((q, i) => (
                  <button key={q.id} type="button" role="tab" aria-selected={active === i} aria-label={`Testimonial ${i + 1}`} className={active === i ? 'is-active' : ''} onClick={() => goTo(i)} />
                ))}
              </div>
              {linkUrl && linkLabel && (
                <a className="text-link text-link--dark" href={linkUrl} target="_blank" rel="noreferrer">{linkLabel}<Arrow /></a>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
