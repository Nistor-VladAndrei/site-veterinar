/**
 * Pre-renders every 3D asset defined in src/three/scenes.tsx to transparent
 * WebP files in public/renders, using the dev-only studio page.
 *
 *   1. npm run dev            (in another terminal)
 *   2. npm run render:assets  [asset names…]
 *
 * Uses the locally installed Chrome/Edge through playwright-core.
 */
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const BASE = process.env.STUDIO_URL ?? 'http://localhost:5173/studio.html'
const OUT = resolve('public/renders')
mkdirSync(OUT, { recursive: true })

const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean)
const executablePath = candidates.find((p) => existsSync(p))
if (!executablePath) throw new Error('Chrome/Edge not found — set CHROME_PATH')

const browser = await chromium.launch({
  executablePath,
  args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 2600, height: 2300 } })
page.on('console', (m) => m.type() === 'error' && console.error('  [page]', m.text()))
page.on('pageerror', (e) => console.error('  [page error]', e.message))

await page.goto(BASE)
await page.waitForFunction(() => Array.isArray(window.__renders))
const all = await page.evaluate(() => window.__renders)
const wanted = process.argv.slice(2)
const list = wanted.length ? all.filter((n) => wanted.includes(n)) : all

for (const name of list) {
  const t = Date.now()
  await page.goto(`${BASE}?r=${name}`)
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 120_000 })
  const { data, w, h } = await page.evaluate(() => {
    const c = document.querySelector('canvas')
    return { data: c.toDataURL('image/png'), w: c.width / 2, h: c.height / 2 }
  })
  const png = Buffer.from(data.split(',')[1], 'base64')
  await sharp(png)
    .resize(w, h, { kernel: 'lanczos3' })
    .webp({ quality: 86, alphaQuality: 92, effort: 6, smartSubsample: true })
    .toFile(resolve(OUT, `${name}.webp`))
  if (name === 'hero-poster') {
    await sharp(png).resize(560, 616).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(resolve(OUT, 'hero-poster-sm.webp'))
  }
  console.log(`✓ ${name} (${Date.now() - t} ms)`)
}

if (!wanted.length || wanted.includes('og')) {
  await page.setViewportSize({ width: 1200, height: 630 })
  await page.goto(`${BASE}?og`)
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60_000 })
  const shot = await page.locator('#og').screenshot()
  await sharp(shot).jpeg({ quality: 86, mozjpeg: true }).toFile(resolve('public/og-image.jpg'))
  console.log('✓ og-image.jpg')
}

await browser.close()
