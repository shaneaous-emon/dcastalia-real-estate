import { EnquiryForm } from '../site/EnquiryForm'
import { Mark } from './Mark'

export function ContactB({ title, phone, email, whatsapp, button, success, address, socials }: {
  title: string
  phone?: string | null
  email?: string | null
  whatsapp?: string | null
  button: string
  success: string
  address?: string | null
  socials: { id?: string | null; label: string; url?: string | null }[]
}) {
  const links = socials.filter((s) => s.url)
  return (
    <section id="contact" className="b-contact">
      <div className="b-wrap b-contact__in">
        <div className="b-contact__say">
          <h2>{title.replace('\n', ' ')}</h2>
          <p>
            {phone && <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>}
            {email && <a href={`mailto:${email}`}>{email}</a>}
          </p>
        </div>
        <div className="b-contact__form"><EnquiryForm whatsapp={whatsapp} button={button} success={success} /></div>
      </div>
      <footer className="b-wrap b-foot">
        <Mark tone="white" height={44} />
        <p>© {new Date().getFullYear()} Dcastalia Limited{address && <span>{address}</span>}</p>
        {links.length > 0 && <ul>{links.map((s, i) => <li key={s.id || i}><a href={s.url!} target="_blank" rel="noreferrer">{s.label}</a></li>)}</ul>}
      </footer>
    </section>
  )
}
