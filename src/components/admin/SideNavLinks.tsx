'use client'
import { useNav } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { SECTIONS, sectionUrl } from '../../lib/sections'

const DESKTOP = '(min-width: 1025px)'

export function SideNavLinks({ fresh }: { fresh: number }) {
  const path = usePathname()
  const section = useSearchParams().get('section')
  const { navOpen, setNavOpen } = useNav()

  // Always there on a computer; on phones and tablets it closes after a choice.
  useEffect(() => {
    if (!navOpen && window.matchMedia(DESKTOP).matches) setNavOpen(true)
  }, [navOpen, setNavOpen])
  useEffect(() => {
    if (!window.matchMedia(DESKTOP).matches) setNavOpen(false)
  }, [path, section, setNavOpen])

  const link = (href: string, label: string, active: boolean, count = 0) => (
    <li key={href}>
      <Link href={href} prefetch={false} className="dre-nav__link" aria-current={active ? 'page' : undefined}>
        <span>{label}</span>
        {count > 0 && <span className="dre-nav__count" aria-label={`${count} new`}>{count}</span>}
      </Link>
    </li>
  )
  const on = (slug: string) => path.startsWith(slug)
  const content = path === '/admin/globals/page-content'
  const settings = path === '/admin/globals/site-settings'

  return (
    <div className="dre-nav">
      <ul>
        {link('/admin', 'Home', path === '/admin')}
        {link('/admin/collections/leads', 'Enquiries', on('/admin/collections/leads'), fresh)}
      </ul>
      <p id="dre-nav-page">Page sections</p>
      <ul aria-labelledby="dre-nav-page">
        {SECTIONS.map((s) => {
          const list = s.list ? on(`/admin/collections/${s.list.slug}`) : false
          return link(sectionUrl(s), s.label, list || (content && (section || 'top') === s.key))
        })}
      </ul>
      <p id="dre-nav-set">Settings</p>
      <ul aria-labelledby="dre-nav-set">
        {link('/admin/globals/site-settings?section=contact', 'Contact details', settings && section !== 'google')}
        {link('/admin/globals/email-settings', 'Email alerts', on('/admin/globals/email-settings'))}
        {link('/admin/globals/site-settings?section=google', 'Google', settings && section === 'google')}
        {link('/admin/collections/media', 'Pictures', on('/admin/collections/media'))}
        {link('/admin/collections/users', 'Team logins', on('/admin/collections/users'))}
      </ul>
      <a className="dre-nav__live" href="/" target="_blank" rel="noreferrer">View live page</a>
    </div>
  )
}
