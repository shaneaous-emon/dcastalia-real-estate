'use client'
import { toast } from '@payloadcms/ui'
import { useState } from 'react'
import { api } from './api'
import { Switch } from './Switch'

/** Shows or hides one section on the live page, straight from Home. */
export function SectionSwitch({ field, label, initial }: { field: string; label: string; initial: boolean }) {
  const [on, setOn] = useState(initial)
  const [busy, setBusy] = useState(false)
  const change = async (next: boolean) => {
    setOn(next)
    setBusy(true)
    try {
      await api('/globals/page-content', 'POST', { [field]: next })
      toast.success(next ? `${label} is on the page` : `${label} is hidden. Nothing is deleted.`)
    } catch (e) {
      setOn(!next)
      toast.error(`Not saved. ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }
  return <Switch on={on} busy={busy} label={`Show ${label} on the page`} onChange={change} />
}
