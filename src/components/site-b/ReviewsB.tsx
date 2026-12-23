'use client'
import { useRef } from 'react'
import { REVIEW_MS, useSlider } from '../../lib/useSlider'

type Rating = { id?: string | null; value?: string | null; title: string; note?: string | null }
type Quote = { id: number | string; quote: string; author: string; role?: string | null; company?: string | null }

export function ReviewsB({ title, ratings, quotes, linkLabel, linkUrl }: { title: string; ratings: Rating[]; quotes: Quote[]; linkLabel?: string | null; linkUrl?: string | null }) {
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const { canPrev, canNext, go } = useSlider(track, bar, REVIEW_MS)
  const [a, ...b] = title.split('\n')
  return (
    <section className="b-rev">
      <div className="b-wrap">
        <div className="b-rev__top">
          <h2>{a} <br />{b.join(' ')}</h2>
          <ul>
            {ratings.map((r, i) => (
              <li key={r.id || i}>
                <strong>{r.value ? `${r.value} on ${r.title}` : r.title}</strong>
                {r.note && <span>{r.note}</span>}
              </li>
            ))}
          </ul>
        </div>
        <div className="b-rev__quotes" ref={track} tabIndex={0} role="region" aria-label="Client reviews">
          {quotes.map((q) => (
            <figure key={q.id}>
              <blockquote>{q.quote}</blockquote>
              <figcaption><strong>{q.author}</strong><span>{[q.role, q.company].filter(Boolean).join(', ')}</span></figcaption>
            </figure>
          ))}
        </div>
        <div className="b-rev__foot">
          {linkUrl && linkLabel ? <a className="b-link" href={linkUrl} target="_blank" rel="noreferrer">{linkLabel}</a> : <span />}
          {quotes.length > 1 && (
            <div className="b-rev__nav">
              <div className="slider-bar" ref={bar} aria-hidden="true"><span /></div>
              <button type="button" onClick={() => go(-1)} disabled={!canPrev} aria-label="Previous review">
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 2.5 4 6l3.5 3.5" stroke="currentColor" fill="none" strokeWidth="1.3" /></svg>
              </button>
              <button type="button" onClick={() => go(1)} disabled={!canNext} aria-label="Next review">
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6 4.5 9.5" stroke="currentColor" fill="none" strokeWidth="1.3" /></svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
