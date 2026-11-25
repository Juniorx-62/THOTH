/**
 * Gera os ícones em PNG e o favicon.ico a partir da geometria da marca
 * (brand/geometry.ts) e dos SVGs já gerados por `npm run brand`.
 *
 *   npm run brand && node scripts/render-icons.mjs
 *
 * Precisa do Chrome (scripts/lib/chrome.mjs). Escreve em public/.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from './lib/chrome.mjs'
import { MARK_ACCENT_PATH_SMALL, MARK_BODY_PATH_SMALL } from '../brand/geometry.ts'
import { logoColors } from '../brand/tokens/source.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(root, p), 'utf8')

/** Favicon em PNG/ICO: bloco escuro com o símbolo pesado, legível em qualquer aba (clara ou escura). */
const favicon = (size, radius) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28" width="${size}" height="${size}">
  <rect width="28" height="28" rx="${radius}" fill="${logoColors.carbon}"/>
  <g transform="translate(14 14) scale(0.82) translate(-14 -14)">
    <path fill="${logoColors.blueOnDark}" d="${MARK_ACCENT_PATH_SMALL}"/>
    <path fill="${logoColors.papyrus}" d="${MARK_BODY_PATH_SMALL}"/>
  </g>
</svg>`

const jobs = [
  { file: 'favicon-32.png', size: 32, svg: favicon(32, 6) },
  { file: 'favicon-48.tmp', size: 48, svg: favicon(48, 8) },
  { file: 'apple-touch-icon.png', size: 180, svg: read('public/icon-maskable.svg') },
  { file: 'icon-192.png', size: 192, svg: read('public/icon.svg') },
  { file: 'icon-512.png', size: 512, svg: read('public/icon.svg') },
  { file: 'icon-maskable-512.png', size: 512, svg: read('public/icon-maskable.svg') },
]

const chrome = await launch()
try {
  for (const { file, size, svg } of jobs) {
    const page = await chrome.newPage({ width: size, height: size })
    const html = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg.replace(/<\?xml[^>]*>/, '')}`
    await page.call('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } })
    await page.goto(`data:text/html;base64,${Buffer.from(html).toString('base64')}`, { waitMs: 300 })
    const { data } = await page.call('Page.captureScreenshot', { format: 'png', omitBackground: true })
    const png = Buffer.from(data, 'base64')
    if (file.endsWith('.tmp')) {
      // ICO com um PNG de 48 × 48 dentro (aceito por todos os navegadores atuais).
      const head = Buffer.alloc(22)
      head.writeUInt16LE(1, 2)
      head.writeUInt16LE(1, 4)
      head[6] = 48
      head[7] = 48
      head.writeUInt16LE(1, 10)
      head.writeUInt16LE(32, 12)
      head.writeUInt32LE(png.length, 14)
      head.writeUInt32LE(22, 18)
      writeFileSync(join(root, 'public/favicon.ico'), Buffer.concat([head, png]))
      console.log('  ✓ public/favicon.ico')
    } else {
      writeFileSync(join(root, 'public', file), png)
      console.log('  ✓ public/' + file)
    }
  }
} finally {
  await chrome.close()
}
