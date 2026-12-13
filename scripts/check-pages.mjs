/**
 * Varredura de páginas: abre cada rota num Chrome sem janela, no desktop e no
 * celular, e aponta erros no console, falhas de carregamento e conteúdo que
 * passa da largura da tela.
 *
 *   node scripts/check-pages.mjs [origem=http://localhost:3000] [--only=/kit,/components] [--shots=pasta] [--force]
 *
 * No servidor de desenvolvimento, sem --only, para logo: a varredura completa esgota a
 * memória dele. Rode no build de produção (npm run build e npm run start).
 *
 * Sem --only, verifica todas as rotas do catálogo (componentes, Kit HTML,
 * animações, modelos de tela e guias) e as páginas principais.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch } from './lib/chrome.mjs'

const args = process.argv.slice(2)
const origin = args.find((a) => /^https?:/.test(a)) ?? 'http://localhost:3000'
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',')
const shots = args.find((a) => a.startsWith('--shots='))?.slice(8)
/** Pages that no index links to: --extra=/a,/b */
const extra = args.find((a) => a.startsWith('--extra='))?.slice(8).split(',')
if (shots) mkdirSync(shots, { recursive: true })

// The full sweep on the dev server runs it out of memory halfway (it crashed with code 134 on
// 11/12/2026): stop early and point to the production build. --only, or --force, goes ahead.
if (!only && !args.includes('--force')) {
  const html = await fetch(origin, { headers: { connection: 'close' } }).then((r) => r.text()).catch(() => '')
  if (/@vite\/client|\/@id\/virtual:/.test(html)) {
    console.error(`${origin} é o servidor de desenvolvimento: a varredura completa esgota a memória dele.\nRode no build de produção (npm run build e npm run start), use --only=/kit,/components para poucas páginas, ou --force para insistir.`)
    // Exiting while the fetch socket still closes trips a libuv assertion on Windows.
    await new Promise((r) => setTimeout(r, 100))
    process.exit(2)
  }
}

const viewports = [
  { name: 'desktop', width: 1366, height: 900, mobile: false },
  { name: 'celular', width: 375, height: 812, mobile: true },
]

const chrome = await launch()
const results = []
try {
  // Route list comes from the app itself: the main pages plus every link on the catalogue indexes.
  const boot = await chrome.newPage()
  let paths = ['/', '/favorites', '/components', '/kit', '/animations', '/layouts', '/guides', '/playground/button', '/code', '/design-system', '/studio', '/inspiration', '/settings']
  for (const index of ['/components', '/kit', '/animations', '/layouts', '/guides']) {
    await boot.goto(origin + index, { waitMs: 1200 })
    const links = await boot.eval(`[...document.querySelectorAll('main a[href], a[href]')].map(a => a.getAttribute('href')).filter(h => h && h.startsWith('${index}/'))`)
    paths = paths.concat(links)
  }
  await boot.close()
  paths = [...new Set(paths.map((p) => p.split('#')[0].split('?')[0]))].filter((p) => !/\.[a-z0-9]+$/i.test(p))
  if (extra) paths = [...new Set([...paths, ...extra])]
  if (only) paths = paths.filter((p) => only.some((o) => p === o || p.startsWith(o + '/') || p.startsWith(o + '?')))
  console.log(`${paths.length} páginas × ${viewports.length} larguras`)

  for (const vp of viewports) {
    const page = await chrome.newPage(vp)
    for (const path of paths) {
      page.clearEvents()
      await page.goto(origin + path, { waitMs: 1800 })
      const m = await page
        .eval(`(() => {
          const cw = document.documentElement.clientWidth;
          const over = [];
          for (const el of document.querySelectorAll('body *')) {
            const r = el.getBoundingClientRect();
            if (r.width && r.right > cw + 1 && getComputedStyle(el).position !== 'fixed') {
              const p = el.parentElement && el.parentElement.getBoundingClientRect();
              if (!p || p.right <= cw + 1) over.push(el.tagName.toLowerCase() + '.' + String(el.className).split(' ').slice(0, 3).join('.'));
            }
          }
          return { sw: document.documentElement.scrollWidth, cw, over: over.slice(0, 4), title: document.title, notFound: location.pathname !== '/layouts/not-found-pages' && /não encontrad|not found/i.test(document.body.innerText.slice(0, 400)) };
        })()`)
        .catch((e) => ({ error: String(e) }))
      const errors = page.errors().filter((e) => !/favicon/.test(e))
      const res = { vp: vp.name, path, ...m, errors }
      results.push(res)
      const bad = errors.length || m.sw > m.cw || m.notFound || m.error
      if (bad) console.log(`✗ ${vp.name} ${path}`, JSON.stringify({ overflow: m.sw > m.cw ? m.over : undefined, errors: errors.slice(0, 3), notFound: m.notFound || undefined }))
      if (shots) writeFileSync(join(shots, `${vp.name}${path.replace(/[/?=&]+/g, '_') || '_home'}.png`), await page.screenshot())
    }
    await page.close()
  }
} finally {
  await chrome.close()
}
const bad = results.filter((r) => r.errors.length || r.sw > r.cw || r.notFound || r.error)
console.log(`\n${results.length} verificações, ${bad.length} com problema.`)
process.exitCode = bad.length ? 1 : 0
