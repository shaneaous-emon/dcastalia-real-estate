'use client'
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

/**
 * A row of cards that scrolls sideways with CSS scroll-snap. Adds arrows, mouse drag, a position
 * bar and, when `autoMs` is set, a slow auto-advance. The auto-advance waits while the pointer or
 * keyboard focus is on the row, runs only while the row is on screen, is off for reduced
 * motion, and stops for good once the visitor moves the row themselves.
 */
export function useSlider(track: RefObject<HTMLElement | null>, bar: RefObject<HTMLElement | null>, autoMs = 0) {
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)
  const taken = useRef(false)

  const step = useCallback(() => {
    const t = track.current
    const card = t?.firstElementChild as HTMLElement | null
    return t && card ? card.offsetWidth + parseFloat(getComputedStyle(t).columnGap || '0') : 0
  }, [track])

  const update = useCallback(() => {
    const t = track.current
    if (!t) return
    const max = t.scrollWidth - t.clientWidth
    setCanPrev(t.scrollLeft > 4)
    setCanNext(t.scrollLeft < max - 4)
    const b = bar.current
    if (!b) return
    const size = Math.min(1, t.clientWidth / Math.max(1, t.scrollWidth))
    b.style.setProperty('--size', String(size))
    b.style.setProperty('--shift', `${max > 4 ? ((t.scrollLeft / max) * (1 - size) * 100) / size : 0}%`)
    b.hidden = max <= 4
  }, [track, bar])

  useEffect(() => {
    const t = track.current
    if (!t) return
    update()
    const take = () => { taken.current = true }
    let down = false
    let startX = 0
    let startLeft = 0
    const onDown = (e: PointerEvent) => {
      take()
      if (e.pointerType !== 'mouse') return
      down = true
      startX = e.clientX
      startLeft = t.scrollLeft
      t.classList.add('is-dragging')
    }
    const onMove = (e: PointerEvent) => { if (down) t.scrollLeft = startLeft - (e.clientX - startX) }
    const onUp = () => { down = false; t.classList.remove('is-dragging') }
    const onKey = (e: KeyboardEvent) => { if (e.key.startsWith('Arrow')) take() }
    const onWheel = (e: WheelEvent) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) take() }
    t.addEventListener('scroll', update, { passive: true })
    t.addEventListener('pointerdown', onDown)
    t.addEventListener('keydown', onKey)
    t.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('resize', update)
    return () => {
      t.removeEventListener('scroll', update)
      t.removeEventListener('pointerdown', onDown)
      t.removeEventListener('keydown', onKey)
      t.removeEventListener('wheel', onWheel)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('resize', update)
    }
  }, [track, update])

  useEffect(() => {
    const t = track.current
    if (!t || !autoMs || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let onScreen = false
    let hold = false
    const io = new IntersectionObserver(([e]) => { onScreen = !!e?.isIntersecting }, { threshold: 0.6 })
    io.observe(t)
    const on = () => { hold = true }
    const off = () => { hold = false }
    t.addEventListener('pointerenter', on)
    t.addEventListener('pointerleave', off)
    t.addEventListener('focusin', on)
    t.addEventListener('focusout', off)
    const id = window.setInterval(() => {
      if (taken.current) return window.clearInterval(id)
      if (!onScreen || hold || document.hidden) return
      const max = t.scrollWidth - t.clientWidth
      if (max <= 4) return
      if (t.scrollLeft >= max - 4) t.scrollTo({ left: 0, behavior: 'smooth' })
      else t.scrollBy({ left: step(), behavior: 'smooth' })
    }, autoMs)
    return () => {
      window.clearInterval(id)
      io.disconnect()
      t.removeEventListener('pointerenter', on)
      t.removeEventListener('pointerleave', off)
      t.removeEventListener('focusin', on)
      t.removeEventListener('focusout', off)
    }
  }, [track, autoMs, step])

  const go = useCallback((dir: number) => {
    taken.current = true
    track.current?.scrollBy({ left: dir * step(), behavior: 'smooth' })
  }, [track, step])

  return { canPrev, canNext, go }
}

/** Time each review stays before the row moves on by one. */
export const REVIEW_MS = 6500
