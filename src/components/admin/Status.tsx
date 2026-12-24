'use client'
import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { api } from './api'

export const STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'proposal', label: 'Proposal sent' },
  { value: 'won', label: 'Won' },
  { value: 'closed', label: 'Closed' },
]

/** Change an enquiry's status without opening it. */
export function Status({ id, value, name }: { id: number | string; value?: string | null; name?: string }) {
  const router = useRouter()
  const [now, setNow] = useState(value || 'new')
  const [busy, setBusy] = useState(false)
  useEffect(() => setNow(value || 'new'), [value])
  const change = async (next: string) => {
    const before = now
    setNow(next)
    setBusy(true)
    try {
      await api(`/leads/${id}`, 'PATCH', { status: next })
      router.refresh()
    } catch (e) {
      setNow(before)
      toast.error(`Status not saved. ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }
  return (
    <select className={`dre-status dre-status--${now}`} aria-label={`Status of ${name || 'this enquiry'}`} value={now} disabled={busy} onChange={(e) => change(e.target.value)}>
      {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
    </select>
  )
}
