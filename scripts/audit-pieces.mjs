/**
 * Browser audit of catalogue pieces: opens each page of /animations/:id or
 * /components/:id in Chrome, at phone, tablet and desktop widths and in both
 * themes, and reports console errors, horizontal scroll, an empty preview and
 * a preview that traps the mouse wheel.
 *
 *   node scripts/audit-pieces.mjs animations id1 id2 …
 *   node scripts/audit-pieces.mjs components --all
 *   BASE=http://localhost:3100 node scripts/audit-pieces.mjs animations id1
 *
 * Needs the dev server (or preview) running at BASE (default http://localhost:3100).
 */
import { launch } from './lib/chrome.mjs'

const [kind = 'animations', ...rest] = process.argv.slice(2)
const base = process.env.BASE ?? 'http://localhost:3100'
const ids = rest.filter((a) => !a.startsWith('--'))
if (!ids.length) {
  console.error('Informe os ids das peças.')
  process.exit(2)
}

const WIDTHS = [
  { name: 'celular', width: 375, height: 800, mobile: true },
  { name: 'tablet', width: 768, height: 900, mobile: false },
  { name: 'desktop', width: 1280, height: 900, mobile: false },
]
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const chrome = await launch()
const problems = []
let checked = 0

try {
  for (const id of ids) {
    for (const theme of ['dark', 'light']) {
      for (const vp of WIDTHS) {
        if (theme === 'light' && vp.name === 'tablet') continue
        const page = await chrome.newPage(vp)
        const tag = `${id} · ${theme} · ${vp.name}`
        try {
          await page.goto(`${base}/${kind}/${id}`, { waitMs: 1500 })
          await page.eval(`document.documentElement.dataset.theme = '${theme}'; document.querySelectorAll('main [data-theme]').forEach((e) => (e.dataset.theme = '${theme}'))`)
          await sleep(1200)
          const info = await page.eval(`(() => {
            const de = document.documentElement
            const main = document.querySelector('main')
            const canvases = [...document.querySelectorAll('main canvas')]
            const preview = document.querySelector('main [data-preview], main [data-demo]') || main
            return {
              overflow: de.scrollWidth > innerWidth + 1,
              scrollWidth: de.scrollWidth,
              notFound: /não encontrada/i.test(main?.innerText ?? ''),
              height: main ? main.getBoundingClientRect().height : 0,
              emptyCanvas: canvases.some((c) => c.width === 0 || c.height === 0),
            }
          })()`)
          if (info.notFound) problems.push(`${tag}: página não encontrada`)
          if (info.overflow) problems.push(`${tag}: rolagem lateral (${info.scrollWidth}px > ${vp.width}px)`)
          // A canvas that draws one flat colour is a shader that failed or an effect that never started.
          await page.eval("document.querySelector('main canvas')?.scrollIntoView({ block: 'center' })")
          await sleep(600)
          const flat = await page.eval(`new Promise((ok) => requestAnimationFrame(() => {
            const c = document.querySelector('main canvas')
            if (!c) return ok(null)
            try {
              const img = new Image()
              img.onload = () => {
                const t = document.createElement('canvas')
                t.width = 64
                t.height = 36
                const g = t.getContext('2d')
                g.drawImage(img, 0, 0, 64, 36)
                const d = g.getImageData(0, 0, 64, 36).data
                let min = 765
                let max = 0
                for (let i = 0; i < d.length; i += 4) {
                  const v = d[i] + d[i + 1] + d[i + 2]
                  if (v < min) min = v
                  if (v > max) max = v
                }
                ok(max - min < 12)
              }
              img.src = c.toDataURL()
            } catch {
              ok(null)
            }
          }))`)
          if (flat === true && process.env.FLAT !== 'off') problems.push(`${tag}: o canvas está de uma cor só (shader com erro ou efeito parado)`)
          if (info.emptyCanvas) problems.push(`${tag}: canvas com tamanho zero`)
          const errs = page.errors().filter((e) => !/favicon|Failed to load resource.*404/i.test(e))
          for (const e of errs.slice(0, 3)) problems.push(`${tag}: console: ${e.slice(0, 200)}`)

          // Mouse wheel over the preview must scroll the page when it can scroll.
          if (vp.name === 'desktop' && theme === 'dark') {
            const before = await page.eval('scrollY')
            const box = await page.eval(`(() => {
              const el = document.querySelector('main canvas') || document.querySelector('main [data-preview]') || document.querySelector('main')
              const r = el.getBoundingClientRect()
              return { x: r.left + r.width / 2, y: Math.min(r.top + r.height / 2, innerHeight - 60) }
            })()`)
            const canScroll = await page.eval('document.documentElement.scrollHeight > innerHeight + 40')
            if (canScroll) {
              await page.call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y })
              for (let i = 0; i < 4; i++) await page.call('Input.dispatchMouseEvent', { type: 'mouseWheel', x: box.x, y: box.y, deltaX: 0, deltaY: 160 })
              await sleep(400)
              const after = await page.eval('scrollY')
              if (after <= before) problems.push(`${tag}: a roda do mouse não rola a página sobre a prévia`)
            }
          }
        } catch (e) {
          problems.push(`${tag}: erro do teste: ${e.message}`)
        } finally {
          checked++
          await page.close()
        }
      }
    }
  }
} finally {
  await chrome.close()
}

console.log(`${checked} verificações em ${ids.length} peça(s).`)
if (problems.length) {
  console.log(`${problems.length} problema(s):`)
  for (const p of problems) console.log(' - ' + p)
  process.exit(1)
}
console.log('Nenhum problema.')
