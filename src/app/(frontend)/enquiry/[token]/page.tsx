import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Wordmark } from '../../../../components/Wordmark'
import { enquiryByToken } from '../../../../lib/enquiryByToken'
import { getPageData } from '../../../../lib/getData'
import { enquiryRows, refNo } from '../../../../lib/reply'

type Props = { params: Promise<{ token: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lead = await enquiryByToken((await params).token)
  const title = lead ? `Your enquiry ${refNo(lead.id)}` : 'Enquiry'
  const description = lead ? [lead.message, lead.budget].filter(Boolean).join(', ') || 'What you sent to Dcastalia' : undefined
  return { title, description, robots: { index: false, follow: false }, alternates: { canonical: null }, openGraph: { title, description, siteName: 'Dcastalia' }, twitter: { card: 'summary_large_image', title, description } }
}

/** The client's own enquiry, to look back at from an email or WhatsApp. */
export default async function EnquiryPage({ params }: Props) {
  const [lead, { settings }] = await Promise.all([enquiryByToken((await params).token), getPageData()])
  if (!lead) notFound()
  const whatsapp = settings.whatsapp?.replace(/\D/g, '')
  return (
    <main className="ref">
      <div className="ref__in">
        <Link href="/" aria-label="Dcastalia, home"><Wordmark /></Link>
        <h1>Hi {lead.name}, <span>this is the enquiry you sent us.</span></h1>
        <dl>
          {enquiryRows(lead).filter(([k]) => k !== 'Name').map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <div className="ref__do">
          {whatsapp && <a className="btn btn--light" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi, this is about my enquiry ${refNo(lead.id)}.`)}`} target="_blank" rel="noreferrer">Message us on WhatsApp</a>}
          <Link className="form__alt" href="/#work">See our recent work</Link>
        </div>
      </div>
    </main>
  )
}
