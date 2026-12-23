'use client'
import { useEffect, useState } from 'react'
import { prefersReducedMotion } from '../../lib/motion'
import { Cover } from './Cover'
import { HeroArt } from './HeroArt'
import type { WorkItem } from './WorkGrid'

const HOLD_MS = 4500
/** The first cover has already been up for a while when the others arrive. */
const FIRST_MS = 1800

/**
 * The crane holding a project cover: the first projects of Selected work, in the admin's order. It
 * goes through them once and comes to rest on the first; it waits while the pointer or focus is on
 * it, and stays on the first one for reduced motion.
 */
export function HeroStage({ items }: { items: WorkItem[] }) {
  const [at, setAt] = useState(0)
  const [hold, setHold] = useState(false)
  // The other covers load after the page itself, so they never compete with the first one.
  const [ready, setReady] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (items.length < 2 || prefersReducedMotion()) return
    const id = window.setTimeout(() => setReady(true), 4500)
    return () => window.clearTimeout(id)
  }, [items.length])

  useEffect(() => {
    if (!ready || hold || done) return
    const id = window.setTimeout(() => {
      const next = (at + 1) % items.length
      setAt(next)
      if (next === 0) setDone(true)
    }, at === 0 ? FIRST_MS : HOLD_MS)
    return () => window.clearTimeout(id)
  }, [ready, hold, done, at, items.length])

  const now = items[at]
  if (!now) return null
  const body = (
    <>
      <span className="hero__frame">
        {items.map((w, i) => w.thumb && (i === 0 || ready) && (
          <span key={w.id} className={`hero__cover${i === at ? ' is-on' : ''}`}>
            <Cover image={w.thumb} sizes="(min-width: 1024px) 520px, (min-width: 768px) 40vw, 62vw" eager first={i === 0} />
          </span>
        ))}
      </span>
      <span className="hero__name">{now.name}</span>
    </>
  )
  return (
    <div className="hero__stage" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <HeroArt className="hero__art" />
      {now.url ? <a className="hero__work" href={now.url} target="_blank" rel="noreferrer">{body}</a> : <div className="hero__work">{body}</div>}
    </div>
  )
}
