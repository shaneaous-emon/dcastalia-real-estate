/** The hero's pixels: one set of points that forms the project, its website, its sales software and its app.
    Plain WebGL, no 3D library, so it stays small. Everything it draws is made here; there are no image files. */

type P = [number, number, number, number] // x, y, z, tone (0..1 grey to white, -1 teal, 9 hidden)
type Draw = (g: CanvasRenderingContext2D, r: (x: number, y: number, w: number, h: number, tone: number) => void) => void
type Layer = { w: number; h: number; z: number; x?: number; y?: number; draw: Draw }
type Shape = { pts: Float32Array; ry: number; rx: number }

const TEAL = -1
const rng = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646 }
const damp = (a: number, b: number, l: number, dt: number) => a + (b - a) * (1 - Math.exp(-l * dt))

// ---- The project: a small group of towers ------------------------------------------------------
const TOWERS = [[-3.5, 0, 2.2, 2.2, 6.4], [-0.5, -0.6, 2.6, 2.4, 9.6], [2.7, 0.2, 2.1, 2.3, 7.5], [-2.1, 2.9, 1.8, 1.5, 2.5], [1.7, 3, 2.2, 1.6, 3.4], [5, 2, 1.5, 1.6, 2.2]]
const GROUND = -4.6
function towers(): P[] {
  const out: P[] = [], r = rng(3), s = 0.105
  for (const [bx, bz, w, d, h] of TOWERS) {
    const face = (len: number, at: (a: number, y: number) => [number, number, number]) => {
      for (let a = 0; a <= len; a += s) for (let y = 0; y <= h; y += s) {
        const [px, py, pz] = at(a, y)
        if (a < s || a > len - s || y > h - s) out.push([px, py, pz, 1])
        else if (y % 0.63 < s) out.push([px, py, pz, 0.42])
        else if (a % 0.52 >= s) {
          const k = Math.floor(a / 0.52) * 31 + Math.floor(y / 0.63) * 57 + Math.trunc(bx * 100)
          if (Math.abs(Math.sin(k * 12.9)) > 0.86) out.push([px, py, pz, k % 5 ? 0.95 : TEAL])
        }
      }
    }
    face(w, (a, y) => [bx - w / 2 + a, y + GROUND, bz + d / 2])
    face(d, (a, y) => [bx + w / 2, y + GROUND, bz + d / 2 - a])
    for (let a = 0; a <= w; a += s * 2) for (let b = 0; b <= d; b += s * 2) out.push([bx - w / 2 + a, h + GROUND, bz - d / 2 + b, 0.5])
  }
  for (let i = 0; i < 1200; i++) { const a = r() * 6.283, q = 2 + r() * 4.2; out.push([Math.cos(a) * q, GROUND - 0.02, Math.sin(a) * q, 0.2]) }
  return out
}

// ---- Screens: drawn small on a canvas, then every painted pixel becomes a point -----------------
function screens(layers: Layer[], step: number): P[] {
  const out: P[] = []
  for (const { w, h, z, x = 0, y = 0, draw } of layers) {
    const c = document.createElement('canvas'); c.width = w; c.height = h
    const g = c.getContext('2d', { willReadFrequently: true })
    if (!g) continue
    draw(g, (a, b, ww, hh, t) => { g.fillStyle = t < 0 ? '#0000ff' : `rgb(${t * 255},${t * 255},0)`; g.fillRect(a, b, ww, hh) })
    const d = g.getImageData(0, 0, w, h).data
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4
      if (d[k + 3] > 120) out.push([(i - w / 2) * step + x, (h / 2 - j) * step + y, z, d[k + 2] > 120 && d[k] < 40 ? TEAL : d[k] / 255])
    }
  }
  return out
}
type R = Parameters<Draw>[1]
const frame = (r: R, w: number, h: number, t = 0.9) => { r(0, 0, w, 1, t); r(0, h - 1, w, 1, t); r(0, 0, 1, h, t); r(w - 1, 0, 1, h, t) }
const tower = (g: CanvasRenderingContext2D, r: R, x: number, top: number, w: number, base: number, t: number) => {
  r(x, top, w, base - top, t)
  for (let y = top + 4; y < base - 2; y += 4) g.clearRect(x + 2, y, w - 4, 2)
}

