// Architecture line-art for the hero: two towers, a building under construction,
// a tower crane and a fading ground grid. Every stroke uses pathLength=1 so the
// motion layer can draw it with stroke-dashoffset.

type Seg = [number, number, number, number]

const W = 760
const H = 560
const GROUND = 470

function tower(x: number, w: number, top: number, floor: number, mull: number): Seg[] {
  const s: Seg[] = [
    [x, GROUND, x, top],
    [x, top, x + w, top],
    [x + w, top, x + w, GROUND],
  ]
  for (let y = top + floor; y < GROUND; y += floor) s.push([x, y, x + w, y])
  for (let mx = x + mull; mx < x + w - 2; mx += mull) s.push([mx, top, mx, GROUND])
  return s
}

function construction(x: number, w: number, top: number): Seg[] {
  const s: Seg[] = []
  const bays = 3
  const bw = w / bays
  for (let i = 0; i <= bays; i++) s.push([x + i * bw, GROUND, x + i * bw, top])
  for (let y = GROUND - 28; y >= top; y -= 28) s.push([x - 6, y, x + w + 6, y])
  // diagonal braces on alternating bays and levels
  let level = 0
  for (let y = GROUND; y - 28 >= top; y -= 28, level++) {
    const b = level % bays
    if (level % 2 === 0) s.push([x + b * bw, y, x + (b + 1) * bw, y - 28])
    else s.push([x + (b + 1) * bw, y, x + b * bw, y - 28])
  }
  return s
}

function crane(mx: number, mw: number, top: number, jibL: number, jibR: number, hookX: number): Seg[] {
  const s: Seg[] = [
    [mx, GROUND, mx, top],
    [mx + mw, GROUND, mx + mw, top],
  ]
  // mast lattice
  for (let y = GROUND; y > top; y -= mw) {
    s.push([mx, y, mx + mw, y])
    s.push([mx, y, mx + mw, Math.max(top, y - mw)])
  }
  const jibTop = top
  const jibBot = top + 10
  // jib and counter-jib chords
  s.push([jibL, jibBot, jibR, jibBot])
  s.push([jibL + 8, jibTop, mx, jibTop])
  s.push([mx + mw, jibTop, jibR, jibTop])
  for (let x = jibL + 8; x < jibR - 10; x += 16) {
    s.push([x, jibTop, x + 8, jibBot])
    s.push([x + 8, jibBot, x + 16, jibTop])
  }
  // apex and tie bars
  const apexX = mx + mw / 2
  const apexY = top - 46
  s.push([mx, jibTop, apexX, apexY], [mx + mw, jibTop, apexX, apexY])
  s.push([apexX, apexY, jibL + 40, jibTop], [apexX, apexY, jibR - 6, jibTop])
  // counterweight
  s.push([jibR - 34, jibBot, jibR - 34, jibBot + 16], [jibR - 34, jibBot + 16, jibR - 8, jibBot + 16], [jibR - 8, jibBot + 16, jibR - 8, jibBot])
  // hook cable and block
  const hookY = top + 128
  s.push([hookX, jibBot, hookX, hookY], [hookX - 7, hookY, hookX + 7, hookY], [hookX + 7, hookY, hookX + 7, hookY + 10], [hookX + 7, hookY + 10, hookX - 7, hookY + 10], [hookX - 7, hookY + 10, hookX - 7, hookY])
  return s
}

const SEGMENTS: Seg[] = [
  ...tower(50, 128, 150, 14, 26),
  ...tower(200, 150, 64, 14, 30),
  ...construction(386, 150, 190),
  ...crane(590, 14, 54, 300, 744, 450),
]

const GROUND_LINES: { seg: Seg; o: number }[] = [
  { seg: [0, GROUND, W, GROUND], o: 1 },
  ...[10, 22, 38, 58].map((d, i) => ({ seg: [0, GROUND + d, W, GROUND + d] as Seg, o: 0.55 - i * 0.12 })),
]

export function HeroArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} fill="none" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {GROUND_LINES.map(({ seg: [x1, y1, x2, y2], o }, i) => (
          <line key={`g${i}`} className="art-line" pathLength={1} x1={x1} y1={y1} x2={x2} y2={y2} opacity={o} />
        ))}
        {SEGMENTS.map(([x1, y1, x2, y2], i) => (
          <line key={i} className="art-line" pathLength={1} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
      </g>
    </svg>
  )
}
