/**
 * Lightweight ranked search. No index, no dependency — the catalog is small
 * enough that scoring every item per keystroke is well under a millisecond.
 */

export interface SearchField {
  value: string | string[]
  weight: number
}

export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

/**
 * Palavras que as pessoas digitam e que não aparecem no nome da peça.
 * Cada entrada leva ao nome usado no catálogo. Chaves e valores sem acento.
 */
export const SYNONYMS: Record<string, string[]> = {
  popup: ['dialog', 'modal', 'popover'],
  'pop-up': ['dialog', 'modal'],
  modal: ['dialog'],
  navbar: ['navigation', 'menu', 'header'],
  nav: ['navigation', 'menu'],
  menubar: ['navigation', 'menu'],
  footer: ['rodape'],
  header: ['cabecalho', 'navigation'],
  botao: ['button'],
  comprar: ['button', 'checkout', 'carrinho'],
  carrinho: ['checkout', 'sacola'],
  input: ['campo'],
  campo: ['input'],
  dropdown: ['select', 'menu'],
  toggle: ['switch'],
  alerta: ['alert', 'toast'],
  notificacao: ['toast', 'notification'],
  tabela: ['table'],
  grafico: ['chart'],
  login: ['entrar', 'senha'],
  carregando: ['loading', 'spinner', 'skeleton'],
  loading: ['spinner', 'skeleton'],
}

function expand(token: string): string[] {
  return [token, ...(SYNONYMS[token] ?? [])]
}

function scoreToken(token: string, haystack: string): number {
  if (!haystack) return 0
  if (haystack === token) return 10
  if (haystack.startsWith(token)) return 7
  // word boundary match
  const idx = haystack.indexOf(token)
  if (idx > 0 && /[\s\-_/.]/.test(haystack[idx - 1])) return 5
  if (idx >= 0) return 3
  // loose subsequence (typo tolerance for short abbreviations: "dtbl" → "data table")
  // Only on short fields (names, tags) — on long descriptions it matches almost anything.
  // Exige a mesma letra inicial e 4+ letras: sem isso "senha" achava quase tudo.
  if (token.length >= 4 && haystack.length <= 24 && haystack[0] === token[0]) {
    let j = 0
    for (let i = 0; i < haystack.length && j < token.length; i++) if (haystack[i] === token[j]) j++
    if (j === token.length) return 1
  }
  return 0
}

/** Returns 0 when any query token is unmatched; higher is better. */
export function scoreMatch(query: string, fields: SearchField[]): number {
  const tokens = normalize(query).split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return 1
  const prepared = fields.map((f) => ({
    weight: f.weight,
    values: (Array.isArray(f.value) ? f.value : [f.value]).map(normalize),
  }))
  let total = 0
  for (const token of tokens) {
    let best = 0
    for (const f of prepared) {
      for (const v of f.values) {
        best = Math.max(best, scoreToken(token, v) * f.weight)
        // Sinônimos pesam menos que a palavra digitada.
        for (const alt of expand(token).slice(1)) best = Math.max(best, scoreToken(alt, v) * f.weight * 0.8)
      }
    }
    if (best === 0) return 0
    total += best
  }
  return total
}

export function searchItems<T>(items: readonly T[], query: string, fields: (item: T) => SearchField[]): T[] {
  if (!query.trim()) return [...items]
  return items
    .map((item) => ({ item, score: scoreMatch(query, fields(item)) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.item)
}
