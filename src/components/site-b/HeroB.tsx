import Image from 'next/image'
import type { CSSProperties } from 'react'
import type { Img } from '../../lib/getData'
import { ClientLogo } from '../site/ClientLogo'

type Stat = { id?: string | null; value: number; suffix?: string | null; label: string; note?: string | null }
export type Lit = { id: number | string; name: string; img: Img; href?: string | null }

/**
 * The building. A 6 x 8 grid of window bays with a stepped roofline; `.` is sky.
 * C = a double-height window with a project cover (its top-left bay), L = a client logo, d = unlit.
 * Covers and logos are taken in the admin's order, so changing the order there changes the building.
 */
const PLAN = [
  '. . C - . .',
  '. . - - L d',
  '. . L L C -',
  'C - d L - -',
  '- - C - L L',
  'L L - - C -',
  'C - L d - -',
  '- - L L L d',
]

type Bay = { r: number; c: number; kind: 'cover' | 'logo' | 'dark' }
const BAYS: Bay[] = PLAN.flatMap((row, r) =>
  row.split(' ').flatMap((x, c): Bay[] => (x === 'C' ? [{ r, c, kind: 'cover' }] : x === 'L' ? [{ r, c, kind: 'logo' }] : x === 'd' ? [{ r, c, kind: 'dark' }] : [])),
)
/** Wings of the building: first column, first row, columns wide. */
const WINGS = [[0, 3, 2], [2, 0, 2], [4, 1, 2]]

export function HeroB({ title, subtitle, stats, trust, meetingUrl, covers, logos }: {
  title: string
  subtitle?: string | null
  stats: Stat[]
  trust: string
  meetingUrl: string
  covers: Lit[]
  logos: Lit[]
}) {
  let ci = 0
  let li = 0
  const ext = /^https?:/.test(meetingUrl) ? { target: '_blank', rel: 'noreferrer' } : {}
  return (
    <section className="b-hero" id="top">
      <div className="b-hero__copy">
        <h1>{title.replace('\n', ' ')}</h1>
        {subtitle && <p className="b-hero__sub">{subtitle}</p>}
        <p className="b-hero__act">
          <a className="b-btn" href={meetingUrl} {...ext}>Book a meeting</a>
          <a className="b-link" href="#work">See the work</a>
        </p>
      </div>

      <div className="b-tower" role="group" aria-label={trust}>
        {WINGS.map(([c, r, w]) => (
          <span key={c} className="b-tower__wing" style={{ '--c': c, '--r': r, '--w': w } as CSSProperties} aria-hidden="true" />
        ))}
        {BAYS.map(({ r, c, kind }, i) => {
          // Lights come on in a loose order, not row by row. Deterministic, so server and client agree.
          const style = { '--c': c, '--r': r, '--t': `${((i * 7) % BAYS.length) * 38}ms` } as CSSProperties
          if (kind === 'dark') return <span key={i} className="b-bay b-bay--dark" style={style} aria-hidden="true" />
          const item = kind === 'cover' ? covers[ci++] : logos[li++]
          if (!item?.img) return <span key={i} className={`b-bay b-bay--dark${kind === 'cover' ? ' b-bay--2' : ''}`} style={style} aria-hidden="true" />
          const body = kind === 'cover'
            ? <Image src={item.img.url} alt="" fill sizes="(min-width: 1024px) 20vw, 50vw" loading={ci <= 2 ? 'eager' : 'lazy'} fetchPriority={ci === 1 ? 'high' : undefined} />
            : <ClientLogo logo={item.img} name={item.name} variant="bay" />
          const cls = `b-bay b-bay--${kind}${kind === 'cover' ? ' b-bay--2' : ''}`
          return item.href
            ? <a key={i} className={cls} style={style} href={item.href} target="_blank" rel="noreferrer" aria-label={item.name}>{body}<span className="b-bay__name">{item.name}</span></a>
            : <span key={i} className={cls} style={style}>{body}<span className="b-bay__name">{item.name}</span></span>
        })}
      </div>

      <dl className="b-stats">
        {stats.map((s, i) => (
          <div key={s.id || i}>
            <dt>{s.label}</dt>
            <dd>{s.value}{s.suffix}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
