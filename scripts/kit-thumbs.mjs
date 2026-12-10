/**
 * Gera as miniaturas do Kit HTML (public/kit/thumbs/<id>-<tema>.webp).
 *
 *   node scripts/kit-thumbs.mjs [id…]
 *
 * Cada demo é montada como na prévia do THOTH (biblioteca inteira, moldura do
 * site, HTML e script da demo) e fotografada num Chrome sem janela, nos temas
 * escuro e claro. Sem ids, gera todas.
 *
 * Enquadramento: o cartão da lista (KitCard, em src/features/kit/KitParts.tsx)
 * mostra a miniatura com object-fit: cover numa faixa de 192 px de altura, na
 * largura do cartão (≈ 340 px; até ≈ 480 px no tablet). Por isso a foto não é
 * da página inteira da demo: é só a área pintada do componente (menus e
 * janelas abertos incluídos), com uma margem, na proporção 16:9 do cartão e
 * com pelo menos 380 px de largura, para um botão sozinho não virar gigante.
 * O pontilhado de fundo é redesenhado para esse zoom e fica com ≈ 16 px no
 * cartão, igual às outras prévias do THOTH.
 *
 * A imagem sai com 960 px de largura (o dobro do maior cartão, nítida em telas
 * retina): a página é desenhada com deviceScaleFactor 2 e fotografada direto
 * nesse tamanho (o Chrome redesenha a página na escala final, sem ampliar uma
 * imagem pequena), em WebP com qualidade 90: abaixo disso aparecem blocos nos
 * fundos lisos.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from './lib/chrome.mjs'
import { colors } from '../brand/tokens/source.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pub = join(root, 'public')
const items = JSON.parse(readFileSync(join(root, 'src/catalog/kit/items.json'), 'utf8'))
const only = process.argv.slice(2)
const out = join(pub, 'kit/thumbs')
mkdirSync(out, { recursive: true })
/** Area of the demo page each thumbnail shows, so the live poster on animated cards frames the demo the same way. */
const framesFile = join(root, 'src/catalog/kit/thumb-frames.json')
const frames = existsSync(framesFile) ? JSON.parse(readFileSync(framesFile, 'utf8')) : {}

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

/** Typical card width (px): the dot grid is drawn so that, once the picture is shrunk to the card, it matches bg-construction. */
const CARD_W = 340
/** Card preview proportions (≈ 340 × 192), the smallest framed width and the margin around the component (CSS px of the page). */
const ASPECT = 16 / 9
const MIN_W = 380
const PAD = 28

/**
 * Runs in the page: the area to photograph. Union of everything painted on
 * the page except the canvas itself (open menus and dialogs included), plus
 * a margin, widened to the card's proportions and kept inside the page.
 */
