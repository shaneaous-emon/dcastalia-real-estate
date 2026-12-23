'use client'
import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../../lib/motion'
import type { Pixels } from '../../lib/pixels'

/** The hero's picture: the same pixels form the project, its website, its sales software and its app.
    The code for it loads after the words are on screen. Where WebGL is missing a still picture stands in. */
export function HeroPixels({ labels }: { labels: string[] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const api = useRef<Pixels | null>(null)
  const [on, setOn] = useState(0)
  const [state, setState] = useState<'wait' | 'run' | 'fail'>('wait')
  const [playing, setPlaying] = useState(true)
  const [still, setStill] = useState(false)

  useEffect(() => {
    let gone = false
    const quiet = prefersReducedMotion()
    setStill(quiet)
    const start = async () => {
      try {
        const { pixels } = await import('../../lib/pixels')
        const font = getComputedStyle(document.body).fontFamily
        await document.fonts?.ready
        if (gone || !canvas.current) return
        api.current = pixels(canvas.current, { font, still: quiet, onShape: setOn, onFail: () => setState('fail') })
        setState(api.current ? 'run' : 'fail')
      } catch { if (!gone) setState('fail') }
    }
    const idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 900 }) : window.setTimeout(start, 250)
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const move = (e: PointerEvent) => {
      const b = canvas.current?.getBoundingClientRect()
      if (b) api.current?.pointer(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1, (e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)
    }
    if (fine && !quiet) window.addEventListener('pointermove', move, { passive: true })
    return () => {
      gone = true
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle); else clearTimeout(idle)
      window.removeEventListener('pointermove', move)
      api.current?.stop(); api.current = null
    }
  }, [])

  return (
    <div className="pixels" data-state={state}>
      <div className="pixels__view">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {state === 'fail' ? <img className="pixels__still" src="/brand/hero-pixels.webp" alt="" width={1000} height={789} /> : <canvas ref={canvas} aria-hidden="true" />}
        <noscript><img className="pixels__still" src="/brand/hero-pixels.webp" alt="" /></noscript>
      </div>
      {state !== 'fail' && (
        <div className="pixels__nav" role="group" aria-label="What we build">
          {labels.map((l, i) => (
            <button key={i} type="button" aria-pressed={on === i} onClick={() => api.current?.go(i)}>{l}</button>
          ))}
          {!still && (
            <button type="button" className="pixels__pause" aria-label={playing ? 'Pause animation' : 'Play animation'} onClick={() => { api.current?.play(!playing); setPlaying(!playing) }}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">{playing ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M2.5 1 11 6l-8.5 5z" />}</svg>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
