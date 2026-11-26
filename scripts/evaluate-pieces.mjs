/**
 * Avaliação individual dos componentes: junta o resultado do inspetor de contratos com o do
 * QA no navegador e grava o status de cada peça.
 *
 *   node scripts/evaluate-pieces.mjs --inspect inspecao.json --qa qa-componentes.txt \
 *        --covered-ref <commit>   [--date 2026-11-26]
 *
 * - `--inspect`: saída `--json` de `.claude/skills/thoth-standards/scripts/inspect-element.mjs component:...`.
 * - `--qa`: saída de `node scripts/check-pieces.mjs components --all` (linhas " - components/<id> · ...").
 * - `--covered-ref`: commit em que o QA começou. Só as peças que já existiam nele foram abertas pelo QA;
 *   as demais ficam "não avaliada" (nunca "testada" sem ter sido testada).
 *
 * Critério de "testada" (automático, não é "validada" por pessoa): zero erros no inspetor,
 * zero problemas no QA (3 larguras x 2 temas: console, rolagem lateral, canvas liso, prévia que prende a roda),
 * e a peça coberta pelo QA. Avisos do inspetor não impedem, mas aparecem.
 *
 * Grava `src/features/library/piece-status.json` (usado na biblioteca) e `docs/audits/AVALIACAO-PECAS.md`.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const opt = (n) => {
  const i = args.indexOf(`--${n}`)
  return i >= 0 ? args[i + 1] : undefined
}
const inspectFile = opt('inspect')
const qaFiles = args.flatMap((a, i) => (a === '--qa' ? [args[i + 1]] : []))
const ref = opt('covered-ref')
const date = opt('date') ?? new Date().toISOString().slice(0, 10)
if (!inspectFile || !qaFiles.length || !ref) {
  console.error('Uso: node scripts/evaluate-pieces.mjs --inspect <json> --qa <txt> [--qa <txt>] --covered-ref <commit> [--date AAAA-MM-DD]')
  process.exit(2)
}

const index = JSON.parse(readFileSync(join(ROOT, 'src/catalog/catalog-index.json'), 'utf8'))
const covered = new Set(JSON.parse(execFileSync('git', ['show', `${ref}:src/catalog/catalog-index.json`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })).components.map((c) => c.id))

const inspected = new Map(JSON.parse(readFileSync(inspectFile, 'utf8')).map((r) => [r.target.replace('component:', ''), r.results]))
const qaProblems = new Map()
for (const f of qaFiles) {
  for (const line of readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^ - components\/([a-z0-9-]+) · (.+)$/)
    if (m) qaProblems.set(m[1], [...(qaProblems.get(m[1]) ?? []), m[2]])
  }
}

const pieces = {}
for (const c of index.components) {
  const res = inspected.get(c.id)
  const erros = res ? res.filter((x) => x.level === 'erro') : null
  const avisos = res ? res.filter((x) => x.level === 'aviso' && !/Relatório atualizado|Validação fora/.test(x.check)) : []
  const qa = qaProblems.get(c.id) ?? []
  const wasCovered = covered.has(c.id)
  let status
  if (!res || !wasCovered) status = 'nao-avaliada'
  else if (erros.length || qa.length) status = 'com-pendencia'
  else status = 'testada'
  pieces[c.id] = {
    name: c.name,
    status,
    contratos: res ? { erros: erros.length, avisos: avisos.length } : null,
    qa: wasCovered ? { problemas: qa.length } : null,
    notas: [...erros.map((e) => `erro: ${e.check}: ${e.detail}`.slice(0, 160)), ...avisos.map((a) => `aviso: ${a.check}: ${a.detail}`.slice(0, 160)), ...qa.map((q) => `QA: ${q}`.slice(0, 160))],
  }
}

const count = (s) => Object.values(pieces).filter((p) => p.status === s).length
writeFileSync(
  join(ROOT, 'src/features/library/piece-status.json'),
  JSON.stringify({ date, criterio: 'automático: inspetor de contratos sem erros e QA no navegador (3 larguras x 2 temas) sem problemas', pieces: Object.fromEntries(Object.entries(pieces).map(([id, p]) => [id, p.status])) }, null, 1) + '\n',
)

const label = { testada: 'Testada', 'com-pendencia': 'Com pendência', 'nao-avaliada': 'Não avaliada' }
const rows = Object.entries(pieces)
  .sort((a, b) => a[1].status.localeCompare(b[1].status) || a[0].localeCompare(b[0]))
  .map(([id, p]) => `| \`${id}\` | ${p.name} | ${label[p.status]} | ${p.contratos ? `${p.contratos.erros} erro(s), ${p.contratos.avisos} aviso(s)` : '—'} | ${p.qa ? `${p.qa.problemas} problema(s)` : 'não coberta'} | ${p.notas.slice(0, 2).join('; ').replace(/\|/g, '/') || ''} |`)
writeFileSync(
  join(ROOT, 'docs/audits/AVALIACAO-PECAS.md'),
  `# Avaliação individual dos componentes (${date})

**Critério de "testada" (automático):** zero erros no inspetor de contratos, zero problemas no QA no navegador (375, 768 e 1280 px, nos dois temas: console, rolagem lateral, canvas liso, prévia que prende a roda) e a peça ter existido quando o QA começou (commit \`${ref}\`). **Não é "validada":** validar é uma pessoa olhar a peça. Avisos do inspetor não impedem, mas aparecem abaixo.

Resumo: ${count('testada')} testadas · ${count('com-pendencia')} com pendência · ${count('nao-avaliada')} não avaliadas (de ${index.components.length}).

| Id | Nome | Status | Contratos | QA no navegador | Notas |
|---|---|---|---|---|---|
${rows.join('\n')}
`,
)
console.log(`testadas ${count('testada')} · com pendência ${count('com-pendencia')} · não avaliadas ${count('nao-avaliada')} (de ${index.components.length})`)
