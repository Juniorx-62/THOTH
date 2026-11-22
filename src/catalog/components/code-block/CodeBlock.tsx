import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type CodeLanguage = 'tsx' | 'ts' | 'jsx' | 'js' | 'html' | 'css' | 'json' | 'bash' | 'py' | 'text'

export interface CodeFile {
  /** Shown in the tab or the title bar, e.g. "App.tsx". */
  name: string
  code: string
  /** Defaults to the file extension. */
  language?: CodeLanguage
  /** Lines to highlight, counting from 1: "3-5, 8" or [3, 4, 5, 8]. */
  highlight?: string | number[]
}

export interface CodeBlockProps {
  /** One file, or several shown as tabs. */
  files: CodeFile[]
  /** Title bar text when there is a single file; defaults to its name. */
  title?: string
  showLineNumbers?: boolean
  /** Long lines wrap under their own indentation instead of scrolling sideways. */
  wrap?: boolean
  /** Three dots on the left of the title bar, like a window. */
  windowDots?: boolean
  /** Height of the code area before it scrolls (px or any CSS length). */
  maxHeight?: number | string
  /** Name of the file selected at first. */
  defaultFile?: string
  className?: string
}

/* ---------------------------------------------------------------------- */
/* A tiny tokenizer: good enough to colour JS/TS (with JSX), HTML, CSS,    */
/* JSON, Python and shell snippets. It never changes the text, only splits it.     */
/* ---------------------------------------------------------------------- */

type Kind = 'plain' | 'keyword' | 'string' | 'number' | 'comment' | 'function' | 'type' | 'tag' | 'attr' | 'property' | 'punct' | 'operator'
type Token = [Kind, string]

/* Colours come from --syntax-* tokens when the theme has them, else from the base palette. */
const colors: Record<Exclude<Kind, 'plain'>, CSSProperties> = {
  keyword: { color: 'var(--syntax-keyword, var(--color-primary-emphasis))' },
  string: { color: 'var(--syntax-string, var(--color-accent))' },
  number: { color: 'var(--syntax-number, var(--color-info))' },
  comment: { color: 'var(--syntax-comment, var(--color-fg-subtle))', fontStyle: 'italic' },
  function: { color: 'var(--syntax-function, var(--color-fg))' },
  type: { color: 'var(--syntax-type, var(--color-success))' },
  tag: { color: 'var(--syntax-tag, var(--color-primary-emphasis))' },
  attr: { color: 'var(--syntax-property, var(--color-chart-3))' },
  property: { color: 'var(--syntax-property, var(--color-chart-3))' },
  punct: { color: 'var(--syntax-punctuation, var(--color-fg-subtle))' },
  operator: { color: 'var(--syntax-operator, var(--color-fg-muted))' },
}

