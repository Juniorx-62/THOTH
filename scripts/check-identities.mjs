/**
 * Confere o contraste (WCAG 2.2 AA) das identidades de src/styles/identities.css,
 * lendo os próprios valores do CSS. Falha se algum par obrigatório ficar abaixo do mínimo.
 *   node scripts/check-identities.mjs
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const css = readFileSync(join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'src/styles/identities.css'), 'utf8')
const lum = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

const pairs = [
  ['fg', 'background', 4.5], ['fg', 'surface', 4.5], ['fg-muted', 'surface', 4.5], ['fg-muted', 'background', 4.5],
  ['fg-subtle', 'surface', 4.5], ['fg-subtle', 'background', 4.5], ['primary-fg', 'primary', 4.5], ['primary-fg', 'primary-hover', 4.5],
  ['primary-emphasis', 'background', 4.5], ['accent', 'background', 4.5], ['accent', 'surface', 4.5], ['accent-fg', 'accent', 4.5], ['primary-emphasis', 'surface', 4.5], ['ring', 'background', 3], ['border-strong', 'background', 3], ['border-strong', 'surface', 3],
]
let fail = 0
let blocks = 0
const re = /\[data-identity='(\w)'\]\[data-theme='(\w+)'\]\s*\{([^}]*)\}/g
for (const m of css.matchAll(re)) {
  const t = Object.fromEntries([...m[3].matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((x) => [x[1], x[2]]))
  blocks++
  for (const [a, b, min] of pairs) {
    const r = cr(t[a], t[b])
    if (r < min) { fail++; console.error(`${m[1]}/${m[2]} ${a} sobre ${b}: ${r.toFixed(2)} < ${min}`) }
  }
}
if (fail) { console.error(`${fail} par(es) abaixo do mínimo`); process.exit(1) }
console.log(`ok: contraste AA nas ${blocks} combinações de identidade e tema`)
