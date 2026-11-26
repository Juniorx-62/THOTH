/**
 * Gera o índice da Central de documentação (`src/features/docs/docs-index.json`) a partir dos
 * arquivos .md de `docs/` e dos documentos da raiz. Título = primeira linha `# `; resumo = primeiro
 * parágrafo; grupo = pasta.
 *
 *   node scripts/docs-index.mjs            grava o índice
 *   node scripts/docs-index.mjs --check    falha se o índice gravado não bate com os arquivos
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'src/features/docs/docs-index.json')
// Os documentos que mudam a cada commit (estado, tarefas, log) ficam fora: o índice listaria sempre algo velho.
const ROOT_DOCS = ['CLAUDE.md', 'RECOVERY.md']

const groupNames = {
  '': 'Visão geral',
  DECISIONS: 'Decisões (ADRs)',
  audits: 'Auditorias',
  'component-inventory': 'Inventário de componentes',
  history: 'Histórico',
  identity: 'Identidade visual',
  'plugins-and-tools': 'Plugins e ferramentas',
  recovery: 'Recuperação',
  raiz: 'Estado do projeto',
}

const walk = (dir, out = []) => {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (n.endsWith('.md')) out.push(p)
  }
  return out
}
const rel = (p) => p.slice(ROOT.length + 1).replaceAll(String.fromCharCode(92), '/')

function describe(path) {
  const text = readFileSync(join(ROOT, path), 'utf8').replace(/\r\n/g, '\n')
  const lines = text.split('\n')
  const title = (lines.find((l) => /^#\s+/.test(l)) ?? '').replace(/^#\s+/, '').trim() || path.split('/').pop().replace(/\.md$/, '')
  let summary = ''
  let inCode = false
  for (const l of lines) {
    if (l.startsWith('```')) inCode = !inCode
    if (inCode || !l.trim() || /^(#|>|\||-{3,}|\*{3,}|[-*+] |\d+\. )/.test(l.trim())) {
      if (summary) break
      continue
    }
    summary += (summary ? ' ' : '') + l.trim()
    if (summary.length > 220) break
  }
  summary = summary.replace(/[`*_]/g, '').slice(0, 220)
  const folder = path.startsWith('docs/') ? (path.split('/').length > 2 ? path.split('/')[1] : '') : 'raiz'
  return { path, title, summary, group: groupNames[folder] ?? folder }
}

const files = [...walk(join(ROOT, 'docs')).map(rel), ...ROOT_DOCS.filter((f) => existsSync(join(ROOT, f)))].sort()
const index = files.map(describe)
const json = JSON.stringify(index, null, 1) + '\n'

if (process.argv.includes('--check')) {
  const saved = existsSync(OUT) ? readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : ''
  if (saved !== json) {
    console.error('docs-index.json está desatualizado: rode `node scripts/docs-index.mjs`.')
    process.exit(1)
  }
  console.log(`ok: índice da documentação em dia (${index.length} documentos)`)
} else {
  writeFileSync(OUT, json)
  console.log(`docs-index: ${index.length} documentos`)
}
