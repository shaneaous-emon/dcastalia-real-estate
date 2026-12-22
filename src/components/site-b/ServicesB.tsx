type Group = { id?: string | null; title: string; items?: { id?: string | null; text: string }[] | null }

/** The services as a cutaway: each group is a floor, each service a room. Upper floors step back. */
export function ServicesB({ title, subtitle, groups }: { title: string; subtitle?: string | null; groups: Group[] }) {
  if (!groups.length) return null
  const [a, ...b] = title.split('\n')
  return (
    <section id="services" className="b-serv">
      <div className="b-wrap b-serv__in">
        <header>
          <h2>{a} <br />{b.join(' ')}</h2>
          {subtitle && <p>{subtitle}</p>}
        </header>
        {groups.map((g, i) => (
          <div className="b-floor" key={g.id || i}>
            <h3>{g.title}</h3>
            <ul>{(g.items || []).map((x, k) => <li key={x.id || k}>{x.text}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  )
}
