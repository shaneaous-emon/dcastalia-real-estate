import type { Metadata } from 'next'
import { ContactB } from '../../../components/site-b/ContactB'
import { DirectoryB } from '../../../components/site-b/DirectoryB'
import { HeaderB } from '../../../components/site-b/HeaderB'
import { HeroB } from '../../../components/site-b/HeroB'
import { ReviewsB } from '../../../components/site-b/ReviewsB'
import { ServicesB } from '../../../components/site-b/ServicesB'
import { WorkB } from '../../../components/site-b/WorkB'
import { formOptions } from '../../../lib/budget'
import { bestLink } from '../../../lib/clientLinks'
import { getPageData, img } from '../../../lib/getData'
import { menuFrom } from '../../../lib/sections'
import './b.css'

// Design option B: the same admin content as `/`, shown a different way. Kept out of search
// engines while it is only an option.
export const revalidate = 3600
export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function PageB() {
  const { content: c, settings: s, clients, works, testimonials } = await getPageData()
  const meetingUrl = s.meetingUrl || '#contact'
  // The hero shows the first six covers; a brand already there does not also take a logo window.
  const inHero = new Set(works.slice(0, 6).map((w) => w.name))
  return (
    <div className="b">
      <a className="skip-link" href="#main">Skip to content</a>
      <HeaderB menu={menuFrom(c)} meetingUrl={meetingUrl} meetingLabel={s.meetingLabel || 'Book a meeting'} phone={s.phone} email={s.email} />
      <main id="main">
        <HeroB
          title={c.heroTitle || ''}
          subtitle={c.heroSubtitle}
          stats={(c.stats || []).map((x) => ({ ...x, value: x.value ?? 0 }))}
          trust={c.showMarquee === false ? '' : c.marqueeTitle || ''}
          meetingUrl={meetingUrl}
          covers={works.map((w) => ({ id: w.id, name: w.name, img: img(w.thumbnail), href: w.url }))}
          logos={clients.filter((x) => x.inMarquee && x.logo && !inHero.has(x.name)).map((x) => ({ id: x.id, name: x.name, img: img(x.logo), href: bestLink(x) }))}
        />
        {c.showWork !== false && (
          <WorkB
            title={c.workTitle || ''}
            subtitle={c.workSubtitle}
            desktopInitial={c.worksDesktopInitial}
            mobileInitial={c.worksMobileInitial}
            mobileLayout={c.worksMobileLayout === 'slider' ? 'slider' : 'stack'}
            moreLabel={c.worksMoreLabel}
            items={works.map((w) => ({ id: w.id, name: w.name, url: w.url, linkType: w.linkType, thumb: img(w.thumbnail) }))}
          />
        )}
        {c.showServices !== false && (
          <ServicesB title={c.servicesTitle || ''} subtitle={c.servicesSubtitle} groups={c.serviceGroups || []} />
        )}
        {c.showClients !== false && (
          <DirectoryB
            title={c.clientsTitle || ''}
            subtitle={c.clientsSubtitle}
            mobileInitial={c.clientsMobileInitial || 10}
            moreLabel={c.clientsMoreLabel || 'Show all brands'}
            clients={clients.map((x) => ({ id: x.id, name: x.name, logo: img(x.logo), liveUrl: x.liveUrl, caseStudyUrl: x.caseStudyUrl, behanceUrl: x.behanceUrl, archived: x.archived }))}
          />
        )}
        {c.showReviews !== false && (
          <ReviewsB
            title={c.reviewsTitle || ''}
            ratings={c.ratings || []}
            quotes={testimonials.filter((t) => t.type !== 'video').map((t) => ({ id: t.id, quote: t.quote || '', author: t.author, role: t.role, company: t.company }))}
            linkLabel={c.reviewsLinkLabel}
            linkUrl={c.reviewsLinkUrl}
          />
        )}
        <ContactB
          title={c.contactTitle || ''}
          form={formOptions(c)}
          phone={s.phone}
          email={s.email}
          whatsapp={s.whatsapp}
          button={c.formButton || 'Send enquiry'}
          success={c.formSuccess || 'Thanks. We will be in touch shortly.'}
          address={s.address}
          socials={s.socials || []}
        />
      </main>
    </div>
  )
}
