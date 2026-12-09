/**
 * Indenta a marcação do HTML estático (static.ts) para ler e copiar: a captura vem do outerHTML, numa
 * linha só e com `>` e `&` escapados nos atributos (`[&amp;&gt;*]:rounded-none`).
 *
 * Não muda o que a página mostra. Só quebra linha onde espaço em branco não aparece na tela: em volta
 * de elementos de bloco (div, p, li…) e entre os filhos de um contêiner flex ou grid. Texto e elementos
 * em linha (span, a, button…) fora disso ficam juntos, como vieram. Nos atributos, `&gt;` e `&lt;` voltam
 * a ser `>` e `<`, e `&amp;` volta a ser `&` quando não forma uma entidade.
 */

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const RAW = new Set(['pre', 'textarea', 'script', 'style'])
const BLOCK = new Set([
  'address', 'article', 'aside', 'blockquote', 'body', 'details', 'dialog', 'div', 'dd', 'dl', 'dt', 'fieldset', 'figcaption', 'figure',
  'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hgroup', 'hr', 'li', 'main', 'nav', 'ol', 'p', 'section', 'summary',
  'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'ul', 'symbol', 'defs', 'g', 'linearGradient', 'radialGradient', 'clipPath', 'mask',
])
/** Dentro de um SVG, espaço entre elementos nunca aparece. */
const SVG_INNER = /^(path|circle|rect|line|polyline|polygon|ellipse|g|defs|use|stop|symbol|linearGradient|radialGradient|clipPath|mask|text|tspan|title|desc|foreignObject|pattern|filter|fe\w+)$/i
const WIDTH = 100

type Node = { t: 'text'; v: string } | { t: 'raw'; v: string } | { t: 'el'; tag: string; open: string; kids: Node[]; close: string }

const TOKEN = /<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+|</g

function parse(html: string): Node[] {
  const root: Node & { t: 'el' } = { t: 'el', tag: '#root', open: '', kids: [], close: '' }
  const stack: (Node & { t: 'el' })[] = [root]
  const top = () => stack[stack.length - 1]
  for (const [tok] of html.matchAll(TOKEN)) {
    const cur = top()
    if (RAW.has(cur.tag) && !tok.toLowerCase().startsWith(`</${cur.tag}`)) {
      cur.kids.push({ t: 'raw', v: tok })
      continue
    }
    if (tok.startsWith('<!--')) cur.kids.push({ t: 'raw', v: tok })
    else if (tok.startsWith('</')) {
      const tag = tok.slice(2, -1).trim()
      const at = stack.map((n) => n.tag.toLowerCase()).lastIndexOf(tag.toLowerCase())
      if (at <= 0) continue
      stack[at].close = tok
      stack.length = at
    } else if (tok.startsWith('<') && tok.length > 1) {
      const tag = /^<([a-zA-Z][\w:-]*)/.exec(tok)![1]
      const el: Node & { t: 'el' } = { t: 'el', tag, open: unescapeAttrs(tok), kids: [], close: '' }
      cur.kids.push(el)
      if (!VOID.has(tag.toLowerCase()) && !tok.endsWith('/>')) stack.push(el)
    } else cur.kids.push({ t: 'text', v: tok })
  }
  return root.kids
}

const unescapeAttrs = (tag: string) => tag.replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;(?!#?\w+;)/g, '&')

const flat = (n: Node): string => (n.t === 'el' ? n.open + n.kids.map(flat).join('') + n.close : n.v)

const isBlock = (n: Node) => n.t === 'el' && (BLOCK.has(n.tag) || BLOCK.has(n.tag.toLowerCase()))
/** Contêiner em que espaço entre os filhos não aparece: flex, grid ou o próprio SVG. */
const breaksFreely = (n: Node & { t: 'el' }) => n.tag.toLowerCase() === 'svg' || SVG_INNER.test(n.tag) || /\sclass="[^"]*(?<![\w-])(?:inline-)?(?:flex|grid)(?![\w-])/.test(n.open)

function print(n: Node, depth: number, out: string[]) {
  const pad = '  '.repeat(depth)
  if (n.t !== 'el') {
    const v = n.t === 'text' ? n.v.replace(/\s+/g, ' ').trim() : n.v
    if (v) out.push(pad + v)
    return
  }
  const one = flat(n)
  const expandable = (isBlock(n) || breaksFreely(n)) && !RAW.has(n.tag) && n.kids.some((k) => k.t === 'el')
  if (!expandable || (pad.length + one.length <= WIDTH && !n.kids.some(isBlock))) {
    out.push(pad + one)
    return
  }
  out.push(pad + n.open)
  const free = breaksFreely(n)
  // Filhos em linha seguidos (texto, span, a…) ficam juntos numa linha: entre eles o espaço aparece.
  let run: Node[] = []
  const flush = () => {
    if (!run.length) return
    const text = run.map(flat).join('').replace(/\s+/g, ' ').trim()
    if (text) out.push('  '.repeat(depth + 1) + text)
    run = []
  }
  for (const k of n.kids) {
    if (k.t === 'el' && (free || isBlock(k))) {
      flush()
      print(k, depth + 1, out)
    } else if (k.t === 'text' && free) {
      flush()
      print(k, depth + 1, out)
    } else run.push(k)
  }
  flush()
  out.push(pad + n.close)
}

export function formatHtml(html: string): string {
  const out: string[] = []
  for (const n of parse(html.trim())) print(n, 0, out)
  return out.join('\n')
}
