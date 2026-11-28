import type { ServerProps } from 'payload'
import { DashboardActions } from './DashboardActions'

type PageContentDoc = {
  worksDesktopInitial?: number | null
  worksMobileInitial?: number | null
  worksMobileLayout?: 'stack' | 'slider' | null
  clientsInitial?: number | null
  clientsMobileInitial?: number | null
}

const SECTIONS = [
  { num: '01', title: 'Hero & counters', desc: 'Headline, subtitle, and 17+ / 150+ / 250+ counters', href: '/admin/globals/page-content' },
  { num: '02', title: 'Logo marquee', desc: 'Toggle "Show in logo marquee" on any client', href: '/admin/collections/clients' },
  { num: '03', title: 'Selected work', desc: 'Thumbnails, live links, serial order & mobile mode', href: '/admin/collections/works' },
  { num: '04', title: 'Services', desc: '3 service groups & items (desktop grid / mobile accordion)', href: '/admin/globals/page-content' },
  { num: '05', title: 'Client wall', desc: '150+ brands, logos, URLs, CSV import & WhatsApp copy', href: '/admin/collections/clients' },
  { num: '06', title: 'Reviews & awards', desc: 'Ratings strip, Clutch link & client testimonials', href: '/admin/collections/testimonials' },
  { num: '07', title: 'Enquiries (Leads)', desc: 'Contact form submissions, follow-up status & notes', href: '/admin/collections/leads' },
  { num: '08', title: 'Contact, footer & SEO', desc: 'Phone, WhatsApp, socials, address & meta tags', href: '/admin/globals/site-settings' },
]

export async function Welcome({ payload, user }: ServerProps) {
  const [clients, live, cases, marquee, works, testimonials, newLeads, totalLeads, pageContent] = await Promise.all([
    payload.count({ collection: 'clients', where: { published: { equals: true } } }),
    payload.count({ collection: 'clients', where: { and: [{ published: { equals: true } }, { liveUrl: { exists: true } }, { liveUrl: { not_equals: '' } }] } }),
    payload.count({ collection: 'clients', where: { and: [{ published: { equals: true } }, { caseStudyUrl: { exists: true } }, { caseStudyUrl: { not_equals: '' } }] } }),
    payload.count({ collection: 'clients', where: { and: [{ published: { equals: true } }, { inMarquee: { equals: true } }] } }),
    payload.count({ collection: 'works', where: { published: { equals: true } } }),
    payload.count({ collection: 'testimonials', where: { published: { equals: true } } }),
    payload.count({ collection: 'leads', where: { status: { equals: 'new' } } }),
    payload.count({ collection: 'leads' }),
    payload.findGlobal({ slug: 'page-content', depth: 0 }) as Promise<PageContentDoc>,
  ])

  const name = (user as { name?: string } | null)?.name
  const worksDesktopInitial = pageContent?.worksDesktopInitial || 6
  const worksMobileInitial = pageContent?.worksMobileInitial || 4
  const worksMobileLayout = pageContent?.worksMobileLayout === 'slider' ? 'slider' : 'stack'
  const clientsInitial = pageContent?.clientsInitial || 16
  const clientsMobileInitial = pageContent?.clientsMobileInitial || 10

  const cards = [
    {
      href: '/admin/collections/clients',
      value: clients.totalDocs,
      label: 'Published clients',
      note: `${live.totalDocs} live sites · ${cases.totalDocs} case studies · ${marquee.totalDocs} in marquee`,
      accent: false,
    },
    {
      href: '/admin/collections/works',
      value: works.totalDocs,
      label: 'Selected work',
      note: `Desktop ${worksDesktopInitial} · Mobile ${worksMobileInitial} (${worksMobileLayout === 'slider' ? 'Drag slider' : 'Stack + Load more'})`,
      accent: false,
    },
    {
      href: '/admin/collections/testimonials',
      value: testimonials.totalDocs,
      label: 'Testimonials',
      note: 'Client quotes in Rated 4.9 slider',
      accent: false,
    },
    {
      href: '/admin/collections/leads',
      value: newLeads.totalDocs,
      label: 'New enquiries',
      note: `${totalLeads.totalDocs} total submissions from contact form`,
      accent: newLeads.totalDocs > 0,
    },
  ]

  return (
    <section className="dre-welcome">
      <div className="dre-welcome__head">
        <div>
          <span className="dre-eyebrow">
            <span className="dre-dot" />
            Dcastalia Real Estate CMS · Live ISR enabled
          </span>
          <h1>{name ? `Welcome back, ${name.split(' ')[0]}` : 'Dcastalia Real Estate Studio'}</h1>
          <p>Manage every section, reorder projects &amp; clients by drag-and-drop, and copy verified client links for WhatsApp. Saves publish live automatically.</p>
        </div>
        <div className="dre-welcome__cta">
          <a className="dre-btn dre-btn--ghost" href="/admin/collections/clients/create">+ Add client</a>
          <a className="dre-btn dre-btn--ghost" href="/admin/collections/works/create">+ Add project</a>
          <a className="dre-btn" href="/" target="_blank" rel="noreferrer">View live page ↗</a>
        </div>
      </div>

      <div className="dre-welcome__cards">
        {cards.map((c) => (
          <a key={c.label} href={c.href} className={`dre-stat${c.accent ? ' dre-stat--accent' : ''}`}>
            <div className="dre-stat__top">
              <strong>{c.value}</strong>
              <span className="dre-stat__arrow">↗</span>
            </div>
            <span className="dre-stat__label">{c.label}</span>
            <small>{c.note}</small>
          </a>
        ))}
      </div>

      <DashboardActions
        initial={{
          worksDesktopInitial,
          worksMobileInitial,
          worksMobileLayout,
          clientsInitial,
          clientsMobileInitial,
        }}
      />

      <div className="dre-sections">
        <div className="dre-sections__head">
          <h2>Page sections (top to bottom)</h2>
          <span>Click any section to edit its copy, media, or order</span>
        </div>
        <div className="dre-sections__grid">
          {SECTIONS.map((s) => (
            <a key={s.num} href={s.href} className="dre-sec-card">
              <span className="dre-sec-card__num">{s.num}</span>
              <div>
                <strong>{s.title}</strong>
                <small>{s.desc}</small>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