const RE = {
  space: /\s+/y,
  lineComment: /\/\/[^\n]*/y,
  blockComment: /\/\*[\s\S]*?(?:\*\/|$)/y,
  string: /'(?:\\.|[^'\\\n])*'?|"(?:\\.|[^"\\\n])*"?/y,
  template: /`(?:\\[\s\S]|[^\\`])*`?/y,
  number: /(?:0[xX][\da-fA-F_]+|(?:\d[\d_]*(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?n?)(?![\w$])/y,
  ident: /[A-Za-z_$][\w$]*/y,
  operator: /=>|\.\.\.|\?\?=?|\?\.|\*\*=?|===|!==|==|!=|<=|>=|&&=?|\|\|=?|[+\-*/%&|^]=?|[=!<>?:~]/y,
  tagName: /[A-Za-z_][\w:.-]*/y,
  closeTag: /<\/\s*[A-Za-z_]?[\w:.-]*\s*>/y,
}

const KEYWORDS = new Set(
  'import export from default const let var function return if else for while do switch case break continue new class extends interface type enum implements async await try catch finally throw typeof instanceof in of as void delete yield static public private protected readonly declare keyof satisfies this super'.split(' '),
)
const LITERALS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity'])
/** Keywords that can also be object keys ({ type: 'x' }, { default: 1 }). */
const SOFT_KEYWORDS = new Set(['type', 'as', 'of', 'from', 'default', 'readonly', 'declare', 'keyof', 'satisfies', 'static', 'public', 'private', 'protected', 'async'])

function createScanner(src: string) {
  const out: Token[] = []
  let pos = 0
  return {
    get pos() {
      return pos
    },
    get done() {
      return pos >= src.length
    },
    char: (offset = 0) => src[pos + offset] ?? '',
    match(re: RegExp) {
      re.lastIndex = pos
      const m = re.exec(src)
      return m && m[0] ? m[0] : null
    },
    emit(kind: Kind, text: string) {
      if (!text) return
      pos += text.length
      const last = out[out.length - 1]
      if (last && last[0] === kind && (kind === 'plain' || kind === 'punct')) last[1] += text
      else out.push([kind, text])
    },
    /** Appends tokens made by another tokenizer for the next `length` characters. */
    embed(tokens: Token[], length: number) {
      out.push(...tokens)
      pos += length
    },
    /** Next non-space character at or after `from`. */
    peekAfter(from: number) {
      let k = from
      while (k < src.length && (src[k] === ' ' || src[k] === '\t')) k++
      return src[k] ?? ''
    },
    /** True when only spaces sit between the last line break and the cursor. */
    atLineStart() {
      let k = pos - 1
      while (k >= 0 && (src[k] === ' ' || src[k] === '\t')) k--
      return k < 0 || src[k] === '\n'
    },
    tokens: out,
  }
}

function tokenizeJs(src: string, jsx: boolean): Token[] {
  const s = createScanner(src)
  const stack: Array<'tag' | 'children' | 'brace'> = []
  let prev: Token | null = null
  const emit = (kind: Kind, text: string) => {
    s.emit(kind, text)
    if (kind !== 'comment' && text.trim()) prev = [kind, text]
  }
  // `<` starts JSX only where an expression can start: after `(`, `=`, `return`…
  const jsxAllowed = () =>
    !prev || prev[0] === 'keyword' || (prev[0] === 'operator' && prev[1] !== '?.') || (prev[0] === 'punct' && /[([{,;:]$/.test(prev[1]))
  let m: string | null
  while (!s.done) {
    const ctx = stack[stack.length - 1]
    if (ctx === 'children') {
      if ((m = s.match(RE.closeTag))) {
        const name = m.slice(2, -1).trim()
        emit('punct', m.slice(0, m.indexOf(name || '>')))
        if (name) emit('tag', name)
        emit('punct', m.slice(m.lastIndexOf(name || '>') + (name ? name.length : 0)))
        stack.pop()
      } else if (s.char() === '<' && /[A-Za-z>]/.test(s.char(1))) {
        emit('punct', '<')
        if (s.char() === '>') {
          emit('punct', '>')
          stack.push('children')
        } else {
          emit('tag', s.match(RE.tagName) ?? '')
          stack.push('tag')
        }
      } else if (s.char() === '{') {
        emit('punct', '{')
        stack.push('brace')
      } else emit('plain', s.match(/[^<{]+/y) ?? s.char())
      continue
    }
    if (ctx === 'tag') {
      if ((m = s.match(/\/>/y))) {
        emit('punct', m)
        stack.pop()
      } else if (s.char() === '>') {
        emit('punct', '>')
        stack.pop()
        stack.push('children')
      } else if ((m = s.match(RE.space))) emit('plain', m)
      else if ((m = s.match(RE.tagName))) emit('attr', m)
      else if ((m = s.match(RE.string))) emit('string', m)
      else if (s.char() === '{') {
        emit('punct', '{')
        stack.push('brace')
      } else {
        // `<T,>(x) =>` and other generics are not JSX after all.
        if (/[,();]/.test(s.char())) stack.pop()
        emit(s.char() === '=' ? 'operator' : 'punct', s.char())
      }
      continue
    }
    if ((m = s.match(RE.space))) emit('plain', m)
    else if ((m = s.match(RE.lineComment) ?? s.match(RE.blockComment))) emit('comment', m)
    else if ((m = s.match(RE.string) ?? s.match(RE.template))) emit('string', m)
    else if (ctx === 'brace' && (s.char() === '{' || s.char() === '}')) {
      if (s.char() === '{') stack.push('brace')
      else stack.pop()
      emit('punct', s.char())
    } else if (jsx && s.char() === '<' && /[A-Za-z>]/.test(s.char(1)) && jsxAllowed()) {
      emit('punct', '<')
      if (s.char() === '>') {
        emit('punct', '>')
        stack.push('children')
      } else {
        emit('tag', s.match(RE.tagName) ?? '')
        stack.push('tag')
      }
    } else if ((m = s.match(RE.number))) emit('number', m)
    else if ((m = s.match(RE.ident))) {
      const next = s.peekAfter(s.pos + m.length)
      const word = m
      const p = prev as Token | null
      const afterDot = p !== null && p[1].endsWith('.') && p[1] !== '...'
      // Object keys and interface members ({ style: …}, `label: string`), not `(value: number)`.
      const isKey =
        next === ':' &&
        (!KEYWORDS.has(word) || SOFT_KEYWORDS.has(word)) &&
        (s.atLineStart() || (p !== null && p[0] === 'punct' && /[{,;]$/.test(p[1])))
      let kind: Kind = 'plain'
      if (LITERALS.has(word)) kind = 'number'
      else if (afterDot) kind = next === '(' ? 'function' : 'property'
      else if (isKey) kind = 'property'
      else if (KEYWORDS.has(word)) kind = 'keyword'
      else if (next === '(') kind = 'function'
      else if (/^[A-Z]/.test(word)) kind = 'type'
      emit(kind, word)
    } else if ((m = s.match(RE.operator))) emit('operator', m)
    else emit('punct', s.char())
  }
  return s.tokens
}

function tokenizeCss(src: string): Token[] {
  const s = createScanner(src)
  const stack: Array<'rules' | 'decls'> = ['rules']
  let prelude = ''
  let expectProperty = false
  let m: string | null
  while (!s.done) {
    const ctx = stack[stack.length - 1] ?? 'rules'
    if ((m = s.match(RE.space))) s.emit('plain', m)
    else if ((m = s.match(RE.blockComment))) s.emit('comment', m)
    else if ((m = s.match(RE.string))) s.emit('string', m)
    else if (s.char() === '{') {
      // @media, @supports… hold rules; everything else holds declarations.
      stack.push(ctx === 'rules' && /^@(media|supports|layer|container|document|scope)/.test(prelude) ? 'rules' : 'decls')
      prelude = ''
      expectProperty = true
      s.emit('punct', '{')
    } else if (s.char() === '}') {
      stack.pop()
      expectProperty = true
      s.emit('punct', '}')
    } else if (ctx === 'rules') {
      if ((m = s.match(/@[\w-]+/y))) {
        prelude = m
        s.emit('keyword', m)
      } else if (prelude.startsWith('@')) {
        // Inside an at-rule prelude: (min-width: 640px)
        if ((m = s.match(/-?(?:\d+\.?\d*|\.\d+)(?:%|[a-zA-Z]+)?/y))) s.emit('number', m)
        else if ((m = s.match(/[\w-]+/y))) s.emit(s.peekAfter(s.pos + m.length) === ':' ? 'property' : 'plain', m)
        else s.emit('punct', s.char())
      } else if ((m = s.match(/[.#][\w-]+/y))) s.emit('type', m)
      else if ((m = s.match(/::?[\w-]+/y))) s.emit('keyword', m)
      else if ((m = s.match(/[\w-]+/y))) s.emit('tag', m)
      else s.emit('punct', s.char())
      if (s.char(-1) === ';') prelude = ''
    } else {
      if (expectProperty && (m = s.match(/-{0,2}[A-Za-z_][\w-]*/y)) && s.peekAfter(s.pos + m.length) === ':') {
        s.emit('property', m)
        expectProperty = false
      } else if ((m = s.match(/!important/y))) s.emit('keyword', m)
      else if ((m = s.match(/#[\da-fA-F]{3,8}(?![\w-])/y))) s.emit('number', m)
      else if ((m = s.match(/-?(?:\d+\.?\d*|\.\d+)(?:%|[a-zA-Z]+)?/y))) s.emit('number', m)
      else if ((m = s.match(/[\w-]+(?=\()/y))) s.emit('function', m)
      else if ((m = s.match(/--[\w-]+/y))) s.emit('plain', m)
      else if ((m = s.match(/[\w-]+/y))) s.emit('number', m)
      else {
        if (s.char() === ';') expectProperty = true
        s.emit('punct', s.char())
      }
    }
  }
  return s.tokens
}

function tokenizeHtml(src: string): Token[] {
  const s = createScanner(src)
  let m: string | null
  while (!s.done) {
    if ((m = s.match(/<!--[\s\S]*?(?:-->|$)/y))) s.emit('comment', m)
    else if ((m = s.match(/<!doctype[^>]*>/iy))) s.emit('keyword', m)
    else if ((m = s.match(/<\/?(?=[A-Za-z])/y))) {
      const opening = m === '<'
      s.emit('punct', m)
      const name = s.match(/[A-Za-z][\w:-]*/y) ?? ''
      s.emit('tag', name)
      while (!s.done && s.char() !== '>' && !(s.char() === '/' && s.char(1) === '>')) {
        if ((m = s.match(RE.space))) s.emit('plain', m)
        else if ((m = s.match(RE.string))) s.emit('string', m)
        else if (s.char() === '=') {
          s.emit('operator', '=')
          if ((m = s.match(/[^\s"'=<>`]+/y))) s.emit('string', m)
        } else if ((m = s.match(/[^\s"'>/=]+/y))) s.emit('attr', m)
        else s.emit('punct', s.char())
      }
      const end = s.match(/\/?>/y)
      if (end) s.emit('punct', end)
      // The insides of <script> and <style> get their own colours.
      const lower = name.toLowerCase()
      if (opening && end === '>' && (lower === 'script' || lower === 'style')) {
        const close = src.toLowerCase().indexOf(`</${lower}`, s.pos)
        const inner = src.slice(s.pos, close === -1 ? src.length : close)
        if (inner) s.embed(lower === 'script' ? tokenizeJs(inner, false) : tokenizeCss(inner), inner.length)
      }
    } else if ((m = s.match(/&#?\w+;/y))) s.emit('number', m)
    else s.emit('plain', s.match(/[^<&]+/y) ?? s.char())
  }
  return s.tokens
}

function tokenizeJson(src: string): Token[] {
  const s = createScanner(src)
  let m: string | null
  while (!s.done) {
    if ((m = s.match(RE.space))) s.emit('plain', m)
    else if ((m = s.match(RE.string))) s.emit(s.peekAfter(s.pos + m.length) === ':' ? 'property' : 'string', m)
    else if ((m = s.match(RE.number) ?? s.match(/-/y))) s.emit('number', m)
    else if ((m = s.match(/true|false|null/y))) s.emit('keyword', m)
    else s.emit('punct', s.char())
  }
  return s.tokens
}

function tokenizeBash(src: string): Token[] {
  const s = createScanner(src)
  let command = true
  let m: string | null
  while (!s.done) {
    if ((m = s.match(/[ \t]+/y))) s.emit('plain', m)
    else if ((m = s.match(/\n/y))) {
      s.emit('plain', m)
      command = true
    } else if ((m = s.match(/#[^\n]*/y))) s.emit('comment', m)
    else if ((m = s.match(RE.string))) s.emit('string', m)
    else if ((m = s.match(/\$\{?[\w@#?*!-]+\}?/y))) s.emit('property', m)
    else if ((m = s.match(/&&|\|\||[|;&]/y))) {
      s.emit('operator', m)
      command = true
    } else if ((m = s.match(/--?[\w-]+(?:=\S*)?/y))) s.emit('attr', m)
    else if ((m = s.match(/[^\s'"|;&#$]+/y))) {
      s.emit(command ? 'function' : 'plain', m)
      command = false
    } else s.emit('plain', s.char())
  }
  return s.tokens
}

const PY_KEYWORDS = new Set(
  'and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'.split(' '),
)
const PY_LITERALS = new Set(['True', 'False', 'None'])

function tokenizePython(src: string): Token[] {
  const s = createScanner(src)
  let after: '' | 'def' | 'class' = ''
  let m: string | null
  while (!s.done) {
    if ((m = s.match(RE.space))) s.emit('plain', m)
    else if ((m = s.match(/#[^\n]*/y))) s.emit('comment', m)
    else if ((m = s.match(/[rRbBuUfF]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$))/y))) s.emit('string', m)
    else if ((m = s.match(/[rRbBuUfF]{0,2}(?:'(?:\\.|[^'\\\n])*'?|"(?:\\.|[^"\\\n])*"?)/y))) s.emit('string', m)
    else if ((m = s.match(/@[A-Za-z_][\w.]*/y))) s.emit('attr', m)
    else if ((m = s.match(RE.number))) s.emit('number', m)
    else if ((m = s.match(/[A-Za-z_]\w*/y))) {
      const next = s.peekAfter(s.pos + m.length)
      if (after === 'def') s.emit('function', m)
      else if (after === 'class') s.emit('type', m)
      else if (PY_KEYWORDS.has(m) || PY_LITERALS.has(m)) s.emit('keyword', m)
      else if (next === '(') s.emit(/^[A-Z]/.test(m) ? 'type' : 'function', m)
      else if (/^[A-Z][a-z]/.test(m)) s.emit('type', m)
      else s.emit('plain', m)
      after = m === 'def' ? 'def' : m === 'class' ? 'class' : ''
    } else if ((m = s.match(/\*\*=?|\/\/=?|->|:=|==|!=|<=|>=|[+\-*/%&|^<>=~]=?/y))) s.emit('operator', m)
    else s.emit('punct', s.char())
  }
  return s.tokens
}

function tokenize(code: string, lang: CodeLanguage): Token[] {
  if (lang === 'tsx' || lang === 'jsx') return tokenizeJs(code, true)
  if (lang === 'ts' || lang === 'js') return tokenizeJs(code, false)
  if (lang === 'css') return tokenizeCss(code)
  if (lang === 'html') return tokenizeHtml(code)
  if (lang === 'json') return tokenizeJson(code)
  if (lang === 'bash') return tokenizeBash(code)
  if (lang === 'py') return tokenizePython(code)
  return [['plain', code]]
}

/** Splits tokens at line breaks: one array of tokens per line. */
function toLines(tokens: Token[]): Token[][] {
  const lines: Token[][] = [[]]
  for (const [kind, text] of tokens) {
    text.split('\n').forEach((part, i) => {
      if (i > 0) lines.push([])
      if (part) lines[lines.length - 1].push([kind, part])
    })
  }
  return lines
}

const extensions: Record<string, CodeLanguage> = {
  tsx: 'tsx', ts: 'ts', mts: 'ts', jsx: 'jsx', js: 'js', mjs: 'js', cjs: 'js', html: 'html', htm: 'html', css: 'css', json: 'json', sh: 'bash', bash: 'bash', py: 'py', pyw: 'py',
}
const languageOf = (name: string): CodeLanguage => extensions[name.split('.').pop()?.toLowerCase() ?? ''] ?? 'text'

const languageLabel: Record<CodeLanguage, string> = {
  tsx: 'TSX', ts: 'TypeScript', jsx: 'JSX', js: 'JavaScript', html: 'HTML', css: 'CSS', json: 'JSON', bash: 'Terminal', py: 'Python', text: 'Texto',
}

/** "3-5, 8" → {3, 4, 5, 8} */
function parseLines(spec: string | number[] | undefined) {
  const set = new Set<number>()
  if (Array.isArray(spec)) spec.forEach((n) => set.add(n))
  else if (spec)
    for (const part of spec.split(',')) {
      const [a, b] = part.split('-').map((x) => Number.parseInt(x.trim(), 10))
      if (Number.isNaN(a)) continue
      for (let n = a; n <= (Number.isNaN(b ?? Number.NaN) ? a : b); n++) set.add(n)
    }
  return set
}

/** Columns of leading whitespace (a tab counts as 2). */
const indentOf = (line: Token[]) => {
  const lead = /^[ \t]*/.exec(line.map((t) => t[1]).join(''))?.[0] ?? ''
  return [...lead].reduce((n, ch) => n + (ch === '\t' ? 2 : 1), 0)
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older browsers and pages without HTTPS: fall back to a hidden textarea.
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    document.body.append(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

/**
 * Code with a title bar, file tabs, line numbers, highlighted lines and a
 * copy button. Long lines wrap under their own indentation (hanging indent),
 * so the page never scrolls sideways on a phone.
 */
export function CodeBlock({ files, title, showLineNumbers = true, wrap = true, windowDots = true, maxHeight, defaultFile, className }: CodeBlockProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [index, setIndex] = useState(() => Math.max(0, files.findIndex((f) => f.name === defaultFile)))
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const tabsRef = useRef<HTMLDivElement>(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const active = Math.min(index, Math.max(0, files.length - 1))
  const file = files[active] ?? { name: '', code: '' }
  const lang = file.language ?? languageOf(file.name)
  const code = file.code.replace(/\n$/, '')
  const lines = useMemo(() => toLines(tokenize(code, lang)), [code, lang])
  const marked = useMemo(() => parseLines(file.highlight), [file.highlight])
  const gutter = String(lines.length).length
  const tabbed = files.length > 1

  const copy = async () => {
    const ok = await copyText(code)
    setStatus(ok ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), 1800)
  }

  const select = (i: number) => {
    const next = (i + files.length) % files.length
    setIndex(next)
    tabsRef.current?.querySelector<HTMLElement>(`[data-file="${next}"]`)?.focus()
  }
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') select(active + 1)
    else if (e.key === 'ArrowLeft') select(active - 1)
    else if (e.key === 'Home') select(0)
    else if (e.key === 'End') select(files.length - 1)
    else return
    e.preventDefault()
  }

  const CopyIcon = status === 'copied' ? Tick02Icon : status === 'failed' ? Cancel01Icon : Copy01Icon

  return (
    <div className={cx('@container flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xs', className)}>
      <div className="flex h-10 shrink-0 items-center gap-3 border-b border-border bg-background-subtle pr-1.5 pl-3">
        {windowDots && (
          <span aria-hidden className="flex shrink-0 gap-1.5">
            <span className="size-2.5 rounded-full bg-border-strong" />
            <span className="size-2.5 rounded-full bg-border-strong" />
            <span className="size-2.5 rounded-full bg-border-strong" />
          </span>
        )}
        {tabbed ? (
          <div ref={tabsRef} role="tablist" aria-label="Arquivos" className="-mb-px flex min-w-0 flex-1 self-stretch overflow-x-auto [scrollbar-width:none]">
            {files.map((f, i) => (
              <button
                key={f.name}
                type="button"
                role="tab"
                id={`${uid}-tab-${i}`}
                data-file={i}
                aria-selected={i === active}
                aria-controls={`${uid}-panel`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setIndex(i)}
                onKeyDown={onTabKey}
                className={cx(
                  'relative shrink-0 border-b-2 px-2.5 font-mono text-xs whitespace-nowrap transition-colors outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring',
                  i === active ? 'border-fg text-fg' : 'border-transparent text-fg-muted hover:text-fg',
                )}
              >
                {f.name}
              </button>
            ))}
          </div>
        ) : (
          <span className="min-w-0 flex-1 truncate font-mono text-xs text-fg-muted">{title ?? file.name}</span>
        )}
        <span className="hidden shrink-0 text-2xs text-fg-subtle @md:inline">{languageLabel[lang]}</span>
        <button
          type="button"
          onClick={copy}
          className={cx(
            'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring',
            status === 'copied' ? 'text-success' : status === 'failed' ? 'text-error' : 'text-fg-muted hover:bg-muted hover:text-fg',
          )}
        >
          <HugeiconsIcon icon={CopyIcon} aria-hidden className="size-3.5" />
          <span className="sr-only @xs:not-sr-only">{status === 'copied' ? 'Copiado' : status === 'failed' ? 'Falhou' : 'Copiar'}</span>
        </button>
        <span className="sr-only" aria-live="polite">
          {status === 'copied' ? 'Código copiado para a área de transferência' : status === 'failed' ? 'Não foi possível copiar. Selecione o código e copie manualmente.' : ''}
        </span>
      </div>
      <div
        id={`${uid}-panel`}
        role={tabbed ? 'tabpanel' : 'region'}
        aria-labelledby={tabbed ? `${uid}-tab-${active}` : undefined}
        aria-label={tabbed ? undefined : `Código: ${title ?? file.name}`}
        tabIndex={0}
        className={cx('min-h-0 outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring', wrap ? 'overflow-x-hidden overflow-y-auto' : 'overflow-auto')}
        style={{ maxHeight }}
      >
        <pre translate="no" className={cx('m-0 py-3 font-mono text-xs leading-[1.7] [tab-size:2]', !wrap && 'w-max min-w-full')} style={{ color: 'var(--syntax-fg, var(--color-fg))' }}>
          <code className="block">
            {lines.map((tokens, i) => {
              const hl = marked.has(i + 1)
              // A wrapped line continues under its own indentation plus two columns.
              const hang = wrap ? Math.min(indentOf(tokens), 16) + 2 : 0
              return (
                <span key={i} className={cx('flex pr-4', hl ? 'bg-primary/12 shadow-[inset_2px_0_0_var(--color-primary)]' : undefined)}>
                  {showLineNumbers && (
                    <span aria-hidden className={cx('shrink-0 pr-4 pl-4 text-right select-none', hl ? 'text-fg' : 'text-fg-muted')} style={{ width: `calc(${gutter}ch + 2rem)` }}>
                      {i + 1}
                    </span>
                  )}
                  <span
                    className={cx('min-w-0 flex-1', !showLineNumbers && 'pl-4', wrap ? 'whitespace-pre-wrap [overflow-wrap:anywhere]' : 'whitespace-pre')}
                    style={wrap ? { paddingLeft: `calc(${hang}ch + ${showLineNumbers ? '0px' : '1rem'})`, textIndent: `-${hang}ch` } : undefined}
                  >
                    {tokens.length === 0
                      ? '​'
                      : tokens.map(([kind, text], j) =>
                          kind === 'plain' ? (
                            text
                          ) : (
                            <span key={j} style={colors[kind]}>
                              {text}
                            </span>
                          ),
                        )}
                  </span>
                </span>
              )
            })}
          </code>
        </pre>
      </div>
    </div>
  )
}
