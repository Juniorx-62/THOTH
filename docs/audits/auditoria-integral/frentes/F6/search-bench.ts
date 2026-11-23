// Relevance bench of the real GLYPHOS search index. Run from the GLYPHOS root:
// node --import ./scripts/lib/register-ts.mjs <this file>
import { readFileSync } from 'node:fs'
import { createSearcher, type SearchIndex } from '../../../../../www/GLYPHOS/src/catalog/search/engine.ts'

const root = process.cwd()
const index = JSON.parse(readFileSync(`${root}/src/catalog/registry/generated/search-index.json`, 'utf8')) as SearchIndex
const manifest = JSON.parse(readFileSync(`${root}/src/catalog/registry/generated/manifest.json`, 'utf8')) as Array<{ slug: string; category: string }>
const searcher = createSearcher(index)

// [group, query, acceptable slugs (any of them counts), note]
type Case = [string, string, string[]]
const CASES: Case[] = [
  // Português
  ['pt', 'casa', ['house']],
  ['pt', 'lixeira', ['trash']],
  ['pt', 'carrinho de compras', ['shopping-cart']],
  ['pt', 'calendário', ['calendar']],
  ['pt', 'sino', ['bell']],
  ['pt', 'configurações', ['settings']],
  ['pt', 'cadeado', ['lock']],
  ['pt', 'lupa', ['search']],
  ['pt', 'coração', ['heart']],
  ['pt', 'estrela', ['star']],
  ['pt', 'bicicleta', ['bicycle']],
  ['pt', 'avião', ['plane']],
  ['pt', 'relógio', ['clock']],
  ['pt', 'pasta', ['folder']],
  ['pt', 'cartão de crédito', ['credit-card']],
  ['pt', 'gráfico de pizza', ['chart-pie']],
  ['pt', 'cadeira de rodas', ['wheelchair', 'accessibility']],
  ['pt', 'sair', ['log-out']],
  ['pt', 'entrar', ['log-in']],
  ['pt', 'baixar', ['download']],
  // English
  ['en', 'home', ['house']],
  ['en', 'trash', ['trash']],
  ['en', 'cart', ['shopping-cart']],
  ['en', 'gear', ['settings']],
  ['en', 'padlock', ['lock']],
  ['en', 'magnifier', ['search']],
  ['en', 'bike', ['bicycle']],
  ['en', 'airplane', ['plane']],
  ['en', 'logout', ['log-out']],
  ['en', 'pie chart', ['chart-pie']],
  ['en', 'money', ['banknote', 'currency-dollar', 'coins', 'money-bag']],
  ['en', 'unlock', ['lock-open']],
  // Sinônimos
  ['sin', 'apagar', ['trash']],
  ['sin', 'excluir', ['trash']],
  ['sin', 'engrenagem', ['settings']],
  ['sin', 'notificação', ['bell']],
  ['sin', 'editar', ['pencil', 'edit-square']],
  ['sin', 'dinheiro', ['banknote', 'currency-dollar', 'coins', 'money-bag']],
  ['sin', 'ajuda', ['circle-help', 'question-mark']],
  ['sin', 'atualizar', ['refresh-cw', 'refresh-ccw', 'rotate-cw']],
  ['sin', 'compartilhar', ['share']],
  ['sin', 'favorito', ['star', 'heart', 'bookmark']],
  // Plural
  ['plural', 'casas', ['house']],
  ['plural', 'calendários', ['calendar']],
  ['plural', 'usuários', ['users', 'user']],
  ['plural', 'notificações', ['bell']],
  ['plural', 'arquivos', ['file']],
  ['plural', 'flores', ['flower']],
  ['plural', 'animais', ['dog', 'cat', 'paw']],
  ['plural', 'files', ['file']],
  // Sem acento
  ['acento', 'configuracoes', ['settings']],
  ['acento', 'aviao', ['plane']],
  ['acento', 'relogio', ['clock']],
  ['acento', 'cartao', ['credit-card']],
  ['acento', 'musica', ['music']],
  ['acento', 'camera', ['camera']],
  // Erros de digitação
  ['typo', 'calendr', ['calendar']],
  ['typo', 'lixera', ['trash']],
  ['typo', 'bicileta', ['bicycle']],
  ['typo', 'setings', ['settings']],
  ['typo', 'notificaçao', ['bell']],
  ['typo', 'shoping cart', ['shopping-cart']],
  ['typo', 'downlaod', ['download']],
  ['typo', 'carinho', ['shopping-cart']],
  // Relacionados
  ['rel', 'compras', ['shopping-cart', 'shopping-bag', 'basket']],
  ['rel', 'pagamento', ['credit-card', 'payment-terminal', 'wallet']],
  ['rel', 'segurança', ['shield', 'lock']],
  ['rel', 'privacidade', ['eye-off', 'shield', 'lock']],
  ['rel', 'chuva', ['cloud-rain', 'umbrella']],
  ['rel', 'futebol', ['soccer-ball']],
  ['rel', 'saúde', ['heart-pulse', 'stethoscope', 'hospital', 'pill']],
  ['rel', 'página inicial', ['house']],
  ['rel', 'email', ['mail']],
  ['rel', 'perfil', ['user', 'circle-user']],
  // Prefixo (digitando)
  ['prefix', 'calen', ['calendar']],
  ['prefix', 'bic', ['bicycle']],
  ['prefix', 'downl', ['download']],
]

