'use client'
import { toast } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'
import { useEffect, useState } from 'react'
import { api } from './api'
import { Status } from './Status'
import { Switch } from './Switch'

type Cell = DefaultCellComponentProps

export function SwitchCell({ cellData, rowData, collectionSlug, field }: Cell) {
  const [on, setOn] = useState(Boolean(cellData))
  const [busy, setBusy] = useState(false)
  useEffect(() => setOn(Boolean(cellData)), [cellData])
  const name = 'name' in field ? String(field.name) : ''
  const label = 'label' in field && typeof field.label === 'string' ? field.label : name
  const who = rowData?.name || rowData?.author || ''
  const change = async (next: boolean) => {
    setOn(next)
    setBusy(true)
    try {
      await api(`/${collectionSlug}/${rowData.id}`, 'PATCH', { [name]: next })
      toast.success(`${who}: ${label.toLowerCase()} is ${next ? 'on' : 'off'}`)
    } catch (e) {
      setOn(!next)
      toast.error(`Not saved. ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }
  return <Switch on={on} busy={busy} label={`${who}: ${label}`} onChange={change} />
}

const site = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '')

export function LinksCell({ rowData }: Cell) {
  const links = [
    [rowData?.url, rowData?.url && site(rowData.url)],
    [rowData?.liveUrl, rowData?.archived ? 'Archive' : 'Website'],
    [rowData?.caseStudyUrl, 'Case study'],
    [rowData?.behanceUrl, 'Behance'],
  ].filter(([href]) => href) as [string, string][]
  if (!links.length) return <span className="dre-none">No link</span>
  return (
    <span className="dre-links">
      {links.map(([href, label]) => <a key={href + label} href={href} target="_blank" rel="noreferrer" title={href}>{label}</a>)}
    </span>
  )
}

export const TextCell = ({ cellData }: Cell) => (cellData ? <span>{String(cellData)}</span> : <span className="dre-none">Not given</span>)

export function PhoneCell({ cellData }: Cell) {
  const phone = String(cellData || '')
  return phone ? <a className="dre-phone" href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a> : <span className="dre-none">None</span>
}

export const StatusCell = ({ cellData, rowData }: Cell) => <Status id={rowData.id} value={String(cellData || 'new')} name={rowData?.name} />

const ALERTS: Record<string, string> = { sent: 'Sent', failed: 'Failed', off: 'Not sent' }
export function AlertCell({ cellData, rowData }: Cell) {
  const v = String(cellData || 'off')
  return <span className={`dre-alert dre-alert--${v}`} title={rowData?.alertNote || undefined}>{ALERTS[v] || v}</span>
}
