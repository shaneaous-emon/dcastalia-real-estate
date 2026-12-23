import { WorkGrid, type WorkItem } from './WorkGrid'

export function Works({
  title,
  subtitle,
  ...grid
}: {
  title: string
  subtitle?: string | null
  items: WorkItem[]
  desktopInitial?: number | null
  mobileInitial?: number | null
  mobileLayout?: 'stack' | 'slider' | null
  moreLabel?: string | null
}) {
  if (!grid.items.length) return null
  const [first, ...rest] = title.split('\n')
  return (
    <section id="work" className="section section--paper works">
      <div className="wrap">
        <header className="section-head">
          <h2 className="section-title">
            {first}<br className="br-desktop" />{' '}<span className="muted">{rest.join(' ')}</span>
          </h2>
          {subtitle && <p className="section-sub">{subtitle}</p>}
        </header>
        <WorkGrid {...grid} buttonClass="btn btn--outline" />
      </div>
    </section>
  )
}
