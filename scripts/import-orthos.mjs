/**
 * Importa o Kit HTML (biblioteca Orthos UI) para o THOTH.
 *
 *   node scripts/import-orthos.mjs <pasta do orthos-ui>
 *
 * Abre o site de documentação do Orthos UI num Chrome sem janela e lê, de cada
 * componente, exatamente o que o próprio site oferece: o HTML da demonstração,
 * o script da demo, o recorte de CSS e JS do componente, a API, as notas de
 * acessibilidade e o guia de uso. A pasta de origem só é lida, nunca alterada.
 *
 * Gera:
 *   public/kit/orthos.css, public/kit/orthos.js   biblioteca completa (cópia fiel)
 *   public/kit/assets/…, public/kit/brand/…        fotos e logos usados pelas demos
 *   src/catalog/kit/items.json                     lista leve (busca e listagem)
 *   src/catalog/kit/data/<id>.json                 detalhe de cada componente
 *
 * O vídeo da demo do player não vem do Orthos UI (lá ele tem ≈ 80 MB): o THOTH
 * usa "Floresta no outono", montagem em 4K com vídeos do Pexels, e a capa dela,
 * que ficam em public/kit/assets/video/. Veja o "Ajuste do THOTH" mais abaixo.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from './lib/chrome.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const src = resolve(process.argv[2] ?? '')
if (!process.argv[2] || !existsSync(join(src, 'src/orthos.css'))) {
  console.error('Uso: node scripts/import-orthos.mjs <pasta do orthos-ui>')
  process.exit(1)
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.vtt': 'text/vtt', '.json': 'application/json', '.md': 'text/markdown' }

/** Serves the orthos-ui folder read-only on a random local port. */
function serve(dir) {
  const server = http.createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    const file = join(dir, path === '/' ? 'index.html' : path)
    if (!file.startsWith(dir) || !existsSync(file)) {
      res.writeHead(404).end()
      return
    }
    // The 80 MB video is never needed for extraction.
    if (file.endsWith('.mp4')) {
      res.writeHead(204).end()
      return
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
    res.end(readFileSync(file))
  })
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)))
}

/** Splits the per-component Markdown into its sections, ignoring headings inside code fences. */
function sections(md) {
  const out = {}
  let cur = '_intro'
  let fence = false
  for (const line of md.split('\n')) {
    if (line.startsWith('```')) fence = !fence
    const h = !fence && /^#{2,3} (.+)$/.exec(line)
    if (h) {
      cur = h[1].trim()
      out[cur] = []
    } else (out[cur] ??= []).push(line)
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.join('\n')]))
}

/** Every fenced block of a section, in order. */
function fences(text = '') {
  return [...text.matchAll(/```[\w-]*\n([\s\S]*?)\n```/g)].map((m) => m[1])
}

const server = await serve(src)
const url = `http://127.0.0.1:${server.address().port}/index.html`
console.log('Lendo', url)
const chrome = await launch()
let items
try {
  const page = await chrome.newPage()
  await page.goto(url, { waitMs: 1500 })
  await page.eval(`new Promise((ok, fail) => { const t = Date.now(); (function wait() { if (window.DEMOS && window.orthosMarkdown && window.orthosCode) ok(); else if (Date.now() - t > 20000) fail(new Error('site não carregou')); else setTimeout(wait, 100) })() })`)
  const raw = await page.eval(
    `(async () => {
      const out = [];
      for (const d of window.DEMOS) {
        let md = '';
        try { md = await window.orthosMarkdown(d); } catch (e) { md = ''; }
        out.push({ id: d.id, grupo: d.grupo, nome: d.nome, aka: d.aka || null, desc: d.desc, ref: d.ref && d.ref.nome ? d.ref : null,
          wide: !!d.wide, novo: d.novo || null, api: d.api || [], a11y: d.a11y || [], guia: (window.GUIA || {})[d.id] || null,
          html: d.html, code: window.orthosCode(d), md });
      }
      return JSON.stringify(out);
    })()`,
    { timeout: 180000 },
  )
  items = JSON.parse(raw)
  const errors = page.errors()
  if (errors.length) console.warn('Avisos do console do site:', errors.slice(0, 5))
} finally {
  await chrome.close()
  server.close()
}

const failed = items.filter((d) => !d.md).map((d) => d.id)
if (failed.length) throw new Error('Sem Markdown para: ' + failed.join(', '))

/* ------------------------------------------- ajuste do THOTH: o vídeo */

