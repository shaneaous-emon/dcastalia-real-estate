'use client'
import type Lenis from 'lenis'
import { useEffect } from 'react'
import { gsap, prefersReducedMotion, ScrollTrigger } from '../../lib/motion'

const HEADER_OFFSET = -72

// Lenis smooth scrolling on desktop pointers only; native scrolling on touch.
export function SmoothScroll() {
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches
    let lenis: Lenis | null = null
    let tick: ((t: number) => void) | null = null
    let gone = false
    // Phones never download it.
    if (desktop && !prefersReducedMotion()) void import('lenis').then(({ default: Smooth }) => {
      if (gone) return
      lenis = new Smooth({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) })
      lenis.on('scroll', ScrollTrigger.update)
      tick = (t: number) => lenis?.raf(t * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
    })
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null
      if (!a) return
      const id = a.getAttribute('href')!
      const el = id.length > 1 ? document.querySelector(id) : null
      if (!el) return
      e.preventDefault()
      if (lenis) lenis.scrollTo(el as HTMLElement, { offset: HEADER_OFFSET })
      else {
        const top = (el as HTMLElement).getBoundingClientRect().top + window.scrollY + HEADER_OFFSET
        window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
      }
      history.replaceState(null, '', id)
    }
    document.addEventListener('click', onClick)
    return () => {
      gone = true
      document.removeEventListener('click', onClick)
      if (tick) gsap.ticker.remove(tick)
      lenis?.destroy()
    }
  }, [])
  return null
}
