/**
 * Conferência das telas que aparecem direto na página (as seções de site): abre cada
 * uma no Chrome em 375, 768 e 1280 px e aponta erros no console, rolagem lateral da
 * página, abas de variação cortadas e janela com rolagem própria dentro da prévia.
 *
 *   node scripts/check-layouts.mjs                todas as telas com `inline`
 *   node scripts/check-layouts.mjs id1 id2        só essas
 *   BASE=http://localhost:3100 node scripts/check-layouts.mjs
 *
 * Sem BASE, sobe o próprio Vite numa porta livre. Precisa do Chrome (scripts/lib/chrome.mjs).
 */
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { launch } from './lib/chrome.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const registry = readFileSync(resolve(ROOT, 'src/catalog/layouts/registry-sections.ts'), 'utf8')
const all = [...registry.matchAll(/^\s+id: '([\w-]+)',/gm)].map((m) => m[1])
const ids = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const jobs = ids.length ? ids : all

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

const chrome = await launch()
const problems = []
let checked = 0
try {
  for (const id of jobs) {
    for (const width of [375, 768, 1280]) {
      const page = await chrome.newPage({ width, height: 900, mobile: width < 500 })
      const tag = `${id} · ${width}`
      try {
        await page.goto(`${base}/layouts/${id}`, { waitMs: 6000 })
        const info = await page.eval(`(() => {
          const g = document.querySelector('[role="radiogroup"]')
          const wrap = g?.parentElement
          const box = g?.closest('.overflow-clip')
          const tabs = g ? g.getBoundingClientRect() : null
          const host = wrap ? wrap.getBoundingClientRect() : null
          return {
            hasBox: !!box,
            pageOverflow: document.documentElement.scrollWidth > innerWidth + 1,
            // the tabs must be whole or reachable by scrolling their own strip, never hidden under something
            tabsCut: !!(tabs && host && tabs.right > host.right + 1 && !(wrap.scrollWidth > wrap.clientWidth + 1)),
            ownScroll: box ? [...box.querySelectorAll('*')].some((e) => { const c = getComputedStyle(e); return /(auto|scroll)/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 4 && e.clientHeight > 300 }) : false,
          }
        })()`)
        if (!info.hasBox) problems.push(`${tag}: a tela não apareceu direto na página`)
        if (info.pageOverflow) problems.push(`${tag}: rolagem lateral da página`)
        if (info.tabsCut) problems.push(`${tag}: abas de variação cortadas`)
        if (info.ownScroll) problems.push(`${tag}: janela com rolagem própria dentro da prévia`)
        const errs = page.errors().filter((e) => !/favicon|Failed to load resource.*404/i.test(e))
        for (const e of errs.slice(0, 2)) problems.push(`${tag}: console: ${e.slice(0, 160)}`)
      } catch (e) {
        problems.push(`${tag}: erro do teste: ${e.message}`)
      } finally {
        checked++
        await page.close()
      }
    }
  }
} finally {
  await chrome.close()
  server?.kill()
}
console.log(`${checked} verificações em ${jobs.length} tela(s).`)
if (problems.length) {
  console.log(`${problems.length} problema(s):`)
  for (const p of problems) console.log(' - ' + p)
  process.exit(1)
}
console.log('Nenhum problema.')
