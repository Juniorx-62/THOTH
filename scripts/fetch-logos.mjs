/**
 * Baixa UMA vez a logo (ou o ícone grande) de cada site das referências iniciais
 * e guarda em public/inspiration/logos/<id>.<ext>. O app nunca consulta esses
 * sites em tempo de execução: só lê os arquivos daqui.
 *
 *   node scripts/fetch-logos.mjs            só o que ainda não foi baixado
 *   node scripts/fetch-logos.mjs --all      refaz tudo
 *   node scripts/fetch-logos.mjs --only=seed-linear,seed-stripe
 *
 * Escolha da fonte, em ordem: ícone SVG, apple-touch-icon, maior PNG declarado,
 * /favicon.ico. Imagens menores que 48 px (exceto SVG) não servem: ampliadas
 * ficam borradas, e o cartão usa um monograma. Raster vira WebP até 256 px
 * (Chrome local); SVG é guardado como veio, se for pequeno e sem script.
 * Também grava o manifesto src/features/inspiration/logos.json (extensão e se a
 * placa deve ser clara ou escura) e public/inspiration/CREDITOS.md.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from './lib/chrome.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = resolve(ROOT, 'public/inspiration/logos')
const MANIFEST = resolve(ROOT, 'src/features/inspiration/logos.json')
const CREDITS = resolve(ROOT, 'public/inspiration/CREDITOS.md')
const UA = 'Mozilla/5.0 (compatible; THOTH-logo-fetch/1.0; one-time download for a local reference board)'
const args = process.argv.slice(2)
const all = args.includes('--all')
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',')

mkdirSync(OUT, { recursive: true })
const seedSrc = readFileSync(resolve(ROOT, 'src/data/seed/references.ts'), 'utf8')
const refs = [...seedSrc.matchAll(/id: '(seed-[^']+)',\s*title: '((?:[^'\\]|\\.)*)',\s*url: '([^']+)'/g)].map((m) => ({ id: m[1], title: m[2], url: m[3] }))
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {}

async function get(url, timeout = 12000) {
  const res = await fetch(url, { headers: { 'user-agent': UA, accept: '*/*' }, redirect: 'follow', signal: AbortSignal.timeout(timeout) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return { res, buf: Buffer.from(await res.arrayBuffer()) }
}

function attr(tag, name) {
  return tag.match(new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))?.slice(2).find(Boolean)
}

/** Candidate icon URLs for a page, best first. */
async function candidates(pageUrl) {
  const out = []
  let base = new URL(pageUrl)
  try {
    const { res, buf } = await get(pageUrl)
    base = new URL(res.url)
    const html = buf.toString('utf8').slice(0, 400_000)
    for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
      const rel = (attr(tag, 'rel') ?? '').toLowerCase()
      const href = attr(tag, 'href')
      if (!href || !/\b(icon|apple-touch-icon|apple-touch-icon-precomposed)\b/.test(rel) || /mask-icon/.test(rel)) continue
      if (/^\s*data:/i.test(href)) continue // inline icons are usually placeholders (emoji)
      let abs
      try {
        abs = new URL(href.replace(/&amp;/g, '&'), base).href
      } catch {
        continue
      }
      const type = (attr(tag, 'type') ?? '').toLowerCase()
      const sizes = (attr(tag, 'sizes') ?? '').split(/\s+/).map((s) => parseInt(s, 10) || 0)
      const size = sizes.includes(0) && sizes.length === 1 ? 0 : Math.max(...sizes, 0)
      const isSvg = type.includes('svg') || /\.svg(\?|$)/i.test(abs)
      const touch = rel.includes('apple')
      const score = (isSvg ? 1000 : 0) + (touch ? 500 : 0) + Math.min(size, 512)
      out.push({ url: abs, score })
    }
  } catch {
    /* page blocked: try the conventional paths below */
  }
  out.sort((a, b) => b.score - a.score)
  for (const p of ['/apple-touch-icon.png', '/favicon.svg', '/favicon.ico']) out.push({ url: new URL(p, base).href, score: 0 })
  return [...new Set(out.map((c) => c.url))]
}

const { newPage, close } = await launch()
const page = await newPage({ width: 400, height: 400 })
await page.goto('about:blank', { waitMs: 50 })

/** Decodes in Chrome: natural size, luminance of the opaque pixels, 256 px WebP. */
async function analyse(buf, mime) {
  const dataUrl = `data:${mime};base64,${buf.toString('base64')}`
  return page.eval(`(async () => {
    const img = new Image(); img.src = ${JSON.stringify(dataUrl)}
    await img.decode()
    const isSvg = ${JSON.stringify(mime === 'image/svg+xml')}
    let w = img.naturalWidth, h = img.naturalHeight
    if (isSvg || !w) { w = w || 256; h = h || 256 }
    const k = isSvg ? 256 / Math.max(w, h) : Math.min(1, 256 / Math.max(w, h))
    const cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k))
    const c = document.createElement('canvas'); c.width = cw; c.height = ch
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, cw, ch)
    const d = x.getImageData(0, 0, cw, ch).data
    let sum = 0, n = 0, opaque = 0
    for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; if (a > 40) { opaque++; if (a > 200) { sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; n++ } } }
    const full = opaque / (cw * ch)
    const webp = c.toDataURL('image/webp', 0.9).split(',')[1]
    return { w: img.naturalWidth, h: img.naturalHeight, lum: n ? sum / n / 255 : 0.5, coverage: full, webp }
  })()`)
}

