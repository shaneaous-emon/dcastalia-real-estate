'use client'
import { type CSSProperties, type KeyboardEvent, type PointerEvent, useRef, useState } from 'react'
import { amountText, type BudgetKind, budgetText, type Currency } from '../../lib/budget'

type Pair = [number, number]

/**
 * Budget on a bar: a range with two handles or one amount with one, in taka or dollars.
 * Nothing is sent until the visitor sets it. The steps are uneven on purpose, so small and large
 * budgets are equally easy to pick.
 */
export function Budget({ label, steps }: { label: string; steps: Record<Currency, number[]> }) {
  const [kind, setKind] = useState<BudgetKind>('range')
  const [currency, setCurrency] = useState<Currency>('BDT')
  const [set, setSet] = useState(false)
  const list = steps[currency]
  const last = list.length - 1
  const [at, setAt] = useState<Pair>(() => [Math.round(last * 0.2), Math.round(last * 0.5)])
  const bar = useRef<HTMLDivElement>(null)
  const drag = useRef<{ handle: 0 | 1; x: number; live: boolean } | null>(null)

  const fixed = kind === 'fixed'
  const [lo, hi] = fixed ? [at[1], at[1]] : at
  const move = (handle: 0 | 1, to: number) => {
    setSet(true)
    setAt(([a, b]) => {
      const i = Math.max(0, Math.min(last, to))
      if (fixed) return [Math.min(a, Math.max(0, i - 1)), i]
      return handle === 0 ? [Math.min(i, b - 1), b] : [a, Math.max(i, a + 1)]
    })
  }

  const indexAt = (x: number) => {
    const r = bar.current!.getBoundingClientRect()
    return Math.max(0, Math.min(1, (x - r.left) / r.width)) * last
  }
  const down = (e: PointerEvent) => {
    if (e.button) return
    const i = indexAt(e.clientX)
    const handle = fixed || Math.abs(i - at[1]) <= Math.abs(i - at[0]) ? 1 : 0
    // On a touch screen the finger may only be scrolling past, so wait until it slides or taps.
    const live = e.pointerType !== 'touch'
    drag.current = { handle, x: e.clientX, live }
    e.currentTarget.setPointerCapture(e.pointerId)
    if (live) move(handle, Math.round(i))
  }
  const slide = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    if (!d.live && Math.abs(e.clientX - d.x) < 5) return
    d.live = true
    move(d.handle, Math.round(indexAt(e.clientX)))
  }
  const up = (e: PointerEvent) => {
    const d = drag.current
    if (d && !d.live) move(d.handle, Math.round(indexAt(e.clientX)))
    drag.current = null
  }

  const swap = (next: Currency) => {
    // Keep the handles in the same place on the new bar.
    const end = steps[next].length - 1
    const to = at.map((i) => Math.round((i / last) * end)) as Pair
    setAt(to[0] < to[1] ? to : [Math.max(0, to[1] - 1), Math.max(1, to[1])])
    setCurrency(next)
  }

  const text = budgetText(currency, list[lo], list[hi], list[last])
  const handle = (i: 0 | 1, name: string) => (
    <input
      type="range" min={0} max={last} step={1} value={at[i]} aria-label={name} aria-valuetext={set ? `${currency} ${amountText(list[at[i]], currency)}` : 'Not set'}
      onChange={(e) => move(i, Number(e.target.value))}
      onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter') e.preventDefault() }}
      style={{ '--at': at[i] / last } as CSSProperties}
    />
  )
  const choice = <T extends string>(group: string, value: T, now: T, name: string, pick: (v: T) => void) => (
    <label><input type="radio" name={group} checked={now === value} onChange={() => pick(value)} /><span>{name}</span></label>
  )

  return (
    <fieldset className={`budget${set ? ' is-set' : ''}`}>
      <legend>{label}</legend>
      <div className="budget__top">
        <div className="budget__pick" role="group" aria-label="Kind of budget">
          {choice<BudgetKind>('budgetKindPick', 'range', kind, 'Range', setKind)}
          {choice<BudgetKind>('budgetKindPick', 'fixed', kind, 'Fixed', setKind)}
        </div>
        <div className="budget__pick" role="group" aria-label="Currency">
          {choice<Currency>('budgetCurrencyPick', 'BDT', currency, 'BDT', swap)}
          {choice<Currency>('budgetCurrencyPick', 'USD', currency, 'USD', swap)}
        </div>
      </div>
      <p className="budget__now">
        <output>{set ? text : fixed ? 'Slide to your amount' : 'Slide to your range'}</output>
        {set && <button type="button" onClick={() => setSet(false)}>Clear</button>}
      </p>
      <div className="budget__bar" onPointerDown={down} onPointerMove={slide} onPointerUp={up} onPointerCancel={() => { drag.current = null }}>
        <div className="budget__track" ref={bar}>
          <span className="budget__fill" style={{ '--from': fixed ? 0 : lo / last, '--to': hi / last } as CSSProperties} />
          {!fixed && handle(0, 'Lowest budget')}
          {handle(1, fixed ? 'Budget' : 'Highest budget')}
        </div>
      </div>
      <p className="budget__ends" aria-hidden="true"><span>{amountText(list[0], currency)}</span><span>{amountText(list[last], currency)}+</span></p>
      {set && (
        <>
          <input type="hidden" name="budgetCurrency" value={currency} />
          <input type="hidden" name="budgetMin" value={list[lo]} />
          <input type="hidden" name="budgetMax" value={list[hi]} />
        </>
      )}
    </fieldset>
  )
}
