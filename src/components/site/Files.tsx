'use client'
import { useRef, useState } from 'react'
import { ACCEPT, allowedName, FILES, size } from '../../lib/files'

/** Phone photos are several megabytes; at 2000 px they stay clear and send fast. */
async function shrink(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 700 * 1024) return file
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const k = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * k)
    canvas.height = Math.round(bitmap.height * k)
    const c = canvas.getContext('2d')!
    c.fillStyle = '#ffffff'
    c.fillRect(0, 0, canvas.width, canvas.height)
    c.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.84))
    return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }) : file
  } catch {
    return file
  }
}

export function Files({ files, onChange }: { files: File[]; onChange: (f: File[]) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [note, setNote] = useState('')
  const add = async (list: FileList) => {
    setNote('')
    const next = [...files]
    let said = ''
    for (const raw of Array.from(list)) {
      if (!allowedName(raw.name)) { said = `${raw.name} cannot be attached. Use PDF, Word, Excel, PowerPoint or a picture.`; continue }
      if (next.length >= FILES.max) { said = `You can attach ${FILES.max} files.`; break }
      const f = await shrink(raw)
      if (next.reduce((n, x) => n + x.size, f.size) > FILES.bytes) { said = `${raw.name} is too big. All files together can be 4 MB; put a link in the message for more.`; continue }
      next.push(f)
    }
    setNote(said)
    onChange(next)
  }
  return (
    <div className="files">
      <input ref={input} type="file" multiple accept={ACCEPT} hidden onChange={(e) => { if (e.target.files?.length) void add(e.target.files); e.target.value = '' }} />
      <button type="button" className="files__add" onClick={() => input.current?.click()}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><path d="M13.2 7.4 8 12.6a3.2 3.2 0 0 1-4.5-4.5l5.6-5.6a2.1 2.1 0 0 1 3 3l-5.5 5.5a1.1 1.1 0 0 1-1.5-1.5l4.8-4.8" /></svg>
        Attach files
      </button>
      <span className="files__hint">PDF, Office or pictures, up to 4 MB</span>
      {files.length > 0 && (
        <ul>
          {files.map((f, i) => (
            <li key={f.name + i}>
              <span>{f.name}</span><small>{size(f.size)}</small>
              <button type="button" aria-label={`Remove ${f.name}`} onClick={() => onChange(files.filter((_, k) => k !== i))}>
                <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="m2.5 2.5 7 7m0-7-7 7" /></svg>
              </button>
            </li>
          ))}
        </ul>
      )}
      {note && <p role="alert">{note}</p>}
    </div>
  )
}