/** Letters drawn by hand, one character per pixel. Never use a font here: at this size every computer draws a font
    differently (an installed Graphik turns into blobs), and the words must read the same everywhere. */
const GLYPHS: Record<string, string> = {
  A: '...11...|..1111..|..1111..|.11..11.|.11..11.|.11..11.|.111111.|11....11|11....11|11....11',
  Y: '11....11|11....11|.11..11.|.11..11.|..1111..|...11...|...11...|...11...|...11...|...11...',
  a: '||| .1111.|....11|....11|.11111|11..11|11..11|.11111',
  d: '....11|....11|....11|.11111|11..11|11..11|11..11|11..11|11..11|.11111',
  e: '|||.1111.|11..11|11..11|111111|11....|11...1|.1111.',
  h: '11....|11....|11....|11111.|11..11|11..11|11..11|11..11|11..11|11..11',
  m: '|||111111111.|11..11..11|11..11..11|11..11..11|11..11..11|11..11..11|11..11..11',
  n: '|||11111.|11..11|11..11|11..11|11..11|11..11|11..11',
  o: '|||.1111.|11..11|11..11|11..11|11..11|11..11|.1111.',
  r: '|||11.11|11111|111..|11...|11...|11...|11...',
  s: '|||.11111|11....|11....|.1111.|....11|....11|11111.',
  u: '|||11..11|11..11|11..11|11..11|11..11|11..11|.11111',
  w: '|||11..11..11|11..11..11|11..11..11|11..11..11|11..11..11|.1111111.|..11..11..',
}
function write(r: R, word: string, x: number, y: number) {
  for (const ch of word) {
    if (ch === ' ') { x += 4; continue }
    const rows = GLYPHS[ch].replaceAll(' ', '').split('|')
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '1') r(x + i, y + j, 1, 1, 1) })
    x += Math.max(...rows.map((w) => w.length)) + 2
  }
}

/** A property website: photo of the project, headline, a button, three residences below. */
const website = () => screens([
  { w: 150, h: 98, z: 0, draw(_g, r) { frame(r, 150, 98); r(0, 10, 150, 1, 0.6); r(5, 4, 14, 3, 0.95); for (const x of [94, 108, 122]) r(x, 5, 9, 1, 0.5); r(136, 3, 10, 5, 0.9) } },
  { w: 136, h: 50, z: 0.7, y: 1.3, draw(g, r) {
    for (let y = 0; y < 50; y++) for (let x = 0; x < 136; x++) if ((x + y) % 2 === 0) r(x, y, 1, 1, 0.1 + (y / 50) * 0.28)
    g.clearRect(6, 9, 70, 37); g.clearRect(83, 2, 51, 48)
    tower(g, r, 84, 14, 18, 50, 0.75); tower(g, r, 104, 4, 15, 50, 0.95); tower(g, r, 121, 22, 13, 50, 0.6)
    write(r, 'A new', 11, 11); write(r, 'address', 11, 24); r(11, 38, 24, 6, TEAL)
  } },
  ...[0, 1, 2].map((i): Layer => ({ w: 40, h: 24, z: 1.1 + i * 0.15, x: -4.55 + i * 4.75, y: -3.1, draw(g, r) {
    frame(r, 40, 24, 0.7); for (let y = 2; y < 14; y++) for (let x = 2; x < 38; x++) if ((x * 2 + y) % 3 === 0) r(x, y, 1, 1, 0.3)
    g.clearRect(9 + i * 3, 2, 20, 12); r(10 + i * 3, [7, 4, 8][i], 5, [7, 10, 6][i], 0.55); r(17 + i * 3, [3, 6, 4][i], 5, [11, 8, 10][i], 0.95); r(24 + i * 3, [9, 8, 6][i], 4, [5, 6, 8][i], 0.4); r(3, 17, 20, 2, 0.95); r(3, 20, 12, 1, 0.45)
  } })),
], 0.1)