const results = []
for (const r of refs) {
  if (only && !only.includes(r.id)) continue
  if (!all && !only && manifest[r.id]) {
    results.push({ ...r, ...manifest[r.id] })
    continue
  }
  let done = null
  const tried = []
  for (const cand of (await candidates(r.url)).slice(0, 6)) {
    try {
      const { res, buf } = await get(cand)
      if (buf.length < 100 || buf.length > 2_000_000) throw new Error('tamanho')
      let mime = (res.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
      const head = buf.subarray(0, 300).toString('utf8')
      if (/<svg/i.test(head) || /\.svg(\?|$)/i.test(cand)) mime = 'image/svg+xml'
      else if (buf[0] === 0x89 && buf[1] === 0x50) mime = 'image/png'
      else if (buf[0] === 0xff && buf[1] === 0xd8) mime = 'image/jpeg'
      else if (buf.subarray(0, 4).toString('hex') === '00000100') mime = 'image/x-icon'
      else if (buf.subarray(8, 12).toString() === 'WEBP') mime = 'image/webp'
      if (!mime.startsWith('image/')) throw new Error(`não é imagem (${mime})`)
      const isSvg = mime === 'image/svg+xml'
      if (isSvg) {
        const text = buf.toString('utf8')
        if (text.length > 60_000 || /<script|<foreignObject|<image|href\s*=\s*["']https?:|@import|prefers-color-scheme/i.test(text)) throw new Error('SVG não aproveitável')
      }
      const a = await analyse(buf, mime)
      if (!isSvg && Math.max(a.w, a.h) < 48) throw new Error(`pequena (${a.w}x${a.h})`)
      if (a.coverage < 0.02) throw new Error('vazia')
      const ext = isSvg ? 'svg' : 'webp'
      writeFileSync(resolve(OUT, `${r.id}.${ext}`), isSvg ? buf : Buffer.from(a.webp, 'base64'))
      // plate: logo is light on transparent → dark plate; mostly full-bleed raster (app icon) → none needed but light is fine
      const plate = a.coverage < 0.97 && a.lum > 0.72 ? 'dark' : 'light'
      done = { ext, plate, source: cand }
      break
    } catch (e) {
      tried.push(`${cand.replace(/^https?:\/\//, '').slice(0, 60)}: ${e.message}`)
    }
  }
  if (done) {
    manifest[r.id] = done
    results.push({ ...r, ...done })
    console.log(`ok   ${r.id}  ${done.ext}  ${done.plate}  ${done.source}`)
  } else {
    delete manifest[r.id]
    results.push({ ...r, ext: null })
    console.log(`SEM  ${r.id}  (${tried.slice(0, 2).join(' | ')})`)
  }
}
await close()

const ordered = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)))
writeFileSync(MANIFEST, JSON.stringify(ordered, null, 2) + '\n')

const have = refs.filter((r) => ordered[r.id])
const lines = [
  '# Créditos das logos',
  '',
  'Estas imagens são as marcas e os ícones oficiais dos sites listados na aba Inspirações. Pertencem aos seus respectivos donos; o THOTH não é afiliado a eles nem os endossa.',
  'Elas estão aqui **apenas para identificar o site referenciado** (uso nominativo). Foram baixadas uma vez por `scripts/fetch-logos.mjs`, a partir do próprio site, e convertidas para WebP de até 256 px (ou mantidas em SVG). O app nunca consulta esses sites para exibi-las.',
  'Se você é dono de uma marca e quer que ela saia, apague o arquivo em `public/inspiration/logos/` e a entrada em `src/features/inspiration/logos.json`: o cartão passa a mostrar um monograma.',
  '',
  `${have.length} de ${refs.length} referências têm logo; as outras ${refs.length - have.length} usam monograma (letra e cor derivadas do nome).`,
  '',
  '| Referência | Arquivo | Origem |',
  '| --- | --- | --- |',
  ...have.map((r) => `| ${r.title.replace(/\|/g, '/')} | \`${r.id}.${ordered[r.id].ext}\` | ${ordered[r.id].source} |`),
  '',
  '## Sem logo utilizável (monograma)',
  '',
  ...refs.filter((r) => !ordered[r.id]).map((r) => `- ${r.title} (${r.url})`),
  '',
]
writeFileSync(CREDITS, lines.join('\n'))
console.log(`\n${have.length}/${refs.length} com logo, ${refs.length - have.length} com monograma`)
