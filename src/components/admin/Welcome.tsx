import type { ServerProps } from 'payload'

export async function Welcome({ payload, user }: ServerProps) {
  const [clients, live, works, leads] = await Promise.all([
    payload.count({ collection: 'clients' }),
    payload.count({ collection: 'clients', where: { liveUrl: { exists: true } } }),
    payload.count({ collection: 'works', where: { published: { equals: true } } }),
    payload.count({ collection: 'leads', where: { status: { equals: 'new' } } }),
  ])
  const name = (user as { name?: string } | null)?.name
  const cards = [
    { href: '/admin/collections/clients', value: clients.totalDocs, label: 'Clients on the wall', note: `${live.totalDocs} with a live site` },
    { href: '/admin/collections/works', value: works.totalDocs, label: 'Selected work', note: 'Six look best' },
    { href: '/admin/collections/leads', value: leads.totalDocs, label: 'New enquiries', note: 'From the contact form' },
  ]
  return (
    <section className="dre-welcome">
      <div className="dre-welcome__head">
        <div>
          <h1>{name ? `Hello, ${name.split(' ')[0]}` : 'Real estate page'}</h1>
          <p>Everything on the landing page is edited here. Changes go live within a few seconds of saving.</p>
        </div>
        <a className="dre-btn" href="/" target="_blank" rel="noreferrer">View page ↗</a>
      </div>
      <div className="dre-welcome__cards">
        {cards.map((c) => (
          <a key={c.label} href={c.href} className="dre-stat">
            <strong>{c.value}</strong>
            <span>{c.label}</span>
            <small>{c.note}</small>
          </a>
        ))}
      </div>
      <div className="dre-welcome__links">
        <a href="/admin/collections/clients/create">Add a client</a>
        <a href="/admin/collections/clients">Copy client list for WhatsApp</a>
        <a href="/admin/globals/page-content">Edit headings & counters</a>
        <a href="/admin/globals/site-settings">Contact details & SEO</a>
      </div>
    </section>
  )
}
