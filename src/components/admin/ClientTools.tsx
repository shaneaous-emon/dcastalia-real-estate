'use client'
import { Button, toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { parseCSV, slugify, toCSV, whatsappList } from '../../lib/clientLinks'

type Client = {
  id: number | string
  name: string
  liveUrl?: string | null
  caseStudyUrl?: string | null
  behanceUrl?: string | null
  archived?: boolean | null
  inMarquee?: boolean | null
  published?: boolean | null
}

const truthy = (v?: string) => /^(1|true|yes|y|x)$/i.test((v || '').trim())

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, { credentials: 'include', ...init })
  if (!res.ok) throw new Error((await res.text()).slice(0, 200))
  return res.json() as Promise<T>
}

async function allClients(publishedOnly = false): Promise<Client[]> {
  const where = publishedOnly ? '&where[published][equals]=true' : ''
  const data = await api<{ docs: Client[] }>(`/clients?limit=2000&depth=0&sort=_order${where}`)
  return data.docs
}

export function ClientTools() {
  const router = useRouter()
  const csvInput = useRef<HTMLInputElement>(null)
  const logoInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState<string | null>(null)

  const copyWhatsApp = async () => {
    setBusy('copy')
    try {
      const list = whatsappList(await allClients(true))
      await navigator.clipboard.writeText(list)
      toast.success(`Copied ${list.split('\n').length} clients. Paste it into WhatsApp.`)
    } catch (e) {
      toast.error(`Could not copy: ${(e as Error).message}`)
    } finally {
      setBusy(null)
    }
  }

  const exportCSV = async () => {
    const rows = await allClients()
    const csv = toCSV(rows as never, ['name', 'liveUrl', 'caseStudyUrl', 'behanceUrl', 'archived', 'inMarquee', 'published'])
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'dcastalia-real-estate-clients.csv'
    a.click()
  }

  const importCSV = async (file: File) => {
    setBusy('csv')
    try {
      const rows = parseCSV(await file.text()).filter((r) => r.name)
      if (!rows.length) throw new Error('No rows with a "name" column found.')
      const existing = new Map((await allClients()).map((c) => [slugify(c.name), c]))
      let created = 0
      let updated = 0
      for (const r of rows) {
        const body: Record<string, unknown> = { name: r.name }
        if ('liveurl' in r) body.liveUrl = r.liveurl || null
        if ('casestudyurl' in r) body.caseStudyUrl = r.casestudyurl || null
        if ('behanceurl' in r) body.behanceUrl = r.behanceurl || null
        if ('archived' in r) body.archived = truthy(r.archived)
        if ('inmarquee' in r) body.inMarquee = truthy(r.inmarquee)
        if ('published' in r && r.published !== '') body.published = truthy(r.published)
        const match = existing.get(slugify(r.name))
        const init = { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
        if (match) {
          await api(`/clients/${match.id}`, { method: 'PATCH', ...init })
          updated++
        } else {
          await api('/clients', { method: 'POST', ...init })
          created++
        }
      }
      toast.success(`Import done: ${created} added, ${updated} updated.`)
      router.refresh()
    } catch (e) {
      toast.error(`Import failed: ${(e as Error).message}`)
    } finally {
      setBusy(null)
      if (csvInput.current) csvInput.current.value = ''
    }
  }

  const uploadLogos = async (files: FileList) => {
    setBusy('logos')
    try {
      const clients = new Map((await allClients()).map((c) => [slugify(c.name), c]))
      const missed: string[] = []
      let done = 0
      for (const file of Array.from(files)) {
        const key = slugify(file.name.replace(/\.[a-z0-9]+$/i, '').replace(/^logo[-_ ]/i, ''))
        const client = clients.get(key) || [...clients.entries()].find(([k]) => k.startsWith(key) || key.startsWith(k))?.[1]
        if (!client) { missed.push(file.name); continue }
        const form = new FormData()
        form.append('file', file)
        form.append('_payload', JSON.stringify({ alt: `${client.name} logo` }))
        const media = await api<{ doc: { id: number | string } }>('/media', { method: 'POST', body: form })
        await api(`/clients/${client.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ logo: media.doc.id }),
        })
        done++
      }
      toast.success(`${done} logos attached.${missed.length ? ` No client found for: ${missed.join(', ')}` : ''}`)
      router.refresh()
    } catch (e) {
      toast.error(`Upload failed: ${(e as Error).message}`)
    } finally {
      setBusy(null)
      if (logoInput.current) logoInput.current.value = ''
    }
  }

  return (
    <div className="dre-tools">
      <div className="dre-tools__main">
        <Button buttonStyle="primary" size="small" margin={false} onClick={copyWhatsApp} disabled={!!busy}>
          {busy === 'copy' ? 'Copying…' : 'Copy for WhatsApp'}
        </Button>
        <span className="dre-tools__note">Numbered list in the order below, each with its best link (live site, then case study, then Behance).</span>
      </div>
      <div className="dre-tools__more">
        <Button buttonStyle="secondary" size="small" margin={false} onClick={() => csvInput.current?.click()} disabled={!!busy}>
          {busy === 'csv' ? 'Importing…' : 'Import CSV'}
        </Button>
        <Button buttonStyle="secondary" size="small" margin={false} onClick={() => logoInput.current?.click()} disabled={!!busy}>
          {busy === 'logos' ? 'Uploading…' : 'Upload logos'}
        </Button>
        <Button buttonStyle="subtle" size="small" margin={false} onClick={exportCSV} disabled={!!busy}>
          Download CSV
        </Button>
        <a className="dre-tools__help" href="/admin-help/clients-template.csv" download>CSV template</a>
      </div>
      <input ref={csvInput} type="file" accept=".csv,text/csv" hidden onChange={(e) => e.target.files?.[0] && importCSV(e.target.files[0])} />
      <input ref={logoInput} type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files?.length && uploadLogos(e.target.files)} />
      <p className="dre-tools__hint">
        Upload logos: select many files at once. Name each file after the client (e.g. <code>sheltech.svg</code>) and it is attached automatically.
      </p>
    </div>
  )
}
