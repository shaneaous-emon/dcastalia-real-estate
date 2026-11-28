export type ClientLinkFields = {
  name: string
  liveUrl?: string | null
  caseStudyUrl?: string | null
  behanceUrl?: string | null
  archived?: boolean | null
}

export type CopyMode = 'best' | 'live' | 'case' | 'all' | 'names'

/** Best single link for sharing: live site, then case study, then Behance. */
export function bestLink(c: ClientLinkFields): string | null {
  if (c.liveUrl && !c.archived) return c.liveUrl
  return c.caseStudyUrl || c.behanceUrl || null
}

/** Numbered list ready to paste into WhatsApp, email, or proposals. */
export function whatsappList(clients: ClientLinkFields[], mode: CopyMode = 'best'): string {
  if (mode === 'live') {
    const filtered = clients.filter((c) => !c.archived && c.liveUrl)
    return filtered.map((c, i) => `${i + 1}. ${c.name} - ${c.liveUrl}`).join('\n')
  }
  if (mode === 'case') {
    const filtered = clients.filter((c) => c.caseStudyUrl)
    return filtered.map((c, i) => `${i + 1}. ${c.name} - ${c.caseStudyUrl}`).join('\n')
  }
  if (mode === 'names') {
    return clients.map((c, i) => `${i + 1}. ${c.name}`).join('\n')
  }
  if (mode === 'all') {
    return clients
      .map((c, i) => {
        const parts: string[] = []
        if (!c.archived && c.liveUrl) parts.push(`Live: ${c.liveUrl}`)
        if (c.caseStudyUrl) parts.push(`Case study: ${c.caseStudyUrl}`)
        if (c.behanceUrl) parts.push(`Behance: ${c.behanceUrl}`)
        return `${i + 1}. ${c.name}${parts.length ? ` (${parts.join(' | ')})` : ''}`
      })
      .join('\n')
  }
  return clients
    .map((c, i) => {
      const link = bestLink(c)
      return `${i + 1}. ${c.name}${link ? ` - ${link}` : ''}`
    })
    .join('\n')
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/** Minimal RFC 4180 CSV parser (quotes, commas and newlines inside quotes). */
export function parseCSV(text: string): Record<string, string>[] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let q = false
  const src = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (q) {
      if (ch === '"' && src[i + 1] === '"') { field += '"'; i++ }
      else if (ch === '"') q = false
      else field += ch
    } else if (ch === '"') q = true
    else if (ch === ',') { row.push(field); field = '' }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++
      row.push(field); rows.push(row); row = []; field = ''
    } else field += ch
  }
  if (field.length || row.length) { row.push(field); rows.push(row) }
  const [head, ...body] = rows.filter((r) => r.some((c) => c.trim() !== ''))
  if (!head) return []
  const keys = head.map((h) => h.trim().toLowerCase().replace(/[^a-z]/g, ''))
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()])))
}

export function toCSV(rows: Record<string, unknown>[], cols: string[]): string {
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n')
}
