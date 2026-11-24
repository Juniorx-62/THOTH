// F1: opens every extracted project (React from its dist/, HTML as is, by http and by file://) in a
// headless Chrome (CDP 9301, profile under F1/) and records console errors, failed requests, broken
// images, what rendered, Orthos init and whether clicking the controls changes the page.
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const F1 = 'C:/Users/4Selet/AppData/Local/Temp/auditoria-integral/F1'
process.env.TEMP = process.env.TMP = F1 // chrome.mjs puts its profile in os.tmpdir()
const { launch } = await import(pathToFileURL('C:/Users/4Selet/www/THOTH/scripts/lib/chrome.mjs').href)
const P = join(F1, process.env.PROJ_DIR ?? 'proj')
const SHOTS = join(F1, 'shots')
mkdirSync(SHOTS, { recursive: true })
const only = process.env.ONLY?.split(',')
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.json': 'application/json' }
const rootOf = (slug) => (existsSync(join(P, slug, 'dist')) ? join(P, slug, 'dist') : join(P, slug))
const http = createServer((req, res) => {
  const slug = (req.headers.host ?? '').split('.')[0]
  const root = rootOf(slug)
  let path = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname))
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html')
  if (!path.startsWith(root) || !existsSync(path)) return res.writeHead(404).end()
  res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' })
  res.end(readFileSync(path))
})
await new Promise((ok) => http.listen(9401, ok))

const PROBE = `(() => {
  const root = document.getElementById('root') || document.body;
  const vis = [...root.querySelectorAll('*')].filter((el) => !['SCRIPT','STYLE','TEMPLATE'].includes(el.tagName) && el.getBoundingClientRect().width > 0);
  const imgs = [...document.images];
  const acEls = [...document.querySelectorAll('[data-ac]')];
  const notInit = acEls.flatMap((el) => el.dataset.ac.split(/\\s+/).filter((n) => !el.dataset['acInit' + n.replace(/-./g, (m) => m[1].toUpperCase())]).map((n) => n));
  return { elements: vis.length, text: (root.innerText || '').trim().slice(0, 80), textLen: (root.innerText || '').trim().length,
    imgs: imgs.length, broken: imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute('src')).map((i) => i.getAttribute('src')),
    orthos: typeof window.Orthos, ac: acEls.length, notInit: [...new Set(notInit)], overflow: document.documentElement.scrollWidth > innerWidth + 1 ? document.documentElement.scrollWidth : 0 };
})()`
const CLICKS = `(async () => {
  window.alert = window.confirm = window.prompt = () => true;
  document.addEventListener('submit', (e) => e.preventDefault(), true);
  const snap = () => document.body.innerHTML.length + ':' + [...document.querySelectorAll('[aria-expanded],[aria-selected],[aria-pressed],[aria-checked],[open],[class],[style],[hidden],[data-state]')].map((e) => [e.getAttribute('aria-expanded'), e.getAttribute('aria-selected'), e.getAttribute('aria-pressed'), e.getAttribute('aria-checked'), e.hasAttribute('open'), e.className?.baseVal ?? e.className, e.getAttribute('style'), e.hidden, e.getAttribute('data-state')].join('|')).join(';');
  const root = document.getElementById('root') || document.body;
  const all = [...root.querySelectorAll('button, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], summary, input[type="checkbox"], input[type="radio"]')]
    .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !el.disabled; }).slice(0, 6);
  let changed = 0; const names = [];
  for (const el of all) {
    const before = snap(); el.click(); await new Promise((r) => setTimeout(r, 450));
    if (snap() !== before) { changed++; names.push((el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 24)); }
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await new Promise((r) => setTimeout(r, 200));
  }
  return { controls: all.length, changed, names };
})()`

const chrome = await launch({ port: 9301 })
const results = []
try {
  const slugs = readdirSync(P).filter((s) => statSync(join(P, s)).isDirectory() && (!only || only.includes(s)))
  for (const slug of slugs) {
    const isReact = existsSync(join(P, slug, 'package.json'))
    if (isReact && !existsSync(join(P, slug, 'dist', 'index.html'))) { results.push({ slug, mode: 'react', error: 'sem dist (build falhou?)' }); continue }
    const targets = isReact ? [['http', `http://${slug}.localhost:9401/`]] : [['http', `http://${slug}.localhost:9401/`], ['file', pathToFileURL(join(P, slug, 'index.html')).href]]
    for (const [mode, url] of targets) {
      const page = await chrome.newPage({ width: 1280, height: 800 })
      try {
        await page.call('Network.enable')
        await page.goto(url, { waitMs: 2000 })
        // Lazy images below the fold only load when scrolled to: walk the page (and inner scrollers) first.
        await page.eval(`(async () => { const s = [document.scrollingElement, ...[...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY))]; for (const el of s) { for (let y = 0; y < el.scrollHeight; y += 500) { el.scrollTop = y; await new Promise((r) => setTimeout(r, 60)); } el.scrollTop = 0; } await new Promise((r) => setTimeout(r, 800)); })()`)
        const failed = page.events.filter((m) => (m.method === 'Network.responseReceived' && m.params.response.status >= 400) || m.method === 'Network.loadingFailed').map((m) => m.params.response?.url ?? m.params.errorText)
        const probe = await page.eval(PROBE)
        if (mode === 'http') writeFileSync(join(SHOTS, `${slug}.png`), await page.screenshot())
        const loadErrors = page.errors().filter((e) => !/favicon/.test(e))
        page.clearEvents()
        const clicks = await page.eval(CLICKS)
        const clickErrors = page.errors().filter((e) => !/favicon/.test(e))
        await page.resize(375, 800, true)
        await page.goto(url, { waitMs: 1200 })
        const mobile = await page.eval(PROBE)
        results.push({ slug, mode: `${isReact ? 'react' : 'html'}-${mode}`, ...probe, failed: failed.filter((u) => !/favicon/.test(u)), loadErrors, clicks, clickErrors, overflow375: mobile.overflow, errors375: page.errors().filter((e) => !/favicon/.test(e)) })
      } catch (e) {
        results.push({ slug, mode, error: String(e.message ?? e).slice(0, 200) })
      } finally {
        await page.close()
      }
    }
  }
} finally {
  await chrome.close()
  http.close()
}
writeFileSync(join(F1, process.env.OUT ?? 'chrome-results.json'), JSON.stringify(results, null, 1))
for (const r of results) {
  const bad = r.error || r.failed?.length || r.loadErrors?.length || r.clickErrors?.length || r.broken?.length || r.overflow375 || r.errors375?.length || !r.elements || r.notInit?.length
  console.log(`${bad ? 'XX' : 'ok'} ${r.slug} ${r.mode} ${r.error ?? `el=${r.elements} txt=${r.textLen} img=${r.imgs} broken=${r.broken.length} failed=${r.failed.length} err=${r.loadErrors.length}/${r.clickErrors.length}/${r.errors375.length} ac=${r.ac} notInit=${r.notInit.join('+')} orthos=${r.orthos} clicks=${r.clicks.changed}/${r.clicks.controls} ovf=${r.overflow375}`}`)
}
