/**
 * Varredura de centralização: abre cada peça (componentes ou animações) e mede, dentro da prévia, onde está
 * o que aparece pintado em relação ao centro da moldura. Lista as peças descentradas.
 *
 *   BASE=http://localhost:3001 node scripts/scan-center.mjs [components|animations] [id…] [--w=1280]
 *
 * dx: quanto o centro do conteúdo está à direita (+) ou à esquerda (-) do centro da moldura.
 * dy: quanto está abaixo (+) ou acima (-). Só aparecem os maiores que o limite (LIMIT_X, LIMIT_Y).
 * Heurística: peças que preenchem a moldura (gráficos, tabelas) ou que são feitas para ficar no topo
 * (barras fixas) podem aparecer; confirme olhando a peça.
 */
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from './lib/chrome.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const BASE = process.env.BASE ?? 'http://localhost:3001'
const index = JSON.parse(readFileSync(resolve(root, 'src/catalog/catalog-index.json'), 'utf8'))
const args = process.argv.slice(2)
const width = Number((args.find((a) => a.startsWith('--w=')) ?? '--w=1280').slice(4))
const [kind = 'components', ...only] = args.filter((a) => !a.startsWith('--'))
const ids = only.length ? only : index[kind].map((x) => x.id)
const LIMIT_X = Number(process.env.LIMIT_X ?? 24)
const LIMIT_Y = Number(process.env.LIMIT_Y ?? 40)

const SCAN = `(() => {
  const stage = document.querySelector('section.isolate')
  if (!stage) return null
  const sr = stage.getBoundingClientRect()
  const visual = /^(IMG|SVG|VIDEO|CANVAS|INPUT|TEXTAREA|SELECT|BUTTON|HR|IFRAME|PROGRESS|METER)$/i
  const range = document.createRange()
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity
  const add = (rect) => { if (rect.width < 2 || rect.height < 2) return; l = Math.min(l, rect.left); t = Math.min(t, rect.top); r = Math.max(r, rect.right); b = Math.max(b, rect.bottom) }
  for (const el of stage.querySelectorAll('*')) {
    if (el.ownerSVGElement || el.closest('[aria-hidden="true"].pointer-events-none')) continue
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.05 || cs.position === 'fixed') continue
    const rect = el.getBoundingClientRect()
    if (rect.width >= sr.width - 4 && rect.height >= sr.height - 4) continue
    const painted = visual.test(el.tagName) || cs.backgroundImage !== 'none' || !/^(transparent|rgba\\(0, 0, 0, 0\\))$/.test(cs.backgroundColor) || ['Top','Right','Bottom','Left'].some((s) => parseFloat(cs['border' + s + 'Width']) > 0)
    if (painted) add(rect)
    for (const node of el.childNodes) { if (node.nodeType !== 3 || !node.textContent.trim()) continue; range.selectNodeContents(node); add(range.getBoundingClientRect()) }
  }
  if (!Number.isFinite(l)) return null
  const clipL = Math.max(l, sr.left), clipR = Math.min(r, sr.right), clipT = Math.max(t, sr.top), clipB = Math.min(b, sr.bottom)
  const dx = Math.round((clipL + clipR) / 2 - (sr.left + sr.width / 2))
  const dy = Math.round((clipT + clipB) / 2 - (sr.top + sr.height / 2))
  return { dx, dy, w: Math.round(clipR - clipL), h: Math.round(clipB - clipT), stageW: Math.round(sr.width), stageH: Math.round(sr.height) }
})()`

const chrome = await launch()
const off = []
try {
  let n = 0
  for (const id of ids) {
    const page = await chrome.newPage({ width, height: 900 })
    let r = null
    try {
      await page.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
      await page.goto(`${BASE}/${kind}/${id}`, { waitMs: 1600, timeout: 20000 })
      r = await page.eval(SCAN, { timeout: 15000 })
    } catch (e) {
      r = { erro: String(e.message).slice(0, 50) }
    }
    await page.close().catch(() => {})
    n++
    if (r && !r.erro && (Math.abs(r.dx) > LIMIT_X || Math.abs(r.dy) > LIMIT_Y)) {
      off.push({ id, ...r })
      console.log(`${id}: dx=${r.dx} dy=${r.dy}  conteúdo ${r.w}x${r.h} em ${r.stageW}x${r.stageH}`)
    } else if (r?.erro) console.log(`${id}: ${r.erro}`)
    process.stderr.write(`\r${n}/${ids.length}`)
  }
} finally {
  await chrome.close()
}
console.log(`\n${off.length} de ${ids.length} peças descentradas`)