/** Sales software: collections month by month, and the buyers in three stages below. */
const software = () => screens([
  { w: 150, h: 98, z: 0, draw(_g, r) { frame(r, 150, 98); r(25, 0, 1, 98, 0.5); r(5, 4, 14, 4, 0.95); for (let i = 0; i < 6; i++) { r(5, 14 + i * 10, 3, 3, i === 1 ? TEAL : 0.6); r(11, 14 + i * 10, 10, 2, i === 1 ? 0.95 : 0.35) } } },
  { w: 112, h: 40, z: 0.8, x: 1.35, y: 2.3, draw(_g, r) { frame(r, 112, 40, 0.5); [9, 13, 11, 17, 14, 21, 18, 25, 22, 29, 26, 33].forEach((v, i) => r(6 + i * 9, 38 - v, 6, v, i === 9 ? TEAL : 0.6)) } },
  ...[0, 1, 2].map((i): Layer => ({ w: 34, h: 42, z: 1.2 + i * 0.12, x: -2.4 + i * 3.85, y: -2.3, draw(_g, r) {
    frame(r, 34, 42, 0.45); r(3, 3, 14, 2, 0.95)
    for (let k = 0; k < 3; k++) {
      const y = 9 + k * 11
      r(3, y, 28, 1, 0.6); r(3, y + 8, 28, 1, 0.6); r(3, y, 1, 9, 0.6); r(30, y, 1, 9, 0.6)
      r(6, y + 3, 3, 3, (k + i) % 3 ? 0.7 : TEAL); r(11, y + 3, 14, 1, 0.95); r(11, y + 5, 9, 1, 0.45)
    }
  } })),
], 0.1)

/** The buyer's app: their home, how far the building is, and what is paid. */
const app = () => screens([
  { w: 58, h: 112, z: 0, draw(g, r) { g.strokeStyle = 'rgb(240,240,0)'; g.lineWidth = 1.6; g.beginPath(); g.roundRect(1, 1, 56, 110, 9); g.stroke(); r(22, 4, 14, 2, 0.6) } },
  { w: 48, h: 31, z: 0.4, x: 0.15, y: 2.85, draw(g, r) { frame(r, 48, 31, 0.8); tower(g, r, 14, 9, 9, 29, 0.7); tower(g, r, 25, 4, 9, 29, 0.95) } },
  { w: 48, h: 24, z: 0.45, x: 0.15, y: -0.05, draw(_g, r) { write(r, 'Your', 1, 0); write(r, 'home', 1, 13) } },
  { w: 48, h: 4, z: 0.5, x: 0.15, y: -1.7, draw(_g, r) { r(0, 0, 48, 3, 0.25); r(0, 0, 34, 3, TEAL) } },
  ...[0, 1].map((i): Layer => ({ w: 48, h: 11, z: 0.5 + i * 0.08, x: 0.17, y: -2.75 - i * 1.22, draw(_g, r) { frame(r, 48, 11, 0.6); r(4, 4, 3, 3, i ? 0.5 : TEAL); r(11, 4, 18, 1, 0.95); r(11, 6, 12, 1, 0.45); r(35, 4, 9, 3, i ? 0.35 : 0.9) } })),
], 0.093)

const MAKE: [() => P[], number, number][] = [[towers, -0.62, 0.3], [website, -0.42, 0.1], [software, -0.42, 0.1], [app, -0.5, 0.06]]
export const SHAPES = MAKE.length

