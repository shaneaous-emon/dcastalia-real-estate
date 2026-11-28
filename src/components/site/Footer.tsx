export function Footer({ address, socials }: { address?: string | null; socials: { id?: string | null; label: string; url?: string | null }[] }) {
  const year = new Date().getFullYear()
  const links = socials.filter((s) => s.url)
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__inner">
        <p>© {year} Dcastalia Limited{address ? <span className="site-footer__addr">{address}</span> : null}</p>
        {links.length > 0 && (
          <ul>
            {links.map((s, i) => (
              <li key={s.id || i}><a href={s.url!} target="_blank" rel="noreferrer">{s.label}</a></li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  )
}
