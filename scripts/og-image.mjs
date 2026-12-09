/**
 * Gera a imagem de compartilhamento do site (public/og/thoth.jpg, 1200 × 630):
 * a que aparece quando alguém cola um link do THOTH no WhatsApp, LinkedIn,
 * Slack ou numa rede social.
 *
 *   node scripts/og-image.mjs
 *
 * Monta a arte em HTML (logo, título, subtítulo e quatro miniaturas do Kit
 * HTML) e a fotografa num Chrome sem janela. JPEG com qualidade 88: as
 * miniaturas são fotos e um PNG ficaria várias vezes maior.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { launch } from './lib/chrome.mjs'
import { colors } from '../brand/tokens/source.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const file = (p) => pathToFileURL(join(root, p)).href
const logo = readFileSync(join(root, 'brand/logo/thoth-horizontal-inverse.svg'), 'utf8').replace(/<title>[\s\S]*?<\/title>/, '')
const thumbs = ['video', 'tpl-dashboard', 'charts', 'command'].map((id) => file(`public/kit/thumbs/${id}-dark.webp`))

const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face { font-family: Geist; src: url(${file('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { font-family: Geist, system-ui, sans-serif; color: ${colors.dark.fg}; background: ${colors.dark.background};
  background-image: radial-gradient(rgb(246 246 240 / .07) 1px, transparent 1.5px);
  background-size: 24px 24px; display: grid; grid-template-columns: 500px 1fr; gap: 40px; padding: 64px 132px 64px 136px; }
/* The padding keeps everything between x 136 and 1068: WhatsApp and other apps show the image cropped at the sides (near 3:2). */
.text { display: flex; flex-direction: column; justify-content: space-between; }
.logo svg { height: 44px; width: auto; display: block; }
h1 { font-size: 54px; line-height: 1.04; font-weight: 640; letter-spacing: -0.035em; text-wrap: balance; }
p { margin-top: 20px; font-size: 23px; line-height: 1.4; color: #A9A69D; text-wrap: pretty; }
.url { font-size: 20px; color: ${colors.dark.primary}; letter-spacing: .01em; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: 200px 136px; gap: 14px; align-content: center; }
.grid img { width: 100%; height: 100%; object-fit: cover; border-radius: 14px; border: 1px solid rgb(237 235 229 / .12); box-shadow: 0 18px 40px rgb(0 0 0 / .45); }
.grid img:nth-child(1) { grid-column: span 2; }
</style></head><body>
<div class="text">
  <div class="logo">${logo}</div>
  <div><h1>Laboratório de design de interfaces</h1>
  <p>Componentes React e em HTML puro, animações e modelos de tela, com prévia ao vivo e código pronto para copiar.</p></div>
  <div class="url">thoth-lab.vercel.app</div>
</div>
<div class="grid">${thumbs.slice(0, 3).map((src) => `<img src="${src}" alt="">`).join('')}</div>
</body></html>`

const tmp = join(root, 'node_modules/.cache/og-image.html')
mkdirSync(dirname(tmp), { recursive: true })
writeFileSync(tmp, html)
const out = join(root, 'public/og/thoth.jpg')
mkdirSync(dirname(out), { recursive: true })

const chrome = await launch()
try {
  const page = await chrome.newPage({ width: 1200, height: 630 })
  await page.goto(pathToFileURL(tmp).href, { waitMs: 800 })
  await page.eval('document.fonts.ready.then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {})))).then(() => true)')
  const { data } = await page.call('Page.captureScreenshot', { format: 'jpeg', quality: 88 })
  writeFileSync(out, Buffer.from(data, 'base64'))
  console.log('Imagem gerada:', out)
} finally {
  await chrome.close()
}
