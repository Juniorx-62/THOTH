/**
 * Varredura do celular: abre cada peça (componentes e animações) a 360 px, com toque, e lista o que costuma
 * quebrar DENTRO da prévia: texto cortado com reticências, conteúdo cortado por overflow, alvo de toque
 * menor que 24 px, fonte menor que 10 px e coisas que passam da borda da prévia.
 *
 *   BASE=http://localhost:3001 node scripts/scan-mobile.mjs [components|animations] [id…]
 *
 * Os achados são heurísticas: confirme olhando a peça antes de agir.
 */
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from './lib/chrome.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const BASE = process.env.BASE ?? 'http://localhost:3001'
const index = JSON.parse(readFileSync(resolve(root, 'src/catalog/catalog-index.json'), 'utf8'))
const [kind = 'components', ...only] = process.argv.slice(2)
const ids = (only.length ? only : index[kind].map((x) => x.id))

const SCAN = `(() => {
  const stage = document.querySelector('section.isolate') || document.querySelector('main')
  if (!stage) return { erro: 'sem prévia' }
  const sr = stage.getBoundingClientRect()
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05 && !e.closest('[aria-hidden="true"],[inert],[hidden],.sr-only') }
  const txt = (e) => (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 28)
  const all = [...stage.querySelectorAll('*')].filter(vis)
  const out = { reticencias: [], cortado: [], toque: [], fonte: [], fora: [] }
  for (const e of all) {
    const cs = getComputedStyle(e)
    if (cs.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) out.reticencias.push(txt(e))
    if ((cs.overflowX === 'hidden' || cs.overflowX === 'clip') && e.scrollWidth > e.clientWidth + 3 && cs.textOverflow !== 'ellipsis' && e.children.length) out.cortado.push(txt(e))
    if ((e.matches('button,a[href],[role=button],[role=tab],[role=switch],[role=menuitem],[role=option]')) ) {
      const r = e.getBoundingClientRect()
      if (r.height < 24 || r.width < 24) out.toque.push(txt(e) || e.tagName.toLowerCase())
    }
    if (e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(cs.fontSize) < 10) out.fonte.push(txt(e))
    const r = e.getBoundingClientRect()
    if (cs.position !== 'fixed' && (r.right > sr.right + 2 || r.left < sr.left - 2) && !e.closest('[class*="overflow-"],[style*="overflow"]')) {
      let clipped = false
      for (let n = e.parentElement; n && n !== stage; n = n.parentElement) { const o = getComputedStyle(n); if (o.overflowX !== 'visible') { clipped = true; break } }
      if (!clipped && r.width < sr.width * 3) out.fora.push(txt(e))
    }
  }
  for (const k of Object.keys(out)) out[k] = [...new Set(out[k])].slice(0, 4)
  out.pagina = document.documentElement.scrollWidth - document.documentElement.clientWidth
  return out
})()`

const chrome = await launch()
const found = []
try {
  let n = 0
  for (const id of ids) {
    // Uma aba nova por peça: uma página pesada (WebGL, laço de animação) não trava as seguintes.
    const page = await chrome.newPage({ width: 360, height: 780, mobile: true })
    let r
    try {
      await page.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'pointer', value: 'coarse' }] })
      await page.goto(`${BASE}/${kind}/${id}`, { waitMs: 1100, timeout: 20000 })
      r = await page.eval(SCAN, { timeout: 15000 })
    } catch (e) {
      r = { erro: String(e.message).slice(0, 60) }
    }
    await page.close().catch(() => {})
    n++
    const flags = Object.entries(r).filter(([k, v]) => (Array.isArray(v) ? v.length : k === 'pagina' ? v > 0 : !!v))
    if (flags.length) {
      found.push({ id, ...r })
      console.log(`${id}: ` + flags.map(([k, v]) => `${k}=${Array.isArray(v) ? v.join('|') : v}`).join('  '))
    }
    process.stderr.write(`${n}/${ids.length}`)
  }
} finally {
  await chrome.close()
}
console.log(`\n${found.length} de ${ids.length} peças com achados`)
