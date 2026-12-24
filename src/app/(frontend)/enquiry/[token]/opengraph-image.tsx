import { ImageResponse } from 'next/og'
import { readFile } from 'fs/promises'
import { join } from 'path'
import { enquiryByToken } from '../../../../lib/enquiryByToken'
import { enquiryRows, refNo } from '../../../../lib/reply'

export const alt = 'Your enquiry to Dcastalia'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const cut = (v: string, n: number) => (v.length > n ? `${v.slice(0, n).trim()}…` : v)

/** The card WhatsApp shows under a reply: what this client asked for. */
export default async function OG({ params }: { params: Promise<{ token: string }> }) {
  const lead = await enquiryByToken((await params).token)
  const logo = `data:image/svg+xml;base64,${(await readFile(join(process.cwd(), 'public/brand/dcastalia-wordmark-white.svg'))).toString('base64')}`
  const rows = lead ? enquiryRows(lead).filter(([k]) => ['You need', 'Budget', 'Company', 'Sent'].includes(k)) : []
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#171A1C', color: '#fff', padding: '64px 72px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 30, color: '#C7CED1' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={210} height={44} alt="" style={{ objectFit: 'contain' }} />
          <span>{lead ? refNo(lead.id) : ''}</span>
        </div>
        <div style={{ display: 'flex', fontSize: 60, lineHeight: 1.1, letterSpacing: -2 }}>{lead ? `Your enquiry, ${cut(lead.name, 26)}` : 'Your enquiry'}</div>
        <div style={{ display: 'flex', flexDirection: 'column', background: '#fff', color: '#171A1C', borderRadius: 24, padding: '12px 36px', fontSize: 32 }}>
          {rows.map(([k, v], i) => (
            <div key={k} style={{ display: 'flex', padding: '14px 0', borderTop: i ? '1px solid #E4E7E8' : 'none' }}>
              <span style={{ width: 200, color: '#5F686D' }}>{k}</span><span>{cut(v, 48)}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  )
}
