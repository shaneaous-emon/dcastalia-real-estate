/** The sections of the page, top to bottom. The admin menu, its home screen and the editors use this list. */
export type SectionKey = 'top' | 'logos' | 'work' | 'services' | 'clients' | 'reviews' | 'contact'

export type Section = {
  key: SectionKey
  /** Position of its tab in Page content. */
  tab: number
  label: string
  /** What a person can change there. */
  about: string
  /** Place on the live page. */
  anchor: string
  /** Checkbox in Page content that turns the section on or off. Without one it is always on. */
  toggle?: 'showMarquee' | 'showWork' | 'showServices' | 'showClients' | 'showReviews'
  /** Sections made of a list have their own list screen. */
  list?: { slug: 'works' | 'clients' | 'testimonials'; label: string }
}

export const SECTIONS: Section[] = [
  { key: 'top', tab: 0, label: 'Top of page', about: 'Headline, names under the moving picture, counters', anchor: '/#top' },
  { key: 'logos', tab: 1, label: 'Logo strip', about: 'The line above the moving logos and their speed', anchor: '/#logos', toggle: 'showMarquee' },
  { key: 'work', tab: 2, label: 'Selected work', about: 'Heading, menu name and how many projects show first', anchor: '/#work', toggle: 'showWork', list: { slug: 'works', label: 'Projects' } },
  { key: 'services', tab: 3, label: 'Services', about: 'Heading and the service groups', anchor: '/#services', toggle: 'showServices' },
  { key: 'clients', tab: 4, label: 'Clients', about: 'Heading, menu name and how many clients show first', anchor: '/#clients', toggle: 'showClients', list: { slug: 'clients', label: 'Client list' } },
  { key: 'reviews', tab: 5, label: 'Reviews', about: 'Heading, ratings, awards and the Clutch link', anchor: '/#reviews', toggle: 'showReviews', list: { slug: 'testimonials', label: 'Reviews' } },
  { key: 'contact', tab: 6, label: 'Contact form', about: 'Heading, choices in the form and the message after sending', anchor: '/#contact' },
]

export const contentUrl = (key: SectionKey) => `/admin/globals/page-content?section=${key}`
export const sectionUrl = (s: Section) => (s.list ? `/admin/collections/${s.list.slug}` : contentUrl(s.key))

export const FORM_NEEDS = ['New website', 'Website redesign', 'Interactive map or virtual tour', 'CRM or sales software', 'ERP system', 'Customer or landowner portal', 'Mobile app', 'Branding & content', 'Something else'].join('\n')

export type MenuItem = { href: string; label: string }

type MenuContent = {
  workMenu?: string | null; servicesMenu?: string | null; clientsMenu?: string | null; contactMenu?: string | null
  showWork?: boolean | null; showServices?: boolean | null; showClients?: boolean | null
}

/** The top menu: a section is listed when it is on the page and has a name. */
export function menuFrom(c: MenuContent): MenuItem[] {
  const items: [string, string | null | undefined, boolean][] = [
    ['#work', c.workMenu, c.showWork !== false],
    ['#services', c.servicesMenu, c.showServices !== false],
    ['#clients', c.clientsMenu, c.showClients !== false],
    ['#contact', c.contactMenu, true],
  ]
  return items.flatMap(([href, label, on]) => (on && label?.trim() ? [{ href, label: label.trim() }] : []))
}

export const lines = (v?: string | null) => (v || '').split('\n').map((x) => x.trim()).filter(Boolean)
