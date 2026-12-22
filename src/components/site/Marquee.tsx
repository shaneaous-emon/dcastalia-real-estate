import type { CSSProperties } from 'react'
import type { Img } from '../../lib/getData'
import { ClientLogo } from './ClientLogo'

type Item = { id: number | string; name: string; logo: Img; logoOnDark?: boolean | null }

function Row({ items, dir, speed }: { items: Item[]; dir: 'left' | 'right'; speed: number }) {
  const style = {
    '--dur': `${speed}s`,
    '--dur-mobile': `${Math.max(18, Math.round(speed * 0.75))}s`,
  } as CSSProperties

  return (
    <div className={`marquee__row marquee__row--${dir}`} style={style}>
      <div className="marquee__track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="marquee__list" aria-hidden={copy === 1 || undefined}>
            {items.map((c) => (
              <li key={`${copy}-${c.id}`} className={`marquee__item${c.logoOnDark ? ' marquee__item--light' : ''}`}>
                <ClientLogo logo={c.logo} name={c.name} variant="marquee" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}

export function Marquee({ title, items, speed = 40 }: { title: string; items: Item[]; speed?: number | null }) {
  if (!items.length) return null
  const dur = Math.min(90, Math.max(15, speed || 40))
  const half = Math.ceil(items.length / 2)
  const a = items.slice(0, half)
  const b = items.slice(half)
  return (
    <section className="marquee" aria-label={title}>
      <p className="marquee__title wrap">{title}</p>
      <Row items={a} dir="left" speed={dur} />
      {b.length > 0 && <Row items={b} dir="right" speed={dur} />}
    </section>
  )
}
