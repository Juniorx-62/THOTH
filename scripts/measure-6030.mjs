/**
 * Mede a distribuição de cor 60-30-10 das telas do site: amostra uma grade de pontos de cada página e
 * classifica a cor do elemento pintado mais acima em cada ponto.
 *   BASE=http://localhost:3000 node scripts/measure-6030.mjs      (precisa do site rodando e do Chrome)
 * Grupos: estrutura (fundos), superfícies (cartões, menus, controles), destaque (ação e seleção), imagem, outros.
 */
import { launch } from './lib/chrome.mjs'

const BASE = (process.env.BASE ?? 'http://localhost:3000').replace(/\/$/, '')
const pages = [['Início', '/'], ['Componentes', '/components'], ['Animações', '/animations'], ['Guias', '/guides'], ['Sistema de design', '/design-system'], ['Configurações', '/settings']]
const GROUPS = {
  estrutura: ['background', 'background-subtle'],
  superficies: ['surface', 'surface-elevated', 'surface-overlay', 'muted', 'secondary'],
  destaque: ['primary', 'primary-hover', 'accent'],
}

const chrome = await launch()
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const rows = []
try {
  for (const theme of ['dark', 'light']) {
    for (const [label, path] of pages) {
      const page = await chrome.newPage({ width: 1440, height: 900 })
      await page.goto(BASE + path, { waitMs: 7000 })
      await page.eval(`document.documentElement.dataset.theme='${theme}';document.documentElement.style.colorScheme='${theme}'`)
      await wait(2200)
      const r = JSON.parse(
        await page.eval(`(() => {
          const GROUPS = ${JSON.stringify(GROUPS)}
          const probe = (v) => { const e = document.createElement('div'); e.style.cssText = 'position:fixed;left:-99px;width:1px;height:1px;background:var(--color-' + v + ')'; document.body.appendChild(e); const c = getComputedStyle(e).backgroundColor; e.remove(); return c }
          const map = {}
          for (const [g, names] of Object.entries(GROUPS)) for (const n of names) map[probe(n)] = map[probe(n)] || g
          const counts = { estrutura: 0, superficies: 0, destaque: 0, imagem: 0, outros: 0 }
          const W = innerWidth, H = innerHeight, cols = 50, rowsN = 20
          for (let i = 0; i < cols; i++) for (let j = 0; j < rowsN; j++) {
            const x = Math.floor((i + 0.5) * W / cols), y = Math.floor((j + 0.5) * H / rowsN)
            let g = 'outros'
            for (const el of document.elementsFromPoint(x, y)) {
              const t = el.tagName
              if (t === 'IMG' || t === 'VIDEO' || t === 'CANVAS' || t === 'IFRAME') { g = 'imagem'; break }
              const bg = getComputedStyle(el).backgroundColor
              if (bg && bg !== 'rgba(0, 0, 0, 0)' && !/, 0\\)$/.test(bg)) { g = map[bg] || 'outros'; break }
            }
            counts[g]++
          }
          const n = cols * rowsN
          return JSON.stringify(Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, Math.round(v / n * 100)])))
        })()`),
      )
      rows.push({ theme, label, ...r })
      console.log(theme.padEnd(6), label.padEnd(18), JSON.stringify(r))
    }
  }
  const avg = (th) => {
    const s = rows.filter((x) => x.theme === th)
    const m = {}
    for (const k of ['estrutura', 'superficies', 'destaque', 'imagem', 'outros']) m[k] = Math.round(s.reduce((a, x) => a + x[k], 0) / s.length)
    return m
  }
  console.log('MÉDIA escuro', JSON.stringify(avg('dark')))
  console.log('MÉDIA claro ', JSON.stringify(avg('light')))
  console.log('JSON', JSON.stringify(rows))
} finally {
  await chrome.close()
}