function frame(pageW, pageH, aspect, minW, pad) {
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity
  const add = (rect) => {
    if (rect.width < 2 || rect.height < 2) return
    l = Math.min(l, rect.left); t = Math.min(t, rect.top); r = Math.max(r, rect.right); b = Math.max(b, rect.bottom)
  }
  const visual = /^(IMG|SVG|VIDEO|CANVAS|INPUT|TEXTAREA|SELECT|BUTTON|HR|IFRAME|PROGRESS|METER)$/i
  const range = document.createRange()
  for (const el of document.body.querySelectorAll('*')) {
    if (el.matches('.canvas, .canvas__inner, script, style, link, symbol, defs') || el.closest('symbol, defs')) continue
    if (el.ownerSVGElement) continue
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue
    const rect = el.getBoundingClientRect()
    // Page-wide layers (backdrops, wrappers) say nothing about where the component is.
    if (rect.width >= pageW - 1 && rect.height >= pageH - 1) continue
    const painted =
      visual.test(el.tagName) ||
      cs.backgroundImage !== 'none' ||
      !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(cs.backgroundColor) ||
      ['Top', 'Right', 'Bottom', 'Left'].some((side) => parseFloat(cs[`border${side}Width`]) > 0) ||
      cs.boxShadow !== 'none'
    if (painted) add(rect)
    // ::before / ::after are not in querySelectorAll (the stepper's numbered circles are ::before): count the host box when they paint.
    else if (['::before', '::after'].some((pe) => {
      const ps = getComputedStyle(el, pe)
      return ps.content !== 'none' && ps.content !== 'normal' && ps.display !== 'none' &&
        (!/^(transparent|rgba\(0, 0, 0, 0\))$/.test(ps.backgroundColor) || parseFloat(ps.borderTopWidth) > 0 || ps.content.replace(/["']/g, '').trim() !== '')
    })) add(rect)
    // Screen-reader-only text (a 1 px box that clips it): its range still spans the whole line, and
    // pulled the frame off the visible text (Texto animado por palavra and Troca de palavras came out off-center).
    if (rect.width <= 2 || rect.height <= 2 || el.closest('.ac-sr, .sr-only')) continue
    for (const node of el.childNodes) {
      if (node.nodeType !== 3 || !node.textContent.trim()) continue
      range.selectNodeContents(node)
      add(range.getBoundingClientRect())
    }
  }
  if (!Number.isFinite(l)) return { x: 0, y: 0, width: pageW, height: Math.min(pageH, pageW / aspect) }
  let w = Math.max(r - l + 2 * pad, minW)
  let h = Math.max(b - t + 2 * pad, w / aspect)
  w = Math.max(w, h * aspect)
  if (w > pageW) { w = pageW; h = Math.max(h, w / aspect) }
  if (h > pageH) h = pageH
  w = Math.min(pageW, h * aspect)
  h = w / aspect
  const cx = (l + r) / 2, cy = (t + b) / 2
  const x = Math.min(Math.max(0, cx - w / 2), pageW - w)
  const y = Math.min(Math.max(0, cy - h / 2), pageH - h)
  return { x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h) }
}

// Same as thothCanvasCss in src/features/kit/KitFrame.tsx: THOTH's dotted background instead of the kit site's grey canvas.
function thothCanvasCss(dot) {
  const vars = (t) => `--thoth-bg: ${colors[t].background}; --thoth-fg: ${colors[t].fg};`
  const r = dot / 16
  return `html[data-theme="dark"] { ${vars('dark')} }
html[data-theme="light"] { ${vars('light')} }
html, body { background: var(--thoth-bg); }
.canvas { background-color: var(--thoth-bg); background-image: radial-gradient(circle at ${r}px ${r}px, color-mix(in oklab, var(--thoth-fg) 11%, transparent) ${r}px, transparent 0); background-size: ${dot}px ${dot}px; background-position: -${r}px -${r}px; }`
}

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
${thothCanvasCss(16)}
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

/** Demos cuja área aberta passa de 400 px: página de captura mais alta para não cortar. */
const TALL = new Set(['daterange', 'form', 'stepper', 'password', 'context-menu', 'command', 'menubar', 'tpl-checkout', 'tpl-pricing', 'datepicker', 'menu', 'popover', 'combobox', 'dialog', 'sheet', 'contextmenu'])
/**
 * Página sob medida para demos que, no tamanho padrão, saíam miúdas ou cortadas na miniatura: o painel
 * lateral numa página de 1400 px virava uma faixa estreita; o carrossel e a imagem em pontos passavam da
 * altura da página e perdiam a parte de baixo. Vale antes de TALL.
 */
const PAGE = { sheet: [960, 540], carousel: [960, 860], halftone: [1120, 640] }
/** Demos que mostram o mês atual: com a data fixa, a miniatura não muda a cada mês. */
const FIXED_DATE = new Set(['datepicker', 'daterange'])
const FIXED_DATE_JS = `(() => { const R = Date, T = new R(2026, 5, 15, 12).getTime(); const F = function (...a) { return a.length ? new R(...a) : new R(T) }; F.prototype = R.prototype; F.now = () => T; F.parse = R.parse; F.UTC = R.UTC; globalThis.Date = F })()`

const chrome = await launch()
let done = 0
try {
  for (const item of items) {
    if (only.length && !only.includes(item.id)) continue
    const raw = JSON.parse(readFileSync(join(root, `src/catalog/kit/data/${item.id}.json`), 'utf8'))
    const [w, h] = PAGE[item.id] ?? (TALL.has(item.id) ? [1400, 900] : item.wide ? [960, 600] : [640, 400])
    for (const theme of ['dark', 'light']) {
      const page = await chrome.newPage({ width: w, height: h })
      // Retina rendering: text, SVG and canvases are drawn with twice the pixels.
      await page.call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: false })
      // Final frames, no intro animations: the thumbnail shows the component at rest.
      await page.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
      if (FIXED_DATE.has(item.id)) await page.call('Page.addScriptToEvaluateOnNewDocument', { source: FIXED_DATE_JS })
      const path = `/kit/__thumb/${item.id}-${theme}.html`
      pages.set(path, documentFor(item, raw, theme, h))
      await page.goto(origin + path, { waitMs: 2200 })
      // Overlays are shown open: a closed menu or dialog is just a button in the picture.
      const open = OPEN[item.id]
      if (open) {
        await page.eval(`(() => { const el = document.querySelector(${JSON.stringify(open)}); el && el.click(); })()`).catch(() => {})
        await new Promise((r) => setTimeout(r, 700))
      }
      // Frame the component, not the whole page: the painted area plus a margin,
      // in the card's proportions, never narrower than MIN_W (a lone button
      // would otherwise be blown up). The dots are redrawn for that zoom, so
      // they still come out at ≈ 16 px in the card.
      const clip = await page.eval(`(${frame.toString()})(${w}, ${h}, ${ASPECT}, ${MIN_W}, ${PAD})`)
      const dot = (16 * clip.width) / CARD_W
      await page.eval(`(() => { const s = document.createElement('style'); s.textContent = ${JSON.stringify(`.canvas { background-size: ${dot}px ${dot}px; background-image: radial-gradient(circle at ${dot / 16}px ${dot / 16}px, color-mix(in oklab, var(--thoth-fg) 11%, transparent) ${dot / 16}px, transparent 0); background-position: ${-clip.x - dot / 16}px ${-clip.y - dot / 16}px; }`)}; document.head.appendChild(s) })()`)
      await new Promise((r) => setTimeout(r, 120))
      // The output is clip × deviceScaleFactor × scale: OUT_W wide for every clip.
      const { data } = await page.call('Page.captureScreenshot', { format: 'webp', quality: QUALITY, clip: { ...clip, scale: OUT_W / (clip.width * 2) } })
      writeFileSync(join(out, `${item.id}-${theme}.webp`), Buffer.from(data, 'base64'))
      // The page size goes with the frame: the live poster has to lay the demo out at the same width.
      if (theme === 'dark') frames[item.id] = { ...clip, pageW: w, pageH: h }
      await page.close()
    }
    done++
    process.stdout.write(`\r${done} miniaturas`)
  }
} finally {
  await chrome.close()
  server.close()
  const sorted = Object.fromEntries(Object.keys(frames).sort().map((k) => [k, frames[k]]))
  writeFileSync(framesFile, `${JSON.stringify(sorted, null, 2)}\n`)
}
console.log(`\nPronto: ${done} componentes em ${out}`)
