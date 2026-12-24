/**
 * Makes the web sizes of the covers and logos in seed/ and puts them in public/img, so the page
 * serves plain files and never depends on Vercel's image service (its monthly limit ran out on
 * 2026-12-23 and the page lost its pictures).
 *
 *   pnpm images        run after adding or changing a file in seed/covers or seed/logos, then commit
 *
 * An image uploaded in the admin is not in here; the page then uses the sizes Payload made for it.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve(import.meta.dirname, '..')
const out = path.join(root, 'public/img')
const SETS = [
  // A cover is 305px wide at most, so 640 is sharp on a 2x screen and 960/1280 on denser or zoomed ones.
  { dir: 'seed/covers', widths: [400, 500, 640, 960, 1280], webp: { quality: 86, smartSubsample: true, effort: 6 }, sharpen: true },
  { dir: 'seed/logos', widths: [200, 400], webp: { quality: 88, alphaQuality: 90, smartSubsample: true, effort: 6 } },
]

fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })
const manifest = {}
for (const set of SETS) {
  for (const file of fs.readdirSync(path.join(root, set.dir)).sort()) {
    if (!/\.(png|jpe?g|webp)$/i.test(file)) continue
    const src = fs.readFileSync(path.join(root, set.dir, file))
    const { width, height } = await sharp(src).metadata()
    const hash = crypto.createHash('sha1').update(src).update(JSON.stringify(set)).digest('hex').slice(0, 8)
    const stem = `${path.parse(file).name}.${hash}`
    const widths = [...new Set(set.widths.map((w) => Math.min(w, width)))]
    for (const w of widths) {
      let im = sharp(src).resize({ width: w, kernel: 'lanczos3' })
      if (set.sharpen) im = im.sharpen({ sigma: 0.6, m1: 0.6, m2: 1.4 })
      await im.webp(set.webp).toFile(path.join(out, `${stem}-${w}.webp`))
    }
    // The size in bytes (picture size for a WebP) ties the entry to this exact file: a replacement uploaded under the same
    // name in the admin is not mistaken for it.
    manifest[file] = { bytes: src.length, size: [width, height], stem, widths }
  }
}
fs.writeFileSync(path.join(root, 'src/lib/images.json'), JSON.stringify(manifest, null, 1) + '\n')
const files = fs.readdirSync(out)
console.log(`${Object.keys(manifest).length} images, ${files.length} files, ${Math.round(files.reduce((n, f) => n + fs.statSync(path.join(out, f)).size, 0) / 1024)} KB`)
