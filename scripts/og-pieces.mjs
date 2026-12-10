/**
 * Gera a imagem de compartilhamento de cada peça (public/og/<tipo>/<id>.jpg, 1200 × 630):
 * a que aparece quando alguém cola o link de um componente, item do Orthos UI,
 * animação ou modelo de tela no WhatsApp, LinkedIn, Slack ou numa rede social.
 *
 *   THOTH_URL=http://localhost:3000 npm run og:pieces -- [id…]
 *
 * A arte tem a marca, o tipo da peça, o nome em português, o nome usual em inglês,
 * o endereço da página e a prévia da peça no tema escuro:
 * - Orthos UI e animações usam as miniaturas que já existem (public/kit/thumbs e
 *   public/animations/thumbs);
 * - componentes React e modelos de tela não têm miniatura: a prévia é fotografada do
 *   cartão das listas /components e /layouts, com movimento reduzido. Por isso o
 *   script precisa do servidor de desenvolvimento (ou de um build servido) em THOTH_URL.
 *
 * As peças citadas em "Ideias para…" (src/catalog/ideas.ts) ganham também a foto da prévia sozinha,
 * sem a moldura da arte (public/og/<tipo>/<id>-palco.webp, a mesma miniatura usada na arte): o
 * cartão de Ideias mostra essa foto grande. O recorte do JPEG de 1200 × 630 saía borrado, esticado
 * quase ao dobro, e trazia a borda da moldura para dentro do cartão.
 * A lista deles fica em src/features/ideas/stages.json. Com --palcos, grava só esses palcos
 * (sem refazer os JPEG).
 *
 * Sem ids, gera todas. No fim grava src/features/seo/og-images.json com as peças que
 * têm imagem; as que não têm (peça nova, prévia que não montou) seguem com a imagem
 * geral do site. JPEG com qualidade 80: as prévias são quase fotos e um PNG ficaria
 * várias vezes maior.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { launch } from './lib/chrome.mjs'
import { colors } from '../brand/tokens/source.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const base = (process.env.THOTH_URL ?? 'http://localhost:3000').replace(/\/$/, '')
const args = process.argv.slice(2)
const stagesOnly = args.includes('--palcos')
const only = new Set(args.filter((a) => !a.startsWith('--')))
const want = (id) => !only.size || only.has(id)
const file = (p) => pathToFileURL(join(root, p)).href
const QUALITY = 80

/** Pieces cited by "Ideias para…", as "<pasta>/<id>". */
const IDEA_FOLDER = { component: 'components', kit: 'kit', animation: 'animations', layout: 'layouts' }
const ideaPieces = new Set(
  [...readFileSync(join(root, 'src/catalog/ideas.ts'), 'utf8').matchAll(/kind: '(component|kit|animation|layout)', id: '([\w-]+)'/g)].map((m) => `${IDEA_FOLDER[m[1]]}/${m[2]}`),
)
const index = JSON.parse(readFileSync(join(root, 'src/catalog/catalog-index.json'), 'utf8'))
const kit = JSON.parse(readFileSync(join(root, 'src/catalog/kit/items.json'), 'utf8'))
const logo = readFileSync(join(root, 'brand/logo/thoth-horizontal-inverse.svg'), 'utf8').replace(/<title>[\s\S]*?<\/title>/, '')
const cache = join(root, 'node_modules/.cache/og-previews')
mkdirSync(cache, { recursive: true })

/** Each kind: route segment, label on the card and where its preview comes from. */
const kinds = {
  components: { label: 'Componente React', items: index.components.map((c) => ({ id: c.id, name: c.name, term: c.term ?? c.techName })) },
  kit: { label: 'Orthos UI · HTML, CSS e JS', items: kit.map((k) => ({ id: k.id, name: k.name, term: k.aka, thumb: `public/kit/thumbs/${k.id}-dark.webp` })) },
  animations: { label: 'Animação', items: index.animations.map((a) => ({ id: a.id, name: a.name, term: a.term, thumb: `public/animations/thumbs/${a.id}-dark.webp` })) },
  layouts: { label: 'Modelo de tela', items: index.layouts.map((l) => ({ id: l.id, name: l.name, term: l.category !== l.name ? l.category : undefined })) },
}

