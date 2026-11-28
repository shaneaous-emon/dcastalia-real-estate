// Architecture line-art for the hero: two towers, a building under construction,
// a tower crane and a fading ground grid. Grouped by architectural layer so the
// motion system can draw the skyline in calm, deliberate phases.

type Seg = [number, number, number, number]

const W = 760
const H = 560
const GROUND = 470

function towerLayers(x: number, w: number, top: number, floor: number, mull: number) {
  const frame: Seg[] = [
    [x, GROUND, x, top],
    [x, top, x + w, top],
    [x + w, top, x + w, GROUND],
  ]
  const details: Seg[] = []
  for (let y = top + floor; y < GROUND; y += floor) details.push([x, y, x + w, y])
  for (let mx = x + mull; mx < x + w - 2; mx += mull) details.push([mx, top, mx, GROUND])
  return { frame, details }
}

function constructionLayers(x: number, w: number, top: number) {
  const frame: Seg[] = []
  const details: Seg[] = []
  const bays = 3
  const bw = w / bays
  for (let i = 0; i <= bays; i++) frame.push([x + i * bw, GROUND, x + i * bw, top])
  for (let y = GROUND - 28; y >= top; y -= 28) details.push([x - 6, y, x + w + 6, y])
  let level = 0
  for (let y = GROUND; y - 28 >= top; y -= 28, level++) {
    const b = level % bays
    if (level % 2 === 0) details.push([x + b * bw, y, x + (b + 1) * bw, y - 28])
    else details.push([x + (b + 1) * bw, y, x + b * bw, y - 28])
  }
  return { frame, details }
}

function craneLayers(mx: number, mw: number, top: number, jibL: number, jibR: number, hookX: number) {
  const structure: Seg[] = [
    [mx, GROUND, mx, top],
    [mx + mw, GROUND, mx + mw, top],
  ]
  for (let y = GROUND; y > top; y -= mw) {
    structure.push([mx, y, mx + mw, y])
    structure.push([mx, y, mx + mw, Math.max(top, y - mw)])
  }
  const jibTop = top
  const jibBot = top + 10
  structure.push([jibL, jibBot, jibR, jibBot])
  structure.push([jibL + 8, jibTop, mx, jibTop])
  structure.push([mx + mw, jibTop, jibR, jibTop])
  for (let x = jibL + 8; x < jibR - 10; x += 16) {
    structure.push([x, jibTop, x + 8, jibBot])
    structure.push([x + 8, jibBot, x + 16, jibTop])
  }
  const apexX = mx + mw / 2
  const apexY = top - 46
  structure.push([mx, jibTop, apexX, apexY], [mx + mw, jibTop, apexX, apexY])
  structure.push([apexX, apexY, jibL + 40, jibTop], [apexX, apexY, jibR - 6, jibTop])
  structure.push(
    [jibR - 34, jibBot, jibR - 34, jibBot + 16],
    [jibR - 34, jibBot + 16, jibR - 8, jibBot + 16],
    [jibR - 8, jibBot + 16, jibR - 8, jibBot],
  )

  const hookY = top + 128
  const hook: Seg[] = [
    [hookX, jibBot, hookX, hookY],
    [hookX - 7, hookY, hookX + 7, hookY],
    [hookX + 7, hookY, hookX + 7, hookY + 10],
    [hookX + 7, hookY + 10, hookX - 7, hookY + 10],
    [hookX - 7, hookY + 10, hookX - 7, hookY],
  ]
  return { structure, hook }
}

const T1 = towerLayers(50, 128, 150, 14, 26)
const T2 = towerLayers(200, 150, 64, 14, 30)
const CONS = constructionLayers(386, 150, 190)
const CRANE = craneLayers(590, 14, 54, 300, 744, 450)

const FRAMES: Seg[] = [...T1.frame, ...T2.frame, ...CONS.frame]
const DETAILS: Seg[] = [...T1.details, ...T2.details, ...CONS.details]

const GROUND_LINES: { seg: Seg; o: number }[] = [
  { seg: [0, GROUND, W, GROUND], o: 1 },
  ...[10, 22, 38, 58].map((d, i) => ({ seg: [0, GROUND + d, W, GROUND + d] as Seg, o: 0.55 - i * 0.12 })),
]

export function HeroArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} fill="none" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {GROUND_LINES.map(({ seg: [x1, y1, x2, y2], o }, i) => (
          <line key={`g${i}`} className="art-line art-ground" pathLength={1} x1={x1} y1={y1} x2={x2} y2={y2} opacity={o} />
        ))}
        {FRAMES.map(([x1, y1, x2, y2], i) => (
          <line key={`f${i}`} className="art-line art-frame" pathLength={1} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
        {DETAILS.map(([x1, y1, x2, y2], i) => (
          <line key={`d${i}`} className="art-line art-detail" pathLength={1} x1={x1} y1={y1} x2={x2} y2={y2} opacity={0.82} />
        ))}
        {CRANE.structure.map(([x1, y1, x2, y2], i) => (
          <line key={`c${i}`} className="art-line art-crane" pathLength={1} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
        <g className="art-hook-group">
          {CRANE.hook.map(([x1, y1, x2, y2], i) => (
            <line key={`h${i}`} className="art-line art-hook" pathLength={1} x1={x1} y1={y1} x2={x2} y2={y2} />
          ))}
        </g>
      </g>
    </svg>
  )
}
