import type { ComponentProps } from 'react'
import { WorkGrid } from '../site/WorkGrid'

export function WorkB({ title, subtitle, ...grid }: { title: string; subtitle?: string | null } & Omit<ComponentProps<typeof WorkGrid>, 'buttonClass'>) {
  if (!grid.items.length) return null
  const [a, ...b] = title.split('\n')
  return (
    <section id="work" className="b-work">
      <div className="b-wrap">
        <header className="b-sec">
          <h2>{a} <br />{b.join(' ')}</h2>
          {subtitle && <p>{subtitle}</p>}
        </header>
        <WorkGrid {...grid} buttonClass="b-btn b-btn--ink" />
      </div>
    </section>
  )
}