// ---- WebGL --------------------------------------------------------------------------------------
const VERT = `attribute vec4 a,b;attribute float n;uniform mat4 mv,pr;uniform float k,px,asp,t,vis;uniform vec2 m;varying vec4 c;
vec3 tone(float v){return v>5.?vec3(0.):v<0.?vec3(.31,.76,.72):mix(vec3(.17,.2,.21),vec3(.97),v);}
void main(){float q=smoothstep(n*.55,n*.55+.45,k),w=q*(1.-q)*4.;
vec3 p=mix(a.xyz,b.xyz,q)+w*.75*vec3(sin(n*40.+a.y),cos(n*53.+a.x),sin(n*71.));
float e=smoothstep(n*.6,n*.6+.4,vis);p.y+=(1.-e)*(n*3.-5.);p+=.012*vec3(sin(t+n*90.),cos(t*1.1+n*70.),0.);
vec4 v=mv*vec4(p,1.),g=pr*v;vec2 d=(g.xy/g.w-m)*vec2(asp,1.);float f=exp(-dot(d,d)*26.);g.xy+=normalize(d+1e-4)*f*.075*g.w/vec2(asp,1.);
c=vec4(mix(tone(a.w),tone(b.w),q),mix(a.w>5.?0.:1.,b.w>5.?0.:1.,q)*e);gl_Position=g;gl_PointSize=c.a<.02?0.:px/-v.z*(1.+f*.6);}`
const FRAG = `precision mediump float;varying vec4 c;void main(){vec2 d=abs(gl_PointCoord-.5);if(max(d.x,d.y)>.4||c.a<.02)discard;gl_FragColor=vec4(c.rgb*c.a,c.a);}`
const BOX_V = `attribute vec3 p;uniform mat4 mv,pr;uniform float s,g;void main(){gl_Position=pr*mv*vec4(p.x,g+(p.y-g)*s,p.z,1.);}`
const BOX_F = `precision lowp float;void main(){gl_FragColor=vec4(0.);}`
const FOV = (26 * Math.PI) / 180

export type Pixels = { go(i: number): void; pointer(x: number, y: number, vx: number, vy: number): void; play(on: boolean): void; stop(): void }

