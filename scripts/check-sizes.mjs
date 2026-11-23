/**
 * Conferência do tamanho e do enquadramento das animações: abre cada peça no Chrome
 * e mede, dentro do palco da prévia, o retângulo que o conteúdo ocupa. Avisa quando o
 * conteúdo é pequeno demais para o palco, sai dele (cortado) ou está fora do centro.
 *
 *   node scripts/check-sizes.mjs                    animações novas ou alteradas desde a main
 *   node scripts/check-sizes.mjs id1 id2            só essas
 *   BASE=http://localhost:3100 node scripts/check-sizes.mjs
 *
 * Sem BASE, sobe o próprio Vite numa porta livre. Precisa do Chrome (scripts/lib/chrome.mjs).
 */
import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:net'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { launch } from './lib/chrome.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const index = JSON.parse(readFileSync(resolve(ROOT, 'src/catalog/catalog-index.json'), 'utf8'))
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'))
let ids = args
if (!ids.length) {
  const old = spawnSync('git', ['show', 'main:src/catalog/catalog-index.json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 })
  const prev = new Map(JSON.parse(old.stdout).animations.map((x) => [x.id, JSON.stringify(x)]))
  ids = index.animations.filter((x) => prev.get(x.id) !== JSON.stringify(x)).map((x) => x.id)
}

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

const MEASURE = `(() => {
  const st = document.querySelector('main section[data-theme]')
  if (!st) return null
  const sb = st.getBoundingClientRect()
  let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity
  for (const el of st.querySelectorAll('*')) {
    const cs = getComputedStyle(el)
    if (cs.display === 'contents' || cs.visibility === 'hidden' || cs.position === 'fixed') continue
    if (el.closest('[class*="pointer-events-none"][class*="absolute"][class*="size-2.5"]')) continue
    let q = el.getBoundingClientRect()
    // What a scrolling or clipping ancestor hides is not on screen: measure only the visible part.
    for (let p = el.parentElement; p && p !== st; p = p.parentElement) {
      const c = getComputedStyle(p)
      if (/hidden|auto|scroll|clip/.test(c.overflowX + c.overflowY)) {
        const pr = p.getBoundingClientRect()
        q = { left: Math.max(q.left, pr.left), right: Math.min(q.right, pr.right), top: Math.max(q.top, pr.top), bottom: Math.min(q.bottom, pr.bottom) }
        q.width = q.right - q.left
        q.height = q.bottom - q.top
      }
    }
    if (!(q.width > 0) || !(q.height > 0)) continue
    // The stage's own dotted background and corner marks are not content.
    if (q.width >= sb.width - 2 && q.height >= sb.height - 2) continue
    if (el.matches('[aria-hidden="true"]') && q.width < 14 && q.height < 14) continue
    l = Math.min(l, q.left); r = Math.max(r, q.right); t = Math.min(t, q.top); b = Math.max(b, q.bottom)
  }
  if (l === Infinity) return { empty: true }
  return {
    sw: Math.round(sb.width), sh: Math.round(sb.height),
    w: Math.round(r - l), h: Math.round(b - t),
    dx: Math.round((l + r) / 2 - (sb.left + sb.right) / 2), dy: Math.round((t + b) / 2 - (sb.top + sb.bottom) / 2),
    out: Math.round(Math.max(sb.left - l, r - sb.right, sb.top - t, b - sb.bottom, 0)),
  }
})()`

const chrome = await launch()
const bad = []
let n = 0
try {
  for (const id of ids) {
    for (const [name, width] of [['desktop', 1280], ['celular', 375]]) {
      const page = await chrome.newPage({ width, height: 900, mobile: width < 500 })
      try {
        await page.goto(`${base}/animations/${id}`, { waitMs: 2500 })
        await page.eval("document.querySelector('main section[data-theme]')?.scrollIntoView({ block: 'center' })")
        await sleep(900)
        const m = await page.eval(MEASURE)
        n++
        if (!m) bad.push(`${id} · ${name}: sem palco`)
        else if (m.empty) bad.push(`${id} · ${name}: palco vazio`)
        else {
          const why = []
          if (m.w < m.sw * 0.36 && m.h < m.sh * 0.4) why.push(`pequeno (${m.w}x${m.h} em ${m.sw}x${m.sh})`)
          if (m.out > 3) why.push(`sai ${m.out}px do palco`)
          if (Math.abs(m.dx) > m.sw * 0.06 || Math.abs(m.dy) > m.sh * 0.08) why.push(`fora do centro (${m.dx}, ${m.dy})`)
          if (why.length) bad.push(`${id} · ${name}: ${why.join('; ')}`)
        }
      } catch (e) {
        bad.push(`${id} · ${name}: erro ${e.message}`)
      } finally {
        await page.close()
      }
    }
  }
} finally {
  await chrome.close()
  server?.kill()
}
console.log(`${n} medições em ${ids.length} animação(ões); ${bad.length} aviso(s).`)
for (const b of bad) console.log(' - ' + b)