/*
 * A demo do player (`video`) do Orthos UI usa praia-tropical.mp4: 81 MB, sem capa
 * e com link genérico para o YouTube. No THOTH ela usa "Floresta no outono", uma
 * montagem de 31 s em 4K (3840 × 2160, 24 qps, sem som) com cinco vídeos do
 * Pexels, e a capa dela. Esses arquivos são do THOTH e ficam em
 * public/kit/assets/video/ (origem de cada cena, licença e como refazer no
 * CREDITOS.md de lá); este import não os cria nem os apaga. Aqui só trocamos o
 * vídeo na demo, no código e no texto do componente. A montagem não está no
 * YouTube, então a demo fica sem data-youtube (o botão "Assistir no YouTube" só
 * aparece com ele). Se a demo mudar no Orthos UI, o import para com um erro:
 * revise as trocas abaixo.
 */
const THOTH_VIDEO_FILES = ['assets/video/floresta-outono.mp4', 'assets/video/floresta-outono-capa.webp']
const THOTH_VIDEO_SWAPS = [
  ['data-title="Praia tropical"', 'data-title="Floresta no outono"'],
  [' data-youtube="https://www.youtube.com/"', ''],
  // A classe e a proporção já no HTML reservam o quadro 16:9 antes do orthos.css e do orthos.js chegarem
  // (sem elas, a demonstração "pula" ao carregar numa rede lenta).
  ['<div data-ac="video" ', '<div class="ac-video" data-ac="video" '],
  ['data-glass="liquid" style="width:100%"', 'data-glass="liquid" style="width:100%;aspect-ratio:16/9"'],
  // "Os arquivos (…) são exemplos do site" e "Recursos", no Markdown.
  ['`assets/video/praia-tropical.mp4`', THOTH_VIDEO_FILES.map((f) => `\`${f}\``).join(', ')],
]
function thothVideo(text, where) {
  const out = THOTH_VIDEO_SWAPS.reduce(
    (t, [from, to]) => t.replaceAll(from, to),
    text.replace(
      /^([ \t]*)<video src="assets\/video\/praia-tropical\.mp4#t=0\.1" preload="metadata" playsinline><\/video>/gm,
      (_, pad) => `${pad}<video src="assets/video/floresta-outono.mp4" poster="assets/video/floresta-outono-capa.webp" preload="metadata" playsinline></video>`,
    ),
  )
  if (/praia-tropical|Praia tropical/.test(out)) throw new Error(`Ajuste do THOTH: a demo do vídeo mudou no Orthos UI (${where}). Revise scripts/import-orthos.mjs.`)
  return out
}
const video = items.find((d) => d.id === 'video')
if (video) {
  video.html = thothVideo(video.html, 'demo')
  video.code.html = thothVideo(video.code.html, 'código')
  video.md = thothVideo(video.md, 'Markdown')
}

/* ------------------------------------------------------------- arquivos */

const pub = join(root, 'public/kit')
const dataDir = join(root, 'src/catalog/kit/data')
rmSync(dataDir, { recursive: true, force: true })
mkdirSync(dataDir, { recursive: true })
mkdirSync(pub, { recursive: true })
copyFileSync(join(src, 'src/orthos.css'), join(pub, 'orthos.css'))
copyFileSync(join(src, 'src/orthos.js'), join(pub, 'orthos.js'))

/*
 * Ajuste do THOTH: no celular, um diálogo que abre com um campo de texto em
 * foco chama o teclado por cima dele antes de a pessoa ver o que abriu. Em
 * telas só de toque, os campos de texto ficam inertes durante o showModal()
 * (que por isso nunca os foca, nem por um instante) e o foco vai para o
 * próprio diálogo; o teclado só abre quando a pessoa toca no campo. Com mouse
 * e teclado, nada muda.
 */
const OPEN_FN = '\n  function open(dlg) {'
const QUIET_FOCUS_FROM = `if (dlg.open) return; dlg.showModal(); toastHome();`
const QUIET_FOCUS_TO = `if (dlg.open) return; const done = quietFocus(dlg); dlg.showModal(); done(); toastHome();`
const QUIET_FOCUS_FN = `
  // (THOTH) no toque, o foco inicial nunca vai para um campo de texto: o teclado abriria por cima do diálogo
  function quietFocus(dlg) {
    if (dlg._quiet) { dlg.removeAttribute('tabindex'); dlg._quiet = false; }
    const first = dlg.querySelector('[autofocus]') || dlg.querySelector('button:not(:disabled), [href], input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])');
    const typing = el => el && !el.readOnly && (el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(button|checkbox|radio|range|color|file|submit|reset|image|hidden)$/.test(el.type)));
    if (!touchOnly() || !typing(first)) return () => {};
    const fields = Array.from(dlg.querySelectorAll('input, textarea, [contenteditable="true"]')).filter(el => typing(el) && !el.inert);
    fields.forEach(el => { el.inert = true; });
    dlg.tabIndex = -1; dlg._quiet = true;
    return () => { fields.forEach(el => { el.inert = false; }); dlg.focus({ preventScroll: true }); };
  }
  function open(dlg) {`
{
  const file = join(pub, 'orthos.js')
  const js = readFileSync(file, 'utf8')
  if (!js.includes(QUIET_FOCUS_FROM) || !js.includes(OPEN_FN)) throw new Error('orthos.js mudou: revise o ajuste de foco dos diálogos (quietFocus).')
  writeFileSync(file, js.replace(OPEN_FN, QUIET_FOCUS_FN).replace(QUIET_FOCUS_FROM, QUIET_FOCUS_TO))
}

