import Link from 'next/link'
import type { ServerProps } from 'payload'
import { emailStatus } from '../../lib/mailer'
import { formOptions } from '../../lib/budget'
import { replyLinks } from '../../lib/reply'
import { contentUrl, SECTIONS, type SectionKey, sectionUrl } from '../../lib/sections'
import { SectionSwitch } from './SectionSwitch'
import { ShareList } from './ShareList'
import { Status } from './Status'

const when = (d: string) => new Date(d).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })
const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`

export async function Home({ payload }: ServerProps) {
  const shown = { published: { equals: true } }
  const [clients, strip, works, reviews, leads, content, email, template] = await Promise.all([
    payload.count({ collection: 'clients', where: shown }),
    payload.count({ collection: 'clients', where: { and: [shown, { inMarquee: { equals: true } }] } }),
    payload.count({ collection: 'works', where: shown }),
    payload.count({ collection: 'testimonials', where: shown }),
    payload.find({ collection: 'leads', sort: '-createdAt', limit: 5, depth: 0 }),
    payload.findGlobal({ slug: 'page-content', depth: 0 }),
    emailStatus(payload),
    payload.findGlobal({ slug: 'email-settings', depth: 0 }),
  ])

  const facts: Record<SectionKey, string> = {
    top: `Headline and ${many(content.stats?.length || 0, 'counter')}`,
    logos: many(strip.totalDocs, 'logo'),
    work: many(works.totalDocs, 'project'),
    services: many(content.serviceGroups?.length || 0, 'group'),
    clients: many(clients.totalDocs, 'client'),
    reviews: many(reviews.totalDocs, 'review'),
    contact: `Form with ${many(formOptions(content).needs.length, 'choice')}`,
  }

  return (
    <div className="dre-home">
      <header className="dre-home__top">
        <h1>Real estate page</h1>
        <div>
          <Link className="dre-btn dre-btn--ghost" href="/admin/collections/clients/create" prefetch={false}>Add client</Link>
          <Link className="dre-btn dre-btn--ghost" href="/admin/collections/works/create" prefetch={false}>Add project</Link>
          <a className="dre-btn" href="/" target="_blank" rel="noreferrer">View live page</a>
        </div>
      </header>

      <div className="dre-home__grid">
        <section className="dre-card dre-map" aria-labelledby="dre-map">
          <h2 id="dre-map">The page, top to bottom</h2>
          <p>Switch a section off to hide it from visitors. Nothing is deleted.</p>
          <ol>
            {SECTIONS.map((s) => (
              <li key={s.key}>
                <Link className="dre-map__name" href={sectionUrl(s)} prefetch={false}>
                  <strong>{s.label}</strong>
                  <span>{facts[s.key]}</span>
                </Link>
                {s.list && <Link className="dre-map__more" href={contentUrl(s.key)} prefetch={false}>Heading<span className="dre-sr"> of {s.label}</span></Link>}
                {s.toggle ? <SectionSwitch field={s.toggle} label={s.label} initial={content[s.toggle] !== false} /> : <span className="dre-map__fixed">Always on</span>}
              </li>
            ))}
          </ol>
        </section>

        <div className="dre-home__side">
          <section className="dre-card" aria-labelledby="dre-enq">
            <div className="dre-card__head">
              <h2 id="dre-enq">Latest enquiries</h2>
              {leads.totalDocs > 0 && <Link href="/admin/collections/leads" prefetch={false}>All {leads.totalDocs}</Link>}
            </div>
            {leads.docs.length ? (
              <ul className="dre-enq">
                {leads.docs.map((l) => (
                  <li key={l.id}>
                    <Link className="dre-enq__who" href={`/admin/collections/leads/${l.id}`} prefetch={false}>
                      <strong>{l.name}</strong>
                      <span>{[l.message, l.budget, when(l.createdAt)].filter(Boolean).join(', ')}</span>
                    </Link>
                    <a href={replyLinks(l, template).whatsapp} target="_blank" rel="noreferrer">WhatsApp<span className="dre-sr"> {l.name}</span></a>
                    <Status id={l.id} value={l.status} name={l.name} />
                  </li>
                ))}
              </ul>
            ) : <p>No enquiries yet. They appear here as soon as someone sends the form.</p>}
            <p className="dre-card__foot">
              {email.connected && leads.docs[0]?.alert === 'failed'
                ? <strong className="dre-warn">The last enquiry was saved, but its email did not go out. {leads.docs[0].alertNote} <Link href="/admin/globals/email-settings" prefetch={false}>Check email alerts</Link></strong>
                : email.connected
                ? <>New enquiries are also emailed to {email.recipients.join(', ') || 'nobody yet'}. <Link href="/admin/globals/email-settings" prefetch={false}>Change</Link></>
                : <>Enquiries are saved here but not emailed yet. <Link href="/admin/globals/email-settings" prefetch={false}>Connect email</Link></>}
            </p>
          </section>

          <section className="dre-card" aria-labelledby="dre-share">
            <h2 id="dre-share">Share the client list</h2>
            <p>The names and links in the same order as on the page.</p>
            <ShareList />
          </section>
        </div>
      </div>
    </div>
  )
}
