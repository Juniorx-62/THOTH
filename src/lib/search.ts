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
  // "entrar" e "entrada" ficaram de fora: achavam as animações de entrada ("Entrar deslizando").
  login: ['senha', 'autenticacao'],
  signin: ['login', 'senha'],
  cadastro: ['signup', 'criar conta', 'login'],
  signup: ['cadastro', 'criar conta'],
  // Sem "form": casava com "forma" e "transform".
  formulario: ['campo', 'input'],
  form: ['formulario', 'campo'],
  card: ['cartao', 'cartoes'],
  cartao: ['card'],
  preco: ['precos', 'pricing', 'plano', 'planos'],
  precos: ['pricing', 'plano', 'planos'],
  pricing: ['precos', 'planos'],
  tela: ['layout', 'pagina'],
  pagina: ['tela', 'layout'],
  sidebar: ['menu lateral', 'barra lateral'],
  lateral: ['sidebar'],
  dashboard: ['painel'],
  painel: ['dashboard'],
  rodape: ['footer'],
  carregando: ['loading', 'spinner', 'skeleton'],
  loading: ['spinner', 'skeleton'],
}

/**
 * Palavras que não dizem qual peça a pessoa quer: ligações ("de", "um", "para") e
 * adjetivos de gosto ("bonito", "moderno"). Saem da busca, a não ser que a frase
 * só tenha elas. Sem acento, como sai de `normalize`.
 */
export const STOPWORDS = new Set([
  'a', 'o', 'as', 'os', 'um', 'uma', 'uns', 'umas', 'de', 'da', 'do', 'das', 'dos', 'e', 'ou', 'em', 'no', 'na', 'nos',
  'nas', 'para', 'pra', 'pro', 'por', 'com', 'sem', 'que', 'meu', 'minha', 'meus', 'minhas', 'tipo', 'algum', 'alguma',
  'quero', 'preciso', 'procuro', 'fazer', 'criar', 'como', 'the', 'an', 'of', 'for', 'with', 'and',
  'bonito', 'bonita', 'bonitos', 'bonitas', 'lindo', 'linda', 'legal', 'bacana', 'moderno', 'moderna', 'modernos',
  'modernas', 'simples', 'elegante', 'elegantes', 'bom', 'boa', 'bons', 'boas', 'melhor', 'clean', 'limpo', 'limpa',
  'estiloso', 'estilosa', 'diferente', 'diferentes', 'pronto', 'pronta', 'prontos', 'prontas', 'nice', 'cool', 'modern',
  'beautiful', 'simple',
])

/** The words that count in a query: without stopwords, unless the query is nothing but them. */
export function queryTokens(query: string): string[] {
  const all = normalize(query).split(/\s+/).filter(Boolean)
  const kept = all.filter((t) => !STOPWORDS.has(t))
  return kept.length ? kept : all
}

function expand(token: string): string[] {
  return [token, ...(SYNONYMS[token] ?? [])]
}

function scoreToken(token: string, haystack: string): number {
  if (!haystack) return 0
  if (haystack === token) return 10
  if (haystack.startsWith(token)) return 7
  // word boundary match, at any occurrence ("tabela" in "uma tabela" after "tabelas" did not count)
  let idx = haystack.indexOf(token)
  const first = idx
  while (idx > 0) {
    if (/[\s\-_/.(,]/.test(haystack[idx - 1])) return 5
    idx = haystack.indexOf(token, idx + 1)
  }
  // Inside a word only for long words on short fields ("picker" in "datepicker"):
  // "senha" matched "desenha" and "Símbolo desenhado".
  if (first >= 0 && token.length >= 6 && haystack.length <= 24) return 3
  // loose subsequence (typo tolerance for short abbreviations: "dtbl" → "data table")
  // Only on short fields (names, tags) — on long descriptions it matches almost anything.
  // Exige a mesma letra inicial e 4+ letras: sem isso "senha" achava quase tudo.
  // E as letras não podem estar espalhadas pelo campo inteiro: "senha" achava "Símbolo desenhado".
  if (token.length >= 4 && haystack.length <= 24 && haystack[0] === token[0]) {
    let j = 0
    let end = 0
    for (let i = 0; i < haystack.length && j < token.length; i++) {
      if (haystack[i] !== token[j]) continue
      j++
      end = i
    }
    if (j === token.length && end < token.length * 2.5) return 1
  }
  return 0
}

/**
 * 0 when the item does not match; higher is better.
 *
 * With two words or more, an item that matches at least half of them still counts, in
 * proportion ("botão azul" finds the buttons even with no blue one), so a word the
 * catalogue lacks never empties the list. A strong hit in the name on part of the
 * query ("Preços" for "card de preço") can then beat items that only mention every
 * word somewhere in their description.
 */
export function scoreMatch(query: string, fields: SearchField[]): number {
  const tokens = queryTokens(query)
  if (tokens.length === 0) return 1
  const prepared = fields.map((f) => ({
    weight: f.weight,
    values: (Array.isArray(f.value) ? f.value : [f.value]).map(normalize),
  }))
  let total = 0
  let matched = 0
  for (const token of tokens) {
    let best = 0
    for (const f of prepared) {
      for (const v of f.values) {
        best = Math.max(best, scoreToken(token, v) * f.weight)
        // Sinônimos pesam menos que a palavra digitada.
        for (const alt of expand(token).slice(1)) best = Math.max(best, scoreToken(alt, v) * f.weight * 0.8)
      }
    }
    if (best > 0) matched++
    total += best
  }
  if (matched === tokens.length) return total
  if (tokens.length >= 2 && matched * 2 >= tokens.length) return total * (matched / tokens.length)
  return 0
}

export function searchItems<T>(items: readonly T[], query: string, fields: (item: T) => SearchField[]): T[] {
  if (!query.trim()) return [...items]
  return items
    .map((item) => ({ item, score: scoreMatch(query, fields(item)) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.item)
}
