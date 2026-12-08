/**
 * A parte comum do CSS estático (decisão 0027, etapa 7). O compile() do Tailwind entrega,
 * em toda peça, os mesmos blocos: o cabeçalho, a base (preflight), os tokens dos dois temas
 * e as regras de src/styles/catalog.css. Eles ficam uma vez só em static/_base.css; o JSON
 * de cada peça guarda só o que é dela, com marcas no lugar dos blocos comuns:
 *
 *   /*@base:<hash>*\/        um bloco inteiro da base, trocado de volta no mesmo lugar;
 *   /*@base-theme:<hash>*\/  as variáveis da camada theme que toda peça tem (a peça guarda
 *                            só as variáveis a mais que as classes dela pedem).
 *
 * assembleCss devolve o CSS completo e autossuficiente que a exportação entrega. A marca
 * leva o hash do bloco: se a base mudar (tokens novos), a montagem falha com uma mensagem
 * clara em vez de entregar um CSS errado, e a peça precisa ser capturada de novo.
 *
 * Sem imports: scripts/export-static.mjs (Node, com remoção de tipos) usa este arquivo direto.
 */

/** Hash curto e estável (FNV-1a de 32 bits) de um bloco. */
export function blockHash(text: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}

interface Block {
  text: string
  start: number
  end: number
}

/** Blocos do nível de cima: comentários, regras e at-rules com chaves, e at-rules terminadas em ';'. */
export function cssBlocks(css: string): Block[] {
  const blocks: Block[] = []
  let i = 0
  const n = css.length
  while (i < n) {
    while (i < n && /\s/.test(css[i])) i++
    if (i >= n) break
    const start = i
    if (css.startsWith('/*', i)) {
      const close = css.indexOf('*/', i + 2)
      i = close < 0 ? n : close + 2
      blocks.push({ text: css.slice(start, i), start, end: i })
      continue
    }
    let depth = 0
    let quote = ''
    for (; i < n; i++) {
      const c = css[i]
      if (quote) {
        if (c === '\\') i++
        else if (c === quote) quote = ''
        continue
      }
      // Fora de string, a barra invertida escapa o caractere seguinte (seletores como .content-\[\'x\'\]).
      if (c === '\\') i++
      else if (c === '"' || c === "'") quote = c
      else if (c === '/' && css[i + 1] === '*') {
        const close = css.indexOf('*/', i + 2)
        i = close < 0 ? n : close + 1
      } else if (c === '{') depth++
      else if (c === '}') {
        depth--
        if (depth === 0) {
          i++
          break
        }
      } else if (c === ';' && depth === 0) {
        i++
        break
      }
    }
    blocks.push({ text: css.slice(start, i), start, end: i })
  }
  return blocks
}

const isTheme = (text: string) => /^@layer theme\s*\{/.test(text)
/** Linhas de declaração de variável (--x: y;) de um bloco da camada theme. */
const themeDecls = (text: string) => text.split('\n').filter((l) => /^\s*--[\w-]+\s*:.*;\s*$/.test(l))

/** Tira do CSS completo de uma peça os blocos que já estão na base. */
export function splitCss(full: string, base: string): string {
  const known = new Set(cssBlocks(base).map((b) => b.text))
  const baseTheme = cssBlocks(base).find((b) => isTheme(b.text))
  const themeSet = new Set(baseTheme ? themeDecls(baseTheme.text) : [])
  let out = ''
  let last = 0
  for (const b of cssBlocks(full)) {
    out += full.slice(last, b.start)
    last = b.end
    if (known.has(b.text)) {
      out += `/*@base:${blockHash(b.text)}*/`
      continue
    }
    if (baseTheme && isTheme(b.text) && themeSet.size) {
      const lines = b.text.split('\n')
      const present = new Set(lines.filter((l) => themeSet.has(l)))
      if (present.size === themeSet.size) {
        const first = lines.findIndex((l) => themeSet.has(l))
        const indent = /^\s*/.exec(lines[first])?.[0] ?? ''
        const kept = lines.flatMap((l, i) => (i === first ? [`${indent}/*@base-theme:${blockHash(baseTheme.text)}*/`] : themeSet.has(l) ? [] : [l]))
        out += kept.join('\n')
        continue
      }
    }
    out += b.text
  }
  return out + full.slice(last)
}

/** O CSS completo: troca as marcas pelos blocos da base. */
export function assembleCss(own: string, base: string): string {
  if (!own.includes('/*@base')) return own
  const byHash = new Map<string, string>()
  const themes = new Map<string, string>()
  for (const b of cssBlocks(base)) {
    const h = blockHash(b.text)
    byHash.set(h, b.text)
    if (isTheme(b.text)) themes.set(h, themeDecls(b.text).join('\n'))
  }
  const missing = (h: string) => {
    throw new Error(`O CSS estático pede um bloco da base que não existe mais (${h}): a base (_base.css) mudou depois da captura. Gere a peça de novo com npm run export:static.`)
  }
  return own
    .replace(/^[ \t]*\/\*@base-theme:(\w+)\*\/[ \t]*$/gm, (_, h: string) => themes.get(h) ?? missing(h))
    .replace(/\/\*@base:(\w+)\*\//g, (_, h: string) => byHash.get(h) ?? missing(h))
}

/** Hashes que o CSS de uma peça pede da base (para conferir se a base ainda serve). */
export function baseRefs(own: string): string[] {
  return [...own.matchAll(/\/\*@base(?:-theme)?:(\w+)\*\//g)].map((m) => m[1])
}
