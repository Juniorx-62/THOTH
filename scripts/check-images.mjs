/**
 * Conferência das fotos nas telas e animações: abre cada peça no Chrome e mede,
 * para cada <img> visível, quanto da foto é cortada pelo enquadramento
 * (object-cover) e quanto ela é ampliada além do tamanho real do arquivo.
 *
 *   node scripts/check-images.mjs layouts            todos os modelos de tela
 *   node scripts/check-images.mjs layouts id1 id2    só esses
 *   node scripts/check-images.mjs animations --all
 *   BASE=http://localhost:3100 node scripts/check-images.mjs layouts
 *
 * Limites: corte acima de 45 % ou ampliação acima de 1,3× viram aviso.
 * Sem BASE, sobe o próprio Vite numa porta livre.
 */
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { launch } from './lib/chrome.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const positional = args.filter((a) => !a.startsWith('--'))
const kind = positional[0] ?? 'layouts'
const index = JSON.parse(readFileSync(resolve(ROOT, 'src/catalog/catalog-index.json'), 'utf8'))
const ids = positional.length > 1 ? positional.slice(1) : (index[kind] ?? []).map((x) => x.id)
const MAX_CROP = Number(process.env.MAX_CROP ?? 0.45)
const MAX_UP = Number(process.env.MAX_UP ?? 1.3)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const freePort = () =>
  new Promise((ok, fail) => {
    const s = createServer()
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => ok(port))
    })
    s.on('error', fail)
  })

let server = null
let base = process.env.BASE
if (!base) {
  const port = await freePort()
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'dev', '--port', String(port), '--strictPort'], { cwd: ROOT, stdio: 'ignore' })
  base = `http://localhost:${port}`
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(base)).ok) break
    } catch {
      /* ainda subindo */
    }
    await sleep(500)
  }
}

const MEASURE = `(async () => {
  document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = 'eager'))
  await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r }))))
  const out = []
  for (const img of document.querySelectorAll('main img')) {
    const cs = getComputedStyle(img)
    const w = img.offsetWidth, h = img.offsetHeight
    if (!w || !h || cs.visibility === 'hidden' || cs.display === 'none') continue
    const nw = img.naturalWidth, nh = img.naturalHeight
    if (!nw) continue
    const fit = cs.objectFit
    let scale, crop = 0
    if (fit === 'cover') {
      scale = Math.max(w / nw, h / nh)
      crop = 1 - Math.min(1, (w * h) / (nw * nh * scale * scale))
    } else if (fit === 'contain') scale = Math.min(w / nw, h / nh)
    else scale = Math.max(w / nw, h / nh)
    const r = img.getBoundingClientRect()
    out.push({ src: new URL(img.currentSrc || img.src).pathname, nw, nh, w, h, fit, scale: +scale.toFixed(2), crop: +crop.toFixed(2), alt: img.alt.slice(0, 40), top: Math.round(r.top + scrollY) })
  }
  return out
})()`

const chrome = await launch()
const rows = []
try {
  for (const id of ids) {
    for (const vp of [
      { name: 'desktop', width: 1280, height: 900, mobile: false },
      { name: 'celular', width: 375, height: 800, mobile: true },
    ]) {
      const page = await chrome.newPage(vp)
      try {
        await page.goto(`${base}/${kind}/${id}`, { waitMs: 2200 })
        await page.eval("document.documentElement.dataset.theme = 'dark'")
        const imgs = await page.eval(MEASURE, { timeout: 40000 })
        for (const i of imgs) rows.push({ id, vp: vp.name, ...i })
      } catch (e) {
        console.log(`! ${id} ${vp.name}: ${e.message}`)
      } finally {
        await page.close()
      }
    }
  }
} finally {
  await chrome.close()
  server?.kill()
}

const bad = rows.filter((r) => r.crop > MAX_CROP || r.scale > MAX_UP)
console.log(`${rows.length} fotos medidas em ${ids.length} peça(s); ${bad.length} com aviso.`)
for (const r of bad) {
  const why = [r.crop > MAX_CROP ? `corta ${Math.round(r.crop * 100)}%` : '', r.scale > MAX_UP ? `amplia ${r.scale}x` : ''].filter(Boolean).join(', ')
  console.log(` - ${r.id} · ${r.vp}: ${r.src} (${r.nw}x${r.nh} em ${r.w}x${r.h}) ${why}`)
}
process.exit(0)
