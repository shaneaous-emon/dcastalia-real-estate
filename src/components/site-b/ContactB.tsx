import type { FormOptions } from '../../lib/budget'
import { EnquiryForm } from '../site/EnquiryForm'
import { Wordmark } from '../Wordmark'

export function ContactB({ title, form, phone, email, whatsapp, button, success, address, socials }: {
  title: string
  form: FormOptions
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
        <div className="b-contact__form"><EnquiryForm options={form} whatsapp={whatsapp} button={button} success={success} /></div>
      </div>
      <footer className="b-wrap b-foot">
        <Wordmark />
        <p>© {new Date().getFullYear()} Dcastalia Limited{address && <span>{address}</span>}</p>
        {links.length > 0 && <ul>{links.map((s, i) => <li key={s.id || i}><a href={s.url!} target="_blank" rel="noreferrer">{s.label}</a></li>)}</ul>}
      </footer>
    </section>
  )
}
