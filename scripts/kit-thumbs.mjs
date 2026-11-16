/**
 * Gera as miniaturas do Kit HTML (public/kit/thumbs/<id>-<tema>.webp).
 *
 *   node scripts/kit-thumbs.mjs [id…]
 *
 * Cada demo é montada como na prévia do THOTH (biblioteca inteira, moldura do
 * site, HTML e script da demo) e fotografada num Chrome sem janela, nos temas
 * escuro e claro. Sem ids, gera todas.
 *
 * Tamanho: o cartão da lista (KitCard, em src/features/kit/KitParts.tsx) mostra
 * a miniatura com object-fit: cover numa faixa de 176 px de altura, na largura
 * do cartão. Com duas ou três colunas, o maior cartão é o de tablet, sem o menu
 * lateral: a foto aparece com até ≈ 480 × 300 px. No celular, com uma coluna, o
 * cartão tem de 330 a 400 px de largura. A miniatura sai com o dobro disso,
 * 960 × 600, para ficar nítida em telas retina. A página é desenhada com
 * deviceScaleFactor 2 e fotografada direto nesse tamanho (o Chrome redesenha a
 * página na escala final, sem ampliar uma imagem pequena), em WebP com
 * qualidade 90: abaixo disso aparecem blocos nos fundos lisos.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from './lib/chrome.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pub = join(root, 'public')
const items = JSON.parse(readFileSync(join(root, 'src/catalog/kit/items.json'), 'utf8'))
const only = process.argv.slice(2)
const out = join(pub, 'kit/thumbs')
mkdirSync(out, { recursive: true })

const TYPES = { '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.vtt': 'text/vtt', '.html': 'text/html' }
/** Final width of every thumbnail (2× the largest card; the 16:10 pages give 600 px of height) and the WebP quality. */
const OUT_W = 960
const QUALITY = 90
/** Pages under /kit/__thumb/ are built on the fly: a real navigation runs the scripts like the app's iframe does. */
const pages = new Map()
const server = http.createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (pages.has(path)) return res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(pages.get(path))
  const file = join(pub, path)
  if (!file.startsWith(pub) || !existsSync(file)) return res.writeHead(404).end()
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file))
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const origin = `http://127.0.0.1:${server.address().port}`

// Same parsing as src/catalog/kit/index.ts.
function sections(md) {
  const outS = {}
  let cur = '_intro'
  let fence = false
  for (const line of md.split('\n')) {
    if (line.startsWith('```')) fence = !fence
    const h = !fence && /^#{2,3} (.+)$/.exec(line)
    if (h) {
      cur = h[1].trim()
      outS[cur] = []
    } else (outS[cur] ??= []).push(line)
  }
  return Object.fromEntries(Object.entries(outS).map(([k, v]) => [k, v.join('\n')]))
}
const fences = (t = '') => [...t.matchAll(/```[\w-]*\n([\s\S]*?)\n```/g)].map((m) => m[1])

// Same document as buildKitDocument in src/features/kit/KitFrame.tsx.
function documentFor(item, raw, theme, minHeight) {
  const s = sections(raw.markdown)
  const [html = '', symbols = ''] = fences(s['Estrutura (HTML)'])
  const demo = (fences(s['Script da demonstração'])[0] ?? '').replace(/<\/script/gi, '<\\/script')
  const frame = fences(s['Moldura da demonstração'])[0] ?? ''
  return `<!doctype html><html lang="pt-BR" data-theme="${theme}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><base href="/kit/">
<link rel="stylesheet" href="orthos.css"><style>${frame}
html, body { height: auto; } .canvas { border: 0; border-radius: 0; min-height: ${minHeight}px; }
* { caret-color: transparent !important; }</style></head><body class="ac">${symbols}
<div class="canvas"${item.wide ? ' data-wide' : ''}><div class="canvas__inner" id="demo">${html}</div></div>
<script src="orthos.js"></script>${demo ? `<script>${demo}</script>` : ''}</body></html>`
}

/** Element to click before the picture, for demos whose content opens on click. */
const OPEN = {
  menu: '[data-ac="menu"]',
  popover: '[data-ac="popover"]',
  sheet: '[data-ac-open]',
  dialog: '[data-ac-open]',
  command: '#cmd-demo',
  combobox: '.ac-combo input, .ac-combo button',
  datepicker: '[data-ac="datepicker"]',
  daterange: '[data-ac="daterange"]',
  contextmenu: '.ac-menubar__trigger',
}

const chrome = await launch()
let done = 0
try {
  for (const item of items) {
    if (only.length && !only.includes(item.id)) continue
    const raw = JSON.parse(readFileSync(join(root, `src/catalog/kit/data/${item.id}.json`), 'utf8'))
    const [w, h] = item.wide ? [1280, 800] : [800, 500]
    for (const theme of ['dark', 'light']) {
      const page = await chrome.newPage({ width: w, height: h })
      // Retina rendering: text, SVG and canvases are drawn with twice the pixels.
      await page.call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: false })
      // Final frames, no intro animations: the thumbnail shows the component at rest.
      await page.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
      const path = `/kit/__thumb/${item.id}-${theme}.html`
      pages.set(path, documentFor(item, raw, theme, h))
      await page.goto(origin + path, { waitMs: 2200 })
      // Overlays are shown open: a closed menu or dialog is just a button in the picture.
      const open = OPEN[item.id]
      if (open) {
        await page.eval(`(() => { const el = document.querySelector(${JSON.stringify(open)}); el && el.click(); })()`).catch(() => {})
        await new Promise((r) => setTimeout(r, 700))
      }
      // The output is clip × deviceScaleFactor × scale: OUT_W × OUT_H for both page sizes.
      const { data } = await page.call('Page.captureScreenshot', { format: 'webp', quality: QUALITY, clip: { x: 0, y: 0, width: w, height: h, scale: OUT_W / (w * 2) } })
      writeFileSync(join(out, `${item.id}-${theme}.webp`), Buffer.from(data, 'base64'))
      await page.close()
    }
    done++
    process.stdout.write(`\r${done} miniaturas`)
  }
} finally {
  await chrome.close()
  server.close()
}
console.log(`\nPronto: ${done} componentes em ${out}`)