export function pixels(canvas: HTMLCanvasElement, o: { still: boolean; onShape(i: number): void; onFail(): void }): Pixels | null {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true })
  if (!gl) return null
  const build = (v: string, f: string) => {
    const p = gl.createProgram()
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const sh = gl.createShader(t)!; gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(p, sh) }
    gl.linkProgram(p)
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null
  }
  const dots = build(VERT, FRAG), boxes = build(BOX_V, BOX_F)
  if (!dots || !boxes) return null

  // The towers set the number of points; the other shapes reuse them.
  const r = rng(9), raw = towers(), N = Math.max(raw.length, 15000)
  const fit = (list: P[]) => {
    const a = new Float32Array(N * 4)
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]] }
    for (let i = 0; i < N; i++) { const p = list[i % list.length]; a[i * 4] = p[0]; a[i * 4 + 1] = p[1]; a[i * 4 + 2] = p[2]; a[i * 4 + 3] = i < list.length ? p[3] : 9 }
    return a
  }
  const shapes: (Shape | undefined)[] = [{ pts: fit(raw), ry: MAKE[0][1], rx: MAKE[0][2] }]
  const shape = (i: number) => (shapes[i] ||= { pts: fit(MAKE[i][0]()), ry: MAKE[i][1], rx: MAKE[i][2] })

  const buf = (data: Float32Array) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b }
  const A = buf(shapes[0]!.pts), B = buf(shapes[0]!.pts), S = buf(Float32Array.from({ length: N }, r))
  const load = (b: WebGLBuffer | null, d: Float32Array) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW) }
  // Solid boxes inside the towers hide the points behind them
  const tri: number[] = []
  for (const [x, z, w, d, h] of TOWERS) {
    const X = [x - w / 2 + 0.05, x + w / 2 - 0.05], Y = [GROUND - 0.1, GROUND + h - 0.06], Z = [z - d / 2 + 0.05, z + d / 2 - 0.05]
    const v = (i: number) => tri.push(X[i & 1], Y[(i >> 1) & 1], Z[(i >> 2) & 1])
    for (const [a, b, c, e] of [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]]) [a, b, c, a, c, e].forEach(v)
  }
  const T = buf(new Float32Array(tri))

  const u = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n)
  const U = Object.fromEntries(['mv', 'pr', 'k', 'px', 'asp', 't', 'vis', 'm'].map((n) => [n, u(dots, n)]))
  const V = Object.fromEntries(['mv', 'pr', 's', 'g'].map((n) => [n, u(boxes, n)]))
  const attr = (p: WebGLProgram, n: string, b: WebGLBuffer | null, size: number) => { const l = gl.getAttribLocation(p, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0) }

  // For any size of canvas: how far back, and how much to shift, so that the whole shape fits
  let W = 1, H = 1, asp = 1
  const view = new Map<number, [number, number, number]>()
  const frameFor = (i: number): [number, number, number] => {
    const got = view.get(i); if (got) return got
    const s = shape(i), box = (d: number, cx: number, cy: number) => {
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9
      const f = 1 / Math.tan(FOV / 2), c = Math.cos(s.ry), n = Math.sin(s.ry), cr = Math.cos(s.rx), sr = Math.sin(s.rx)
      for (let k = 0; k < N; k += 7) {
        const t = s.pts[k * 4 + 3]; if (t > 5 || t === 0.2) continue // the loose ground pixels may run out of frame
        const X = s.pts[k * 4], Y = s.pts[k * 4 + 1], Z = s.pts[k * 4 + 2], x = X * c + Z * n, z = -X * n + Z * c, y = Y * cr - z * sr, zz = Y * sr + z * cr - d
        const px = ((x - cx) * f) / asp / -zz, py = ((y - cy) * f) / -zz
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py)
      }
      return [x0, x1, y0, y1]
    }
    let lo = 12, hi = 90, cx = 0, cy = 0
    for (let k = 0; k < 14; k++) {
      const d = (lo + hi) / 2, [x0, x1, y0, y1] = box(d, cx, cy), h = d * Math.tan(FOV / 2)
      cx += ((x0 + x1) / 2) * h * asp; cy += ((y0 + y1) / 2) * h
      if ((x1 - x0) / 2 > 0.93 || (y1 - y0) / 2 > 0.93) lo = d; else hi = d
    }
    const out: [number, number, number] = [hi, cx, cy]; view.set(i, out); return out
  }

  let cur = 0, next = 0, k = 0, vis = o.still ? 1 : 0, solid = o.still ? 1 : 0, hold = 4.2, auto = !o.still, t = 0
  let ry = shapes[0]!.ry, rx = shapes[0]!.rx, d = 0, cx = 0, cy = 0, mx = 9, my = 9, tx = 0, ty = 0, sx = 0, sy = 0
  let raf = 0, last = 0, seen = false, dead = false

  const go = (i: number, stay: boolean) => {
    if (stay) hold = 12
    if (i === next || dead) return
    if (k > 0) cur = next
    load(A, shape(cur).pts); load(B, shape(i).pts); next = i; k = 0.0001; o.onShape(i)
    if (o.still) { k = 0; cur = i; load(A, shape(i).pts); solid = i ? 0 : 1; d = 0; ry = shape(i).ry; rx = shape(i).rx; draw(0) }
  }

  const mv = new Float32Array(16), pr = new Float32Array(16)
  function draw(dt: number) {
    if (!gl || !dots || !boxes) return
    t += dt; vis = Math.min(1, vis + dt / 1.7)
    if (k > 0 && (k = Math.min(1, k + dt / 1.9)) >= 1) { load(A, shape(next).pts); k = 0; cur = next }
    if (auto && (hold -= dt) < 0) { go((next + 1) % SHAPES, false); hold = 5 }
    const s = shape(next), [fd, fx, fy] = frameFor(next)
    if (!d) [d, cx, cy] = [fd, fx, fy]
    d = damp(d, fd, 2.2, dt); cx = damp(cx, fx, 2.2, dt); cy = damp(cy, fy, 2.2, dt); ry = damp(ry, s.ry, 1.9, dt); rx = damp(rx, s.rx, 1.9, dt)
    sx = damp(sx, tx, 2, dt); sy = damp(sy, ty, 2, dt); solid = damp(solid, cur === 0 && next === 0 && vis >= 1 ? 1 : 0, next ? 16 : 3, dt)
    const yaw = ry + sx * 0.14 + (o.still ? 0 : Math.sin(t * 0.3) * 0.045), pitch = rx + sy * 0.05
    const c = Math.cos(yaw), n = Math.sin(yaw), cr = Math.cos(pitch), sr = Math.sin(pitch), f = 1 / Math.tan(FOV / 2)
    mv.set([c, n * sr, -n * cr, 0, 0, cr, sr, 0, n, -c * sr, c * cr, 0, -cx, -cy, -d, 1])
    pr.set([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, -1.02, -1, 0, 0, -2.02, 0])
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST)
    if (solid > 0.03) {
      gl.useProgram(boxes); gl.colorMask(false, false, false, false); attr(boxes, 'p', T, 3)
      gl.uniformMatrix4fv(V.mv, false, mv); gl.uniformMatrix4fv(V.pr, false, pr); gl.uniform1f(V.s, solid); gl.uniform1f(V.g, GROUND - 0.1)
      gl.drawArrays(gl.TRIANGLES, 0, tri.length / 3); gl.colorMask(true, true, true, true)
    }
    gl.useProgram(dots); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    attr(dots, 'a', A, 4); attr(dots, 'b', B, 4); attr(dots, 'n', S, 1)
    gl.uniformMatrix4fv(U.mv, false, mv); gl.uniformMatrix4fv(U.pr, false, pr); gl.uniform1f(U.k, k); gl.uniform1f(U.t, o.still ? 0 : t); gl.uniform1f(U.vis, vis)
    gl.uniform1f(U.asp, asp); gl.uniform2f(U.m, mx, my); gl.uniform1f(U.px, (H / 2) * f * 0.098)
    gl.drawArrays(gl.POINTS, 0, N)
  }
  const tick = (now: number) => { raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000); last = now; draw(dt) }
  const run = () => { cancelAnimationFrame(raf); if (seen && !dead && !o.still) { last = performance.now(); raf = requestAnimationFrame(tick) } else if (!dead) draw(0) }

  const ro = new ResizeObserver(() => {
    // Drawn at twice the size on ordinary screens and scaled down, so the small squares stay even
    const dpr = devicePixelRatio || 1, q = dpr < 1.75 ? dpr * 2 : Math.min(dpr, innerWidth < 768 ? 2.25 : 3); W = Math.max(1, Math.round(canvas.clientWidth * q)); H = Math.max(1, Math.round(canvas.clientHeight * q))
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
    asp = W / H; view.clear(); d = 0; if (o.still || !seen) draw(0)
  })
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run() })
  const lost = (e: Event) => { e.preventDefault(); dead = true; cancelAnimationFrame(raf); o.onFail() }
  ro.observe(canvas); io.observe(canvas); canvas.addEventListener('webglcontextlost', lost)

  return {
    go: (i) => go(i, true),
    pointer(x, y, vx, vy) { mx = x; my = y; tx = vx; ty = vy },
    play(on) { auto = on && !o.still; hold = Math.min(hold, 2) },
    stop() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); canvas.removeEventListener('webglcontextlost', lost); gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
