import type { Img } from '../../lib/getData'
import { ClientLogo } from './ClientLogo'

type Item = { id: number | string; name: string; logo: Img }

function Row({ items, dir }: { items: Item[]; dir: 'left' | 'right' }) {
  // The list is rendered twice so the loop is seamless; the copy is hidden from assistive tech.
  return (
    <div className={`marquee__row marquee__row--${dir}`}>
      <div className="marquee__track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="marquee__list" aria-hidden={copy === 1 || undefined}>
            {items.map((c) => (
              <li key={`${copy}-${c.id}`} className="marquee__item">
                <ClientLogo logo={c.logo} name={c.name} sizes="160px" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}

export function Marquee({ title, items }: { title: string; items: Item[] }) {
  if (!items.length) return null
  const half = Math.ceil(items.length / 2)
  const a = items.slice(0, half)
  const b = items.slice(half)
  return (
    <section className="marquee" aria-label={title}>
      <p className="marquee__title wrap">{title}</p>
      <Row items={a} dir="left" />
      {b.length > 0 && <Row items={b} dir="right" />}
    </section>
  )
}
