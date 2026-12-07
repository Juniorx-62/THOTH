/**
 * Cobertura de React e HTML por tipo de peça (decisão 0027), lida do relatório da
 * exportação (src/features/export/report.json, gravado pelo check:exports).
 *
 *   npm run export:coverage                 resumo por tipo
 *   npm run export:coverage -- --faltando   também lista as peças sem HTML
 *
 * Quando o relatório guarda a relação de cada formato (`relation`: native, generated,
 * wrapper, counterpart, static), o resumo separa "HTML completo" de "HTML estático",
 * para o estático não inflar a conta. Relatórios antigos, sem esse campo, contam só
 * presente ou ausente. Não termina com erro: é uma medida, não um portão.
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const { results, generatedAt } = JSON.parse(readFileSync(join(root, 'src/features/export/report.json'), 'utf8'))
const index = JSON.parse(readFileSync(join(root, 'src/catalog/catalog-index.json'), 'utf8'))
const kit = JSON.parse(readFileSync(join(root, 'src/catalog/kit/items.json'), 'utf8'))
const listMissing = process.argv.includes('--faltando')

const LABEL = { component: 'Componentes', kit: 'Orthos UI', animation: 'Animações', layout: 'Modelos de tela' }
// Every piece of the catalogue, so a piece the report has not seen yet counts as missing too.
const ids = {
  component: index.components.map((c) => c.id),
  kit: kit.map((k) => k.id),
  animation: index.animations.map((a) => a.id),
  layout: index.layouts.map((l) => l.id),
}
const has = (r) => !!r && r.status !== 'unavailable' && r.status !== 'fail'
const isStatic = (r) => r?.relation === 'static'

console.log(`Cobertura da exportação (relatório de ${generatedAt ?? 'data desconhecida'})\n`)
console.log('Tipo               Peças   React   HTML completo   HTML estático   Sem HTML')
const missing = {}
for (const [kind, list] of Object.entries(ids)) {
  let react = 0
  let full = 0
  let stat = 0
  missing[kind] = []
  for (const id of list) {
    const r = results[`${kind}:${id}`]
    if (has(r?.react)) react++
    if (has(r?.html)) isStatic(r.html) ? stat++ : full++
    else missing[kind].push(id)
  }
  const row = [LABEL[kind].padEnd(18), String(list.length).padStart(5), String(react).padStart(7), String(full).padStart(15), String(stat).padStart(15), String(missing[kind].length).padStart(10)]
  console.log(row.join(' '))
}
if (listMissing) {
  for (const [kind, list] of Object.entries(missing)) if (list.length) console.log(`\n${LABEL[kind]} sem HTML (${list.length}):\n  ${list.join(', ')}`)
}
