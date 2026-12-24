/** What a visitor can attach. Vercel takes at most 4.5 MB in one request, so 4 MB for all files together. */
export const FILES = { max: 3, bytes: 4 * 1024 * 1024 }

const START: Record<string, { type: string; is: (b: Uint8Array) => boolean }> = (() => {
  const at = (sig: number[], from = 0) => (b: Uint8Array) => sig.every((x, i) => b[from + i] === x)
  const zip = at([0x50, 0x4b, 0x03, 0x04]), old = at([0xd0, 0xcf, 0x11, 0xe0]), office = 'application/vnd.openxmlformats-officedocument.'
  return {
    pdf: { type: 'application/pdf', is: at([0x25, 0x50, 0x44, 0x46]) },
    jpg: { type: 'image/jpeg', is: at([0xff, 0xd8, 0xff]) },
    jpeg: { type: 'image/jpeg', is: at([0xff, 0xd8, 0xff]) },
    png: { type: 'image/png', is: at([0x89, 0x50, 0x4e, 0x47]) },
    webp: { type: 'image/webp', is: at([0x57, 0x45, 0x42, 0x50], 8) },
    docx: { type: `${office}wordprocessingml.document`, is: zip },
    xlsx: { type: `${office}spreadsheetml.sheet`, is: zip },
    pptx: { type: `${office}presentationml.presentation`, is: zip },
    doc: { type: 'application/msword', is: old },
    xls: { type: 'application/vnd.ms-excel', is: old },
    ppt: { type: 'application/vnd.ms-powerpoint', is: old },
  }
})()

export const ACCEPT = Object.keys(START).map((x) => `.${x}`).join(',')
const ext = (name: string) => name.split('.').pop()?.toLowerCase() || ''
export const allowedName = (name: string) => ext(name) in START

/** The type comes from the file's own first bytes, never from what the browser says. */
export function fileType(name: string, bytes: Uint8Array): string | null {
  const t = START[ext(name)]
  return t?.is(bytes) ? t.type : null
}

export const cleanName = (name: string) => name.replace(/[^\p{L}\p{N}._ -]/gu, '').replace(/\s+/g, ' ').trim().slice(-80) || 'file'
export const size = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`)