const chrome = await launch()
const missing = []
try {
  /* --------------------------------------------- 1. fotografa as prévias que faltam */
  const page = await chrome.newPage({ width: 1280, height: 900 })
  // Density 3: the photo is also the preview of "Ideias para…", shown larger than on the share card.
  await page.call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 3, mobile: false })
  await page.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  // Animations already have thumbnails (density 2); the ones cited by "Ideias para…" are shot again at
  // density 3, because that card shows them larger, up to a phone at 3x.
  for (const kind of ['components', 'layouts', 'animations']) {
    const todo = kinds[kind].items.filter((it) => want(it.id) && (!stagesOnly || ideaPieces.has(`${kind}/${it.id}`)) && (kind !== 'animations' || ideaPieces.has(`${kind}/${it.id}`)))
    if (!todo.length) continue
    await page.goto(`${base}/${kind}`, { waitMs: 2500 })
    // O botão de tema do próprio app, até a página hidratar e trocar (como em animation-thumbs.mjs).
    await page.eval(`(async () => {
      for (let i = 0; i < 40 && document.documentElement.dataset.theme !== 'dark'; i++) {
        document.querySelector('button[aria-label="Mudar para o tema escuro"]')?.click()
        await new Promise((r) => setTimeout(r, 500))
      }
      await new Promise((r) => setTimeout(r, 600))
    })()`)
    mkdirSync(join(cache, kind), { recursive: true })
    for (const it of todo) {
      const rect = await page.eval(`(async () => {
        const card = [...document.querySelectorAll('article')].find((a) => a.querySelector('a[href="/${kind}/${it.id}"]'))
        const box = ${kind === 'layouts' ? `card?.querySelector('.bg-construction')` : `card?.querySelector('.still-preview')`}
        if (!box) return null
        // Without the gallery card's border and rounded corners: the photo is shown edge to edge in other
        // frames (the Ideias card), where the corner arcs of this card looked like a broken border.
        for (let el = box; el && el !== card.parentElement; el = el.parentElement) {
          el.style.setProperty('border-radius', '0', 'important')
          el.style.setProperty('border-color', 'transparent', 'important')
          el.style.setProperty('box-shadow', 'none', 'important')
          el.style.setProperty('outline', 'none', 'important')
        }
        box.scrollIntoView({ block: 'center' })
        let ready = false
        for (let i = 0; i < 100 && !ready; i++) {
          await new Promise((r) => setTimeout(r, 60))
          ${
            kind !== 'layouts'
              ? `ready = box.childElementCount > 0 && box.querySelector('*')?.getBoundingClientRect().height > 0`
              : `const frame = box.querySelector('.still-preview'); ready = !!frame && frame.style.visibility !== 'hidden'`
          }
        }
        // Uma imagem com loading="lazy" pode nunca terminar: cada espera tem um teto.
        const capped = (p) => Promise.race([p, new Promise((r) => setTimeout(r, 2000))])
        await capped(document.fonts.ready)
        await capped(Promise.all([...box.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))))
        await new Promise((r) => setTimeout(r, 500))
        const r = box.getBoundingClientRect()
        return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height, ready }
      })()`, { timeout: 30000 }).catch(() => null)
      if (!rect?.ready) {
        missing.push(`${kind}/${it.id}`)
        continue
      }
      const { ready, ...clip } = rect
      const { data } = await page.call('Page.captureScreenshot', { format: 'webp', quality: 90, clip: { ...clip, scale: 1 } })
      writeFileSync(join(cache, kind, `${it.id}.webp`), Buffer.from(data, 'base64'))
      it.thumb = `node_modules/.cache/og-previews/${kind}/${it.id}.webp`
    }
  }
  await page.close()

  /* ------------------------------------------------------- 2. monta as imagens */
  const card = await chrome.newPage({ width: 1200, height: 630 })
  const shell = join(root, 'node_modules/.cache/og-piece.html')
  writeFileSync(shell, SHELL())
  await card.goto(pathToFileURL(shell).href, { waitMs: 500 })
  let done = 0
  for (const [kind, { label, items }] of Object.entries(kinds)) {
    mkdirSync(join(root, 'public/og', kind), { recursive: true })
    for (const it of items) {
      if (!want(it.id) || (stagesOnly && !ideaPieces.has(`${kind}/${it.id}`))) continue
      if (!it.thumb || !existsSync(join(root, it.thumb))) {
        if (!missing.includes(`${kind}/${it.id}`)) missing.push(`${kind}/${it.id}`)
        continue
      }
      const data = { label, name: it.name, term: it.term ?? '', path: `thoth-lab.vercel.app/${kind}/${it.id}`, img: file(it.thumb), fit: kind === 'layouts' ? 'top' : 'center' }
      if (!stagesOnly) {
        await card.eval(`window.fill(${JSON.stringify(data)})`)
        const { data: jpg } = await card.call('Page.captureScreenshot', { format: 'jpeg', quality: QUALITY })
        writeFileSync(join(root, 'public/og', kind, `${it.id}.jpg`), Buffer.from(jpg, 'base64'))
      }
      if (ideaPieces.has(`${kind}/${it.id}`)) {
        copyFileSync(join(root, it.thumb), join(root, 'public/og', kind, `${it.id}-palco.webp`))
      }
      process.stdout.write(`\r${++done} imagens`)
    }
  }
  await card.close()
} finally {
  await chrome.close()
}

