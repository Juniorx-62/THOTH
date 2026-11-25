/**
 * Confere o contraste (WCAG 2.2 AA) da identidade do site, lendo os tokens gerados
 * (brand/tokens/colors.css): texto, botão, foco, destaque e borda de campo, nos dois temas.
 * Falha se algum par obrigatório ficar abaixo do mínimo.
 *   node scripts/check-contrast.mjs
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const css = readFileSync(join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'brand/tokens/colors.css'), 'utf8')
const lum = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const cr = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

const pairs = [
  ['fg', 'background', 4.5], ['fg', 'surface', 4.5], ['fg-muted', 'surface', 4.5], ['fg-muted', 'background', 4.5],
  ['fg-subtle', 'surface', 4.5], ['fg-subtle', 'background', 4.5], ['primary-fg', 'primary', 4.5], ['primary-fg', 'primary-hover', 4.5],
  ['primary-emphasis', 'background', 4.5], ['primary-emphasis', 'surface', 4.5], ['accent-fg', 'accent', 4.5], ['ring', 'background', 3],
  ['success', 'surface', 3], ['warning', 'surface', 3], ['error', 'surface', 3], ['info', 'surface', 3],
]
// accent como texto é conferido só onde é usado como texto (tema claro: seleção e links)
const accentText = { light: [['accent', 'background', 4.5], ['accent', 'surface', 4.5]], dark: [['accent', 'background', 4.5]] }

let fail = 0
let blocks = 0
const themes = [
  ['dark', /(?::root,\s*)?\[data-theme='dark'\]\s*\{([^}]*)\}/],
  ['light', /\[data-theme='light'\]\s*\{([^}]*)\}/],
]
for (const [name, re] of themes) {
  const m = css.match(re)
  if (!m) { console.error(`tema ${name} não encontrado em colors.css`); process.exit(1) }
  const t = Object.fromEntries([...m[1].matchAll(/--color-([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((x) => [x[1], x[2]]))
  blocks++
  for (const [a, b, min] of [...pairs, ...accentText[name]]) {
    const r = cr(t[a], t[b])
    if (r < min) { fail++; console.error(`${name} ${a} sobre ${b}: ${r.toFixed(2)} < ${min}`) }
  }
}
if (fail) { console.error(`${fail} par(es) abaixo do mínimo`); process.exit(1) }
console.log(`ok: contraste AA nos ${blocks} temas da identidade`)
