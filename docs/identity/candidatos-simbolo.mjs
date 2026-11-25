// Gera candidatos de símbolo (grade 28×28) e a folha de comparação. Só estudo.
//   node docs/identity/candidatos-simbolo.mjs
import { writeFileSync } from 'node:fs'

const f = (n) => +n.toFixed(2)
/** Crescente = círculo externo (c1, r1) menos círculo interno (c2, r2). Retorna o path com arcos. */
function crescent([x1, y1, r1], [x2, y2, r2]) {
  const d = Math.hypot(x2 - x1, y2 - y1)
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d)
  const h = Math.sqrt(r1 * r1 - a * a)
  const mx = x1 + (a * (x2 - x1)) / d
  const my = y1 + (a * (y2 - y1)) / d
  const P = [mx + (h * (y2 - y1)) / d, my - (h * (x2 - x1)) / d]
  const Q = [mx - (h * (y2 - y1)) / d, my + (h * (x2 - x1)) / d]
  // arco longo do círculo externo (lado oposto ao interno) e arco do interno de volta
  return `M${f(P[0])} ${f(P[1])}A${r1} ${r1} 0 1 0 ${f(Q[0])} ${f(Q[1])}A${r2} ${r2} 0 0 1 ${f(P[0])} ${f(P[1])}Z`
}
const circle = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`

const diamond = (cx, cy, r) => `M${cx} ${f(cy - r)}L${f(cx + r)} ${cy}L${cx} ${f(cy + r)}L${f(cx - r)} ${cy}Z`
const cands = {
  'D1 · lua + losango': { body: crescent([13, 15, 11.5], [18.2, 10.8, 9]), dot: diamond(18.6, 10.4, 3.9) },
  'D2 · lua + eco': { body: crescent([13, 15, 11.5], [18.2, 10.8, 9]) + crescent([13, 15, 7], [16.2, 12.6, 5.6]), dot: diamond(19.6, 9.4, 3.4) },
  'D3 · lua larga + losango no vão': { body: crescent([14, 14, 12.5], [19.5, 8.5, 10.2]), dot: diamond(19.6, 8.4, 4.4) },
}
const cell = (name, c, bg, fg, ac) => `<div style="background:${bg};padding:14px;border-radius:10px;text-align:center">
  <svg viewBox="0 0 28 28" width="120" height="120"><path d="${c.body}" fill="${fg}"/><path d="${c.dot}" fill="${ac}"/></svg>
  <div style="margin-top:8px"><svg viewBox="0 0 28 28" width="32" height="32"><path d="${c.body}" fill="${fg}"/><path d="${c.dot}" fill="${ac}"/></svg>
  <svg viewBox="0 0 28 28" width="16" height="16" style="margin-left:10px"><path d="${c.body}" fill="${fg}"/><path d="${c.dot}" fill="${ac}"/></svg></div>
  <div style="font:12px sans-serif;color:${fg};margin-top:6px">${name}</div></div>`
const html = `<body style="margin:0;padding:16px;background:#777;display:grid;grid-template-columns:repeat(3,1fr);gap:12px">
${Object.entries(cands).map(([n, c]) => cell(n, c, '#14100f', '#F1ECE0', '#F0906B')).join('')}
${Object.entries(cands).map(([n, c]) => cell(n, c, '#F6F1E6', '#1B1B1E', '#C2410C')).join('')}
</body>`
writeFileSync(new URL('./candidatos-simbolo.html', import.meta.url), html)
console.log(JSON.stringify(Object.fromEntries(Object.entries(cands).map(([k, v]) => [k, v.body]))))