/* ------------------------------------------- 3. lista das peças que têm imagem */
const manifest = Object.fromEntries(
  Object.entries(kinds).map(([kind, { items }]) => [kind, items.map((it) => it.id).filter((id) => existsSync(join(root, 'public/og', kind, `${id}.jpg`))).sort()]),
)
writeFileSync(join(root, 'src/features/seo/og-images.json'), `${JSON.stringify(manifest, null, 2)}\n`)
const stages = [...ideaPieces].filter((p) => existsSync(join(root, 'public/og', `${p}-palco.webp`))).sort()
writeFileSync(join(root, 'src/features/ideas/stages.json'), `${JSON.stringify(stages, null, 2)}\n`)
if (missing.length) console.log(`\nSem imagem (a prévia não montou ou não tem miniatura): ${missing.join(', ')}`)
console.log(`\nPronto. Lista em src/features/seo/og-images.json`)

/**
 * A página que recebe cada peça por `window.fill`: carrega a fonte e o logo uma vez só.
 *
 * Duas colunas fixas: o texto (0 a 560 px) e o palco da prévia (560 a 1200 px). O que importa fica
 * longe das bordas, entre x 136 e 1070: o WhatsApp e outros apps mostram a imagem recortada dos
 * lados (numa proporção perto de 3:2) e cortavam a primeira letra do nome. A prévia fica sempre
 * dentro da caixa de 480 × 360 (x 590 a 1070, y 135 a 495), para que a tela de Ideias possa
 * recortar só a prévia, em 4:3 (x 570 a 1090, y 120 a 510), sem repetir o nome que já está no
 * cartão (STAGE em src/features/ideas/PiecePreview.tsx).
 * Só cores da identidade: carvão, limão no tipo da peça e o losango lavanda do logo.
 */
function SHELL() {
  const c = colors.dark
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face { font-family: Geist; src: url(${file('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { font-family: Geist, system-ui, sans-serif; color: ${c.fg}; background: ${c.background}; display: grid; grid-template-columns: 560px 640px; }
.text { display: flex; flex-direction: column; justify-content: space-between; min-width: 0; padding: 60px 40px 58px 136px; }
.logo svg { height: 36px; width: auto; display: block; }
.kind { display: flex; align-items: center; gap: 12px; font-size: 21px; font-weight: 560; color: ${c.primary}; letter-spacing: .01em; }
.kind::before { content: ''; width: 22px; height: 3px; border-radius: 2px; background: ${c.primary}; }
h1 { margin-top: 18px; font-size: 60px; line-height: 1.02; font-weight: 660; letter-spacing: -0.04em; text-wrap: balance;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.term { margin-top: 16px; font-size: 25px; color: ${c['fg-subtle']}; }
.url { font-size: 18px; color: ${c['fg-subtle']}; letter-spacing: .01em; overflow-wrap: anywhere; }
.stage { position: relative; background-color: ${c.surface}; border-left: 1px solid ${c.border};
  background-image: radial-gradient(rgb(246 246 240 / .07) 1px, transparent 1.5px); background-size: 20px 20px; background-position: 10px 10px; }
.box { position: absolute; left: 30px; top: 135px; width: 480px; height: 360px; display: flex; align-items: center; justify-content: center; }
.shot { border-radius: 14px; overflow: hidden; background: ${c.background}; border: 1px solid rgb(246 246 240 / .16); box-shadow: 0 24px 48px rgb(0 0 0 / .45); }
.shot img { width: 100%; height: 100%; object-fit: cover; display: block; }
</style></head><body>
<div class="text">
  <div class="logo">${logo}</div>
  <div><div class="kind"></div><h1></h1><div class="term" lang="en"></div></div>
  <div class="url"></div>
</div>
<div class="stage"><div class="box"><div class="shot"><img alt=""></div></div></div>
<script>
window.fill = async (d) => {
  document.querySelector('.kind').textContent = d.label
  document.querySelector('h1').textContent = d.name
  document.querySelector('.term').textContent = d.term
  document.querySelector('.url').textContent = d.path
  const img = document.querySelector('.shot img')
  img.style.objectPosition = d.fit === 'top' ? 'top center' : 'center'
  img.src = d.img
  await img.decode().catch(() => {})
  // A moldura segue a proporção da prévia (entre 1:1 e 2:1) e cabe inteira na caixa de 480 × 360.
  const ratio = Math.min(2, Math.max(1, img.naturalWidth / img.naturalHeight || 1.5))
  const shot = document.querySelector('.shot')
  const w = ratio >= 480 / 360 ? 480 : Math.round(360 * ratio)
  shot.style.width = w + 'px'
  shot.style.height = Math.round(w / ratio) + 'px'
  await document.fonts.ready
  return true
}
</script></body></html>`
}