const NO_RESULT = ['zzzxq', 'qwertyuiop', 'xilofonezz']

const rankOf = (q: string, ok: string[]) => {
  const r = searcher.search(q)
  const i = r.hits.findIndex((h) => ok.includes(h.slug))
  return { rank: i < 0 ? Infinity : i + 1, top: r.hits.slice(0, 5).map((h) => h.slug), total: r.hits.length, partial: r.partial }
}

const missing = CASES.flatMap(([, , ok]) => ok).filter((s) => !manifest.some((m) => m.slug === s))
if (missing.length) console.log('Slugs esperados inexistentes:', [...new Set(missing)].join(', '))

let top1 = 0, top3 = 0, top10 = 0
const byGroup: Record<string, { n: number; t1: number; t3: number }> = {}
const lines: string[] = []
for (const [group, q, ok] of CASES) {
  const r = rankOf(q, ok)
  const g = (byGroup[group] ??= { n: 0, t1: 0, t3: 0 })
  g.n++
  if (r.rank === 1) { top1++; g.t1++ }
  if (r.rank <= 3) { top3++; g.t3++ }
  if (r.rank <= 10) top10++
  const status = r.rank === 1 ? 'OK1' : r.rank <= 3 ? 'OK3' : r.rank <= 10 ? 'TOP10' : 'FALHA'
  lines.push(`${status.padEnd(5)} [${group}] "${q}" → rank ${r.rank} (esperado ${ok.join('|')}) · ${r.total} res${r.partial ? ' parcial' : ''} · top5: ${r.top.join(', ')}`)
}
console.log(lines.join('\n'))
console.log('\nSem resultado:')
for (const q of NO_RESULT) { const r = searcher.search(q); console.log(`  "${q}" → ${r.hits.length} resultados, parcial=${r.partial}, unmatched=${r.unmatched}`) }
console.log(`\nTotal ${CASES.length}: top1 ${top1} (${((top1 / CASES.length) * 100).toFixed(0)}%), top3 ${top3} (${((top3 / CASES.length) * 100).toFixed(0)}%), top10 ${top10} (${((top10 / CASES.length) * 100).toFixed(0)}%)`)
for (const [g, v] of Object.entries(byGroup)) console.log(`  ${g}: ${v.t1}/${v.n} top1, ${v.t3}/${v.n} top3`)
// timing
const t0 = performance.now()
for (let k = 0; k < 5; k++) for (const [, q] of CASES) searcher.search(q)
console.log(`\nTempo médio por consulta (índice real, ${index.slugs.length} itens): ${((performance.now() - t0) / (5 * CASES.length)).toFixed(2)} ms`)
