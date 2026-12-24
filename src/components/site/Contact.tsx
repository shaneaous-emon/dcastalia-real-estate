import type { FormOptions } from '../../lib/budget'
import { EnquiryForm } from './EnquiryForm'

export function Contact({ title, form, phone, email, whatsapp, button, success }: {
  title: string
  form: FormOptions
  phone?: string | null
  email?: string | null
  whatsapp?: string | null
  button: string
  success: string
}) {
  const heading = title.split('\n')

  return (
    <section id="contact" className="section section--dark contact">
      <div className="wrap contact__grid">
        <div className="contact__intro">
          <h2 className="section-title">
            {heading[0]}<br className="br-desktop" />{' '}<span className="muted">{heading.slice(1).join(' ')}</span>
          </h2>
          <p className="contact__lines">
            {phone && <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>}
            {email && <a href={`mailto:${email}`}>{email}</a>}
          </p>
        </div>

        <EnquiryForm options={form} whatsapp={whatsapp} button={button} success={success} />
      </div>
    </section>
  )
}
