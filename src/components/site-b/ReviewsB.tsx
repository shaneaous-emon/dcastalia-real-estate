type Rating = { id?: string | null; value?: string | null; title: string; note?: string | null }
type Quote = { id: number | string; quote: string; author: string; role?: string | null; company?: string | null }

export function ReviewsB({ title, ratings, quotes, linkLabel, linkUrl }: { title: string; ratings: Rating[]; quotes: Quote[]; linkLabel?: string | null; linkUrl?: string | null }) {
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
        <div className="b-rev__quotes">
          {quotes.map((q) => (
            <figure key={q.id}>
              <blockquote>{q.quote}</blockquote>
              <figcaption><strong>{q.author}</strong><span>{[q.role, q.company].filter(Boolean).join(', ')}</span></figcaption>
            </figure>
          ))}
        </div>
        {linkUrl && linkLabel && <p><a className="b-link" href={linkUrl} target="_blank" rel="noreferrer">{linkLabel}</a></p>}
      </div>
    </section>
  )
}
