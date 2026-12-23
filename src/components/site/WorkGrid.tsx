'use client'
import Image from 'next/image'
import { useState } from 'react'
import type { Img } from '../../lib/getData'

export type WorkItem = {
  id: number | string
  name: string
  url?: string | null
  linkType?: string | null
  thumb: Img
}

const LABEL: Record<string, string> = { live: 'Visit site', case: 'Case study', behance: 'Behance' }

/**
 * Selected work as one compact grid, shared by both page designs: four covers in a row, two on
 * phones, only the name under each. How many show first is set in the admin, separately for desktop
 * and phones, and handled in CSS so nothing shifts while the page loads.
 */
export function WorkGrid({
  items,
  desktopInitial,
  mobileInitial,
  mobileLayout,
  moreLabel,
  buttonClass,
}: {
  items: WorkItem[]
  desktopInitial?: number | null
  mobileInitial?: number | null
  mobileLayout?: 'stack' | 'slider' | null
  moreLabel?: string | null
  buttonClass: string
}) {
  const [all, setAll] = useState(false)
  const slider = mobileLayout === 'slider'
  const desk = Math.max(2, desktopInitial || 20)
  const mob = slider ? items.length : Math.max(1, mobileInitial || 20)
  const moreOn = [items.length > desk && 'is-desk', items.length > mob && 'is-mob'].filter(Boolean)

  return (
    <>
      <ul className={`wgrid${slider ? ' wgrid--slider' : ''}${all ? ' is-all' : ''}`}>
        {items.map((w, i) => {
          const label = LABEL[w.linkType || 'live'] || LABEL.live
          const inner = (
            <>
              <span className="wgrid__img">
                {w.thumb ? (
                  <Image src={w.thumb.url} alt="" fill sizes="(min-width: 1440px) 305px, (min-width: 720px) 23vw, 46vw" />
                ) : (
                  <span className="wgrid__empty">{w.name}</span>
                )}
              </span>
              <div className="wgrid__cap">
                <h3>{w.name}</h3>
                {w.url && <span>{label}</span>}
              </div>
            </>
          )
          const cls = [i >= desk && 'is-late-desk', i >= mob && 'is-late-mob'].filter(Boolean).join(' ')
          return (
            <li key={w.id} className={cls || undefined}>
              {w.url ? <a href={w.url} target="_blank" rel="noreferrer">{inner}</a> : <div>{inner}</div>}
            </li>
          )
        })}
      </ul>
      {!all && moreOn.length > 0 && (
        <p className={`wgrid__more ${moreOn.join(' ')}`}>
          <button type="button" className={buttonClass} onClick={() => setAll(true)}>{moreLabel || 'Show more projects'}</button>
        </p>
      )}
    </>
  )
}
