'use client'
import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { parseCSV, slugify, toCSV } from '../../lib/clientLinks'
import { ShareList } from './ShareList'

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

async function allClients(): Promise<Client[]> {
  const data = await api<{ docs: Client[] }>('/clients?limit=2000&depth=0&sort=_order')
  return data.docs
}

export function ClientTools() {
  const router = useRouter()
  const csvInput = useRef<HTMLInputElement>(null)
  const logoInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState<string | null>(null)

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
    <details className="dre-more">
      <summary>More: copy the list, add many clients or logos at once</summary>
      <div className="dre-more__grid">
        <section>
          <h3>Copy the list</h3>
          <ShareList />
        </section>
        <section>
          <h3>Add many logos</h3>
          <p>Name each file after its client, for example sheltech.svg. Each logo finds its client by itself.</p>
          <button type="button" className="dre-btn dre-btn--ghost" onClick={() => logoInput.current?.click()} disabled={!!busy}>{busy === 'logos' ? 'Uploading…' : 'Choose logos'}</button>
        </section>
        <section>
          <h3>Add many clients</h3>
          <p>Fill in the <a href="/admin-help/clients-template.csv" download>sample sheet</a> and bring it back as a CSV file. A client already in the list is updated, not added twice.</p>
          <div className="dre-share__row">
            <button type="button" className="dre-btn dre-btn--ghost" onClick={() => csvInput.current?.click()} disabled={!!busy}>{busy === 'csv' ? 'Adding…' : 'Choose CSV file'}</button>
            <button type="button" className="dre-btn dre-btn--ghost" onClick={exportCSV} disabled={!!busy}>Download the list</button>
          </div>
        </section>
      </div>
      <input ref={csvInput} type="file" accept=".csv,text/csv" hidden onChange={(e) => e.target.files?.[0] && importCSV(e.target.files[0])} />
      <input ref={logoInput} type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files?.length && uploadLogos(e.target.files)} />
    </details>
  )
}
