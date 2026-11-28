import { ImageResponse } from 'next/og'

export const alt = 'Dcastalia: digital flagship partner for iconic real estate brands'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OG() {
  const lines: [number, number, number, number][] = []
  // simple tower outlines for the right side
  for (let y = 150; y <= 540; y += 18) lines.push([700, y, 840, y], [870, y - 60 < 90 ? 90 : y - 60, 1030, y - 60 < 90 ? 90 : y - 60])
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#171A1C', color: '#fff', padding: 80, position: 'relative' }}>
        <svg width="1200" height="630" style={{ position: 'absolute', inset: 0, opacity: 0.16 }}>
          <rect x="700" y="150" width="140" height="390" fill="none" stroke="#fff" />
          <rect x="870" y="90" width="160" height="450" fill="none" stroke="#fff" />
          {lines.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" />)}
          <line x1="0" y1="540" x2="1200" y2="540" stroke="#fff" />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 30 }}>
            <svg width="34" height="40" viewBox="7 5 22 26"><path d="M22.4 12.96 25.19 14.95v9.21L22.4 22.14z" fill="#C7CED1" /><path d="M25.2 24.15 14.25 16.25V7.2l-3.45 1.36v9.08l8.19 5.9-8.19 3.28 2.79 1.98z" fill="#C7CED1" /><path d="m25.2 14.94-10.94-7.74-3.46 1.35 8.17 5.8-8.17 3.28v9.19l2.79 1.97v-9.14z" fill="#fff" /></svg>
            Dcastalia
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 76, lineHeight: 1.02, letterSpacing: -3, fontWeight: 300 }}>
            <span>Digital flagship partner for</span>
            <span style={{ color: '#8A9499' }}>iconic real estate brands.</span>
          </div>
          <div style={{ display: 'flex', gap: 48, fontSize: 24, color: '#C7CED1' }}>
            <span>17+ years</span><span>150+ property brands</span><span>250+ projects</span>
          </div>
        </div>
      </div>
    ),
    size,
  )
}
