'use client'
import { useDocumentTitle, useStepNav } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { type ReactNode, useEffect } from 'react'
import { contentUrl, SECTIONS, type Section, type SectionKey } from '../../lib/sections'

/** Text under a screen's title, with a way to the same place on the live page. */
function Head({ children, see, tabs }: { children: ReactNode; see?: string; tabs?: ReactNode }) {
  return (
    <div className="dre-head">
      <div className="dre-head__row">
        <p>{children}</p>
        {see && <a href={see} target="_blank" rel="noreferrer">See on the page</a>}
      </div>
      {tabs}
    </div>
  )
}

/** A section made of a list has two screens: the list, and its heading and layout. */
function ListTabs({ section, at }: { section: Section; at: 'list' | 'text' }) {
  if (!section.list) return null
  return (
    <nav className="dre-switch" aria-label={section.label}>
      <Link href={`/admin/collections/${section.list.slug}`} prefetch={false} aria-current={at === 'list' ? 'page' : undefined}>{section.list.label}</Link>
      <Link href={contentUrl(section.key)} prefetch={false} aria-current={at === 'text' ? 'page' : undefined}>Heading and layout</Link>
    </nav>
  )
}

const find = (key: SectionKey) => SECTIONS.find((s) => s.key === key)!

/** Opens one tab of a long form and gives the screen that tab's name. */
function useSection(tab: number, label: string) {
  const { title, setDocumentTitle } = useDocumentTitle()
  const { stepNav, setStepNav } = useStepNav()
  const crumb = stepNav?.[0]?.label
  // Payload writes the form's own name into both after this mounts, so ours goes in one step later.
  useEffect(() => {
    if (title === label && crumb === label) return
    const later = setTimeout(() => {
      setDocumentTitle(label)
      setStepNav([{ label }])
    })
    return () => clearTimeout(later)
  }, [title, crumb, label, setDocumentTitle, setStepNav])
  useEffect(() => {
    let tries = 0
    let timer: ReturnType<typeof setTimeout>
    const open = () => {
      const button = document.querySelectorAll<HTMLButtonElement>('.global-edit .tabs-field__tab-button, .document-fields .tabs-field__tab-button')[tab]
      if (button) button.click()
      else if (tries++ < 60) timer = setTimeout(open, 50)
    }
    open()
    return () => clearTimeout(timer)
  }, [tab])
}

export function ContentHead() {
  const key = useSearchParams().get('section')
  const s = SECTIONS.find((x) => x.key === key) || SECTIONS[0]
  useSection(s.tab, s.label)
  return (
    <Head see={s.anchor} tabs={<ListTabs section={s} at="text" />}>
      {s.about}.{s.key === 'logos' && <> The logos come from the <Link href="/admin/collections/clients" prefetch={false}>client list</Link>: switch on &ldquo;In the logo strip&rdquo; there.</>}
      {s.key === 'contact' && <> Phone, email and WhatsApp are in <Link href="/admin/globals/site-settings?section=contact" prefetch={false}>Contact details</Link>.</>}
    </Head>
  )
}

export function SettingsHead() {
  const google = useSearchParams().get('section') === 'google'
  useSection(google ? 1 : 0, google ? 'Google' : 'Contact details')
  return google
    ? <Head>How the page looks in Google results and when its link is shared.</Head>
    : <Head see="/#contact">Used in the menu, the contact section, the form and the footer.</Head>
}

/** A list's help text belongs to the list. On one entry it only names the screen of a new one. */
function ListHead({ slug, one, help, section }: { slug: string; one: string; help: string; section?: SectionKey }) {
  const path = usePathname()
  if (path.replace(/\/$/, '') !== `/admin/collections/${slug}`) return path.endsWith('/create') ? <NewTitle one={one} /> : null
  const s = section && find(section)
  return <Head see={s?.anchor} tabs={s && <ListTabs section={s} at="list" />}>{help}</Head>
}

function NewTitle({ one }: { one: string }) {
  const { title, setDocumentTitle } = useDocumentTitle()
  useEffect(() => {
    if (!title?.startsWith('[')) return
    const later = setTimeout(() => setDocumentTitle(`New ${one}`))
    return () => clearTimeout(later)
  }, [title, one, setDocumentTitle])
  return null
}

const ORDER = 'Hold the dots at the left of a row and drag to change the order on the page.'

export const EmailHead = () => <Head>Every enquiry is saved here first. Email alerts send a copy to your inbox as well.</Head>
export const WorksHead = () => <ListHead slug="works" one="project" help={ORDER} section="work" />
export const ClientsHead = () => <ListHead slug="clients" one="client" help={ORDER} section="clients" />
export const ReviewsHead = () => <ListHead slug="testimonials" one="review" help={ORDER} section="reviews" />
export const LeadsHead = () => <ListHead slug="leads" one="enquiry" help="Everyone who filled in the form on the page. Change the status as you follow up." />
export const MediaHead = () => <ListHead slug="media" one="picture" help="Every logo and cover used on the page. You can also upload them straight from a client or a project." />
export const UsersHead = () => <ListHead slug="users" one="login" help="People who can sign in and change the page. Give each person their own login." />
