import type { Metadata } from 'next'
import { ContactB } from '../../../components/site-b/ContactB'
import { DirectoryB } from '../../../components/site-b/DirectoryB'
import { HeaderB } from '../../../components/site-b/HeaderB'
import { HeroB } from '../../../components/site-b/HeroB'
import { ReviewsB } from '../../../components/site-b/ReviewsB'
import { ServicesB } from '../../../components/site-b/ServicesB'
import { WorkB } from '../../../components/site-b/WorkB'
import { bestLink } from '../../../lib/clientLinks'
import { getPageData, img } from '../../../lib/getData'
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
      <a className="skip-link" href="#work">Skip to content</a>
      <HeaderB meetingUrl={meetingUrl} phone={s.phone} email={s.email} />
      <main>
        <HeroB
          title={c.heroTitle || ''}
          subtitle={c.heroSubtitle}
          stats={(c.stats || []).map((x) => ({ ...x, value: x.value ?? 0 }))}
          trust={c.marqueeTitle || ''}
          meetingUrl={meetingUrl}
          covers={works.map((w) => ({ id: w.id, name: w.name, img: img(w.thumbnail, 'card'), href: w.url }))}
          logos={clients.filter((x) => x.inMarquee && x.logo && !inHero.has(x.name)).map((x) => ({ id: x.id, name: x.name, img: img(x.logo), href: bestLink(x) }))}
        />
        <WorkB
          title={c.workTitle || ''}
          subtitle={c.workSubtitle}
          desktopInitial={c.worksDesktopInitial}
          mobileInitial={c.worksMobileInitial}
          mobileLayout={c.worksMobileLayout === 'slider' ? 'slider' : 'stack'}
          moreLabel={c.worksMoreLabel}
          items={works.map((w) => ({ id: w.id, name: w.name, url: w.url, linkType: w.linkType, thumb: img(w.thumbnail, 'card') }))}
        />
        <ServicesB title={c.servicesTitle || ''} subtitle={c.servicesSubtitle} groups={c.serviceGroups || []} />
        <DirectoryB
          title={c.clientsTitle || ''}
          subtitle={c.clientsSubtitle}
          mobileInitial={c.clientsMobileInitial || 10}
          moreLabel={c.clientsMoreLabel || 'Show all brands'}
          clients={clients.map((x) => ({ id: x.id, name: x.name, logo: img(x.logo), liveUrl: x.liveUrl, caseStudyUrl: x.caseStudyUrl, behanceUrl: x.behanceUrl, archived: x.archived }))}
        />
        <ReviewsB
          title={c.reviewsTitle || ''}
          ratings={c.ratings || []}
          quotes={testimonials.filter((t) => t.type !== 'video').map((t) => ({ id: t.id, quote: t.quote || '', author: t.author, role: t.role, company: t.company }))}
          linkLabel={c.reviewsLinkLabel}
          linkUrl={c.reviewsLinkUrl}
        />
        <ContactB
          title={c.contactTitle || ''}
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