// Fotos, logos e créditos que as demos usam (o vídeo fica de fora: veja o cabeçalho).
const assets = new Set()
for (const d of items) {
  for (const m of `${d.html}\n${d.md}`.matchAll(/(?:assets|brand)\/[\w./-]+\.(?:jpe?g|png|webp|svg|gif)/g)) assets.add(m[0])
}
/*
 * Ajuste do THOTH: miniaturas das fotos em 2×. No Orthos UI, `nome-p.jpg` tem
 * 480 × 320 e fica borrada em telas de alta densidade (galeria, carrossel 3D).
 * O THOTH guarda versões de 960 × 640, reduzidas de `nome.jpg` (Lanczos, JPEG
 * qualidade ≈ 80): quando a miniatura já existe aqui, ela não é substituída.
 */
const THOTH_KEEPS = (a) => /^assets\/fotos\/[\w-]+-p\.jpg$/.test(a) && existsSync(join(pub, a))
const THOTH_PHOTO_NOTE = `

## Miniaturas no THOTH

No THOTH, as miniaturas \`nome-p.jpg\` têm 960 × 640 (o dobro das originais), reduzidas de \`nome.jpg\` com o filtro Lanczos e qualidade de JPEG perto de 80, para ficarem nítidas em telas de alta densidade. O enquadramento é o mesmo.
`
for (const a of assets) {
  const from = join(src, a)
  if (!existsSync(from) || THOTH_KEEPS(a)) continue
  mkdirSync(dirname(join(pub, a)), { recursive: true })
  copyFileSync(from, join(pub, a))
}
// Os créditos do vídeo são do THOTH (veja o ajuste do vídeo): só os das fotos vêm do Orthos UI.
for (const credits of ['assets/fotos/CREDITOS.md']) {
  if (existsSync(join(src, credits))) {
    mkdirSync(dirname(join(pub, credits)), { recursive: true })
    writeFileSync(join(pub, credits), readFileSync(join(src, credits), 'utf8').trimEnd() + THOTH_PHOTO_NOTE)
  }
}

const GROUP_ORDER = ['Fundamentos', 'Formulários', 'Navegação', 'Feedback', 'Dados', 'Movimento', 'Modelos']
const list = []
for (const [i, d] of items.entries()) {
  const s = sections(d.md)
  const [html] = fences(s['Estrutura (HTML)'])
  // Os blocos (HTML, CSS, JS, script da demo, moldura) saem do próprio Markdown na hora de exibir:
  // guardar só o Markdown evita duplicar o conteúdo.
  const detail = { id: d.id, markdown: d.md, code: { html: d.code.html, script: d.code.script }, api: d.api, a11y: d.a11y, guide: d.guia, ref: d.ref }
  if (!html) throw new Error(`Sem HTML em ${d.id}`)
  writeFileSync(join(dataDir, `${d.id}.json`), JSON.stringify(detail))
  list.push({
    id: d.id,
    group: d.grupo,
    name: d.nome,
    aka: d.aka,
    description: d.desc,
    wide: d.wide,
    addedAt: d.novo,
    order: i,
    hasScript: Boolean(d.code.script),
    usesPhotos: /assets\/(fotos|video)\//.test(d.html),
    keywords: [...new Set(d.api.map((r) => String(r[0])).filter((k) => k.length < 40))].slice(0, 24),
  })
}
list.sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group) || a.order - b.order)
writeFileSync(join(root, 'src/catalog/kit/items.json'), JSON.stringify(list, null, 1))

const sizes = readdirSync(dataDir).map((f) => readFileSync(join(dataDir, f)).length)
console.log(`${list.length} componentes · grupos: ${[...new Set(list.map((d) => d.group))].join(', ')}`)
console.log(`${assets.size} arquivos de mídia · detalhe médio ${Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length / 1024)} KB · maior ${Math.round(Math.max(...sizes) / 1024)} KB`)
