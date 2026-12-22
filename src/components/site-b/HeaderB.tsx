'use client'
import { useEffect, useState } from 'react'
import { Mark } from './Mark'

const NAV = [
  { href: '#work', label: 'Work' },
  { href: '#services', label: 'Services' },
  { href: '#clients', label: 'Clients' },
  { href: '#contact', label: 'Contact' },
]

export function HeaderB({ meetingUrl, phone, email }: { meetingUrl: string; phone?: string | null; email?: string | null }) {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('menu-open')
    }
  }, [open])

  const ext = /^https?:/.test(meetingUrl) ? { target: '_blank', rel: 'noreferrer' } : {}
  const light = solid && !open

  return (
    <header className={`b-head${solid ? ' is-solid' : ''}${open ? ' is-open' : ''}`}>
      <div className="b-head__in">
        <a href="#top" className="b-head__brand" aria-label="Dcastalia, back to top" onClick={() => setOpen(false)}>
          <Mark tone={light ? 'graphite' : 'white'} />
          <span>Dcastalia</span>
        </a>
        <nav className="b-head__nav" aria-label="Sections">
          {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
        </nav>
        <a className="b-btn b-btn--sm b-head__cta" href={meetingUrl} {...ext}>Book a meeting</a>
        <button type="button" className="b-head__menu" aria-expanded={open} aria-controls="b-menu" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <div id="b-menu" className="b-menu" hidden={!open}>
        <nav aria-label="Sections">
          {NAV.map((n) => <a key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</a>)}
        </nav>
        <p>
          <a className="b-btn" href={meetingUrl} onClick={() => setOpen(false)} {...ext}>Book a meeting</a>
          {phone && <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>}
          {email && <a href={`mailto:${email}`}>{email}</a>}
        </p>
      </div>
    </header>
  )
}
