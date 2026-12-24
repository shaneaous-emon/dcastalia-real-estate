import { ClientWall } from '../../components/site/ClientWall'
import { Contact } from '../../components/site/Contact'
import { Footer } from '../../components/site/Footer'
import { Header } from '../../components/site/Header'
import { Hero } from '../../components/site/Hero'
import { Marquee } from '../../components/site/Marquee'
import { Reviews } from '../../components/site/Reviews'
import { Services } from '../../components/site/Services'
import { SmoothScroll } from '../../components/site/SmoothScroll'
import { Works } from '../../components/site/Works'
import { formOptions } from '../../lib/budget'
import { bestLink } from '../../lib/clientLinks'
import { getPageData, img } from '../../lib/getData'
import { menuFrom } from '../../lib/sections'

// Static page, rebuilt on demand whenever content is saved in the admin (see lib/revalidate.ts).
export const revalidate = 3600

export default async function Page() {
  const { content: c, settings: s, clients, works, testimonials } = await getPageData()
  const base = s.canonicalUrl || process.env.NEXT_PUBLIC_SERVER_URL || ''

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'Dcastalia Limited',
        url: 'https://dcastalia.com',
        logo: `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/brand/dcastalia-icon.svg`,
        email: s.email || undefined,
        telephone: s.phone || undefined,
        address: s.address ? { '@type': 'PostalAddress', streetAddress: s.address, addressCountry: 'BD' } : undefined,
        sameAs: (s.socials || []).map((x) => x.url).filter(Boolean),
      },
      ...(c.showClients === false ? [] : [{
        '@type': 'ItemList',
        name: 'Real estate brands Dcastalia has worked with',
        url: base ? `${base.replace(/\/$/, '')}/#clients` : undefined,
        numberOfItems: clients.length,
        itemListElement: clients.map((cl, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: { '@type': 'Organization', name: cl.name, url: bestLink(cl) || undefined },
        })),
      }]),
    ],
  }

  const projects = works.map((w) => ({ id: w.id, name: w.name, url: w.url, linkType: w.linkType, thumb: img(w.thumbnail) }))
  return (
    <>
      <SmoothScroll />
      <a className="skip-link" href="#main">Skip to content</a>
      <Header menu={menuFrom(c)} meetingUrl={s.meetingUrl || '#contact'} meetingLabel={s.meetingLabel || 'Book a meeting'} phone={s.phone} email={s.email} />
      <main id="main">
        <Hero
          title={c.heroTitle || 'Digital flagship partner for\niconic real estate brands.'}
          subtitle={c.heroSubtitle}
          labels={(c.heroPixelLabels || '').split('\n')}
          stats={(c.stats || []).map((x) => ({ ...x, value: x.value ?? 0 }))}
        />
        {c.showMarquee !== false && (
          <Marquee
            title={c.marqueeTitle || 'Trusted by 150+ real estate brands'}
            speed={c.marqueeSpeed}
            items={clients.filter((x) => x.inMarquee).map((x) => ({ id: x.id, name: x.name, logo: img(x.logo) }))}
          />
        )}
        {c.showWork !== false && (
          <Works
            title={c.workTitle || ''}
            subtitle={c.workSubtitle}
            desktopInitial={c.worksDesktopInitial}
            mobileInitial={c.worksMobileInitial}
            mobileLayout={c.worksMobileLayout === 'slider' ? 'slider' : 'stack'}
            moreLabel={c.worksMoreLabel}
            items={projects}
          />
        )}
        {c.showServices !== false && (
          <Services title={c.servicesTitle || ''} subtitle={c.servicesSubtitle} groups={c.serviceGroups || []} />
        )}
        {c.showClients !== false && (
          <ClientWall
            title={c.clientsTitle || ''}
            subtitle={c.clientsSubtitle}
            initial={c.clientsInitial || 16}
            mobileInitial={c.clientsMobileInitial}
            moreLabel={c.clientsMoreLabel || 'Show all brands'}
            clients={clients.map((x) => ({
              id: x.id, name: x.name, logo: img(x.logo), liveUrl: x.liveUrl, caseStudyUrl: x.caseStudyUrl, behanceUrl: x.behanceUrl, archived: x.archived,
            }))}
          />
        )}
        {c.showReviews !== false && (
          <Reviews
            title={c.reviewsTitle || ''}
            ratings={c.ratings || []}
            quotes={testimonials.filter((t) => t.type !== 'video').map((t) => ({ id: t.id, quote: t.quote, author: t.author, role: t.role, company: t.company }))}
            linkLabel={c.reviewsLinkLabel}
            linkUrl={c.reviewsLinkUrl}
          />
        )}
        <Contact
          title={c.contactTitle || ''}
          form={formOptions(c)}
          phone={s.phone}
          email={s.email}
          whatsapp={s.whatsapp}
          button={c.formButton || 'Send enquiry'}
          success={c.formSuccess || 'Thanks. We will be in touch shortly.'}
        />
      </main>
      <Footer address={s.address} socials={s.socials || []} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </>
  )
}
