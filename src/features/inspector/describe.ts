/**
 * Readable names for elements of a live preview: labels, breadcrumbs, a CSS
 * selector for "Copiar CSS", roles and whether the text can be edited in place.
 */
import { accessibleName } from '~/features/library/a11y-check'

export type Inspectable = HTMLElement | SVGElement

export function isInspectable(node: unknown): node is Inspectable {
  return node instanceof HTMLElement || node instanceof SVGElement
}

export function tagOf(el: Element): string {
  return el.tagName.toLowerCase()
}

export function classesOf(el: Element): string[] {
  return (el.getAttribute('class') ?? '').split(/\s+/).filter(Boolean)
}

/** Ids made by React's useId (":r1:", "«r1»", "_R_5kj_") say nothing to people. */
export function readableId(el: Element): string {
  const id = el.id
  return id && !/[:«»\s]/.test(id) && !/^_|_r_|_R_/.test(id) ? id : ''
}

/** "h3", "button#salvar", "div.card": tag plus id and the first class. */
export function shortLabel(el: Element, classes = 1): string {
  const id = readableId(el) ? `#${readableId(el)}` : ''
  const cls = classesOf(el)
    .slice(0, classes)
    .map((c) => `.${c}`)
    .join('')
  return `${tagOf(el)}${id}${cls}`
}

export function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

/** Ancestors from the preview's top element down to `el` (inclusive). */
export function pathFrom(root: Element, el: Element): Element[] {
  const path: Element[] = []
  for (let n: Element | null = el; n && n !== root; n = n.parentElement) {
    path.unshift(n)
    if (!root.contains(n.parentElement)) return []
  }
  return path
}

// Tailwind utilities say little about what an element is, so selectors skip them.
const UTILITY =
  /^-?(?:p[xytrblse]?|m[xytrblse]?|w|h|size|min-w|min-h|max-w|max-h|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|right|bottom|left|start|end|z|order|col|row|grid|flex|basis|grow|shrink|items|justify|content|self|place|text|font|leading|tracking|whitespace|break|truncate|line-clamp|list|decoration|underline|overline|line-through|no-underline|uppercase|lowercase|capitalize|normal-case|italic|not-italic|antialiased|tabular|bg|from|via|to|border|rounded|outline|ring|shadow|opacity|mix|blur|brightness|contrast|grayscale|invert|saturate|sepia|backdrop|transition|duration|ease|delay|animate|transform|translate|scale|rotate|skew|origin|cursor|select|resize|scroll|snap|touch|will|appearance|accent|caret|pointer-events|fill|stroke|sr-only|not-sr-only|block|inline|hidden|contents|table|flow-root|absolute|relative|fixed|sticky|static|isolate|isolation|overflow|object|aspect|columns|box|float|clear|visible|invisible|collapse|divide|placeholder|inscription|surface|skeleton|still|cv|scrollbar|field-sizing|wrap|group|peer|container|dark|light|motion|reduced|sr|tabular-nums)(?:-|$)/

function isUtility(cls: string): boolean {
  return /[:[\]/!@.%()#&]/.test(cls) || UTILITY.test(cls)
}

function segment(el: Element): string {
  const tag = tagOf(el)
  if (readableId(el)) return `${tag}#${CSS.escape(readableId(el))}`
  const semantic = classesOf(el).find((c) => !isUtility(c))
  let s = semantic ? `${tag}.${CSS.escape(semantic)}` : tag
  const parent = el.parentElement
  if (parent) {
    const same = [...parent.children].filter((c) => c.tagName === el.tagName)
    if (same.length > 1) s += `:nth-of-type(${same.indexOf(el) + 1})`
  }
  return s
}

/**
 * A selector people can read: up to four levels from the preview root,
 * tag + id or a meaningful class, and :nth-of-type only where needed.
 * Example: "div > article > h3:nth-of-type(2)".
 */
export function readableSelector(root: Element | null, el: Element): string {
  const path = root ? pathFrom(root, el) : [el]
  const parts = (path.length ? path : [el]).slice(-4).map(segment)
  return parts.join(' > ')
}

const IMPLICIT: Record<string, string> = {
  article: 'article',
  aside: 'complementary',
  button: 'button',
  dialog: 'dialog',
  details: 'group',
  fieldset: 'group',
  figure: 'figure',
  form: 'form',
  hr: 'separator',
  li: 'listitem',
  main: 'main',
  menu: 'list',
  meter: 'meter',
  nav: 'navigation',
  ol: 'list',
  ul: 'list',
  option: 'option',
  output: 'status',
  p: 'paragraph',
  progress: 'progressbar',
  table: 'table',
  tbody: 'rowgroup',
  thead: 'rowgroup',
  tfoot: 'rowgroup',
  tr: 'row',
  td: 'cell',
  th: 'columnheader',
  textarea: 'textbox',
  blockquote: 'blockquote',
  code: 'code',
  strong: 'strong',
  em: 'emphasis',
  label: '',
  span: 'generic',
  div: 'generic',
}

/** Explicit role, or the one the HTML tag implies. */
export function roleOf(el: Element): string {
  const explicit = el.getAttribute('role')?.trim().split(/\s+/)[0]
  if (explicit) return explicit
  const tag = tagOf(el)
  if (/^h[1-6]$/.test(tag)) return 'heading'
  if (tag === 'a') return el.hasAttribute('href') ? 'link' : 'generic'
  if (tag === 'img') return el.getAttribute('alt') === '' ? 'presentation' : 'img'
  if (tag === 'svg') return el.getAttribute('aria-hidden') === 'true' ? 'presentation' : 'graphics-document'
  if (tag === 'section') return el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') ? 'region' : 'generic'
  if (tag === 'header') return el.closest('article, aside, main, nav, section') ? 'generic' : 'banner'
  if (tag === 'footer') return el.closest('article, aside, main, nav, section') ? 'generic' : 'contentinfo'
  if (tag === 'select') return (el as HTMLSelectElement).multiple || (el as HTMLSelectElement).size > 1 ? 'listbox' : 'combobox'
  if (tag === 'input') {
    const type = (el as HTMLInputElement).type
    if (['button', 'submit', 'reset', 'image'].includes(type)) return 'button'
    if (type === 'checkbox') return 'checkbox'
    if (type === 'radio') return 'radio'
    if (type === 'range') return 'slider'
    if (type === 'number') return 'spinbutton'
    if (type === 'search') return 'searchbox'
    if (type === 'hidden') return ''
    return 'textbox'
  }
  return IMPLICIT[tag] ?? 'generic'
}

const ROLE_PT: Record<string, string> = {
  button: 'botão',
  link: 'link',
  heading: 'título',
  img: 'imagem',
  presentation: 'decorativo',
  'graphics-document': 'desenho (SVG)',
  list: 'lista',
  listitem: 'item de lista',
  textbox: 'campo de texto',
  searchbox: 'campo de busca',
  checkbox: 'caixa de seleção',
  radio: 'botão de opção',
  slider: 'controle deslizante',
  spinbutton: 'campo numérico',
  combobox: 'lista de opções',
  listbox: 'lista de opções',
  option: 'opção',
  switch: 'interruptor',
  tab: 'aba',
  tablist: 'grupo de abas',
  tabpanel: 'painel de aba',
  dialog: 'diálogo',
  alertdialog: 'diálogo de alerta',
  alert: 'alerta',
  status: 'mensagem de status',
  menu: 'menu',
  menuitem: 'item de menu',
  navigation: 'navegação',
  region: 'região',
  main: 'conteúdo principal',
  banner: 'cabeçalho',
  contentinfo: 'rodapé',
  complementary: 'conteúdo complementar',
  article: 'artigo',
  form: 'formulário',
  group: 'grupo',
  table: 'tabela',
  row: 'linha',
  cell: 'célula',
  columnheader: 'cabeçalho de coluna',
  rowgroup: 'grupo de linhas',
  paragraph: 'parágrafo',
  separator: 'separador',
  progressbar: 'barra de progresso',
  meter: 'medidor',
  tooltip: 'dica',
  figure: 'figura',
  blockquote: 'citação',
  code: 'código',
  strong: 'destaque',
  emphasis: 'ênfase',
  generic: 'genérico, sem função',
}

/** "heading · título (nível 3)" */
export function describeRole(el: Element): string {
  const role = roleOf(el)
  if (!role) return 'nenhuma'
  const pt = ROLE_PT[role]
  const level = role === 'heading' ? el.getAttribute('aria-level') ?? (/^h([1-6])$/.exec(tagOf(el))?.[1] ?? '') : ''
  return `${role}${pt ? ` · ${pt}` : ''}${level ? ` (nível ${level})` : ''}`
}

export function nameOf(el: Element): string {
  try {
    return accessibleName(el).replace(/\s+/g, ' ').trim()
  } catch {
    return ''
  }
}

const NATIVE_FOCUSABLE = 'a[href], area[href], button, input:not([type="hidden"]), select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"])'

/** Reachable with the Tab key. */
export function isFocusable(el: Element): boolean {
  if ((el as HTMLButtonElement).disabled) return false
  if (el.closest('[inert]')) return false
  const attr = el.getAttribute('tabindex')
  if (attr !== null && attr.trim() !== '') return Number(attr) >= 0
  return el.matches(NATIVE_FOCUSABLE)
}

const NOT_TEXT = new Set(['input', 'textarea', 'select', 'img', 'video', 'audio', 'canvas', 'iframe', 'svg', 'br', 'hr', 'option'])

/** Text written directly in the element (not in its child elements). */
export function ownText(el: Element): string {
  return [...el.childNodes]
    .filter((n): n is Text => n.nodeType === Node.TEXT_NODE)
    .map((n) => n.data)
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * The text can be edited in place when it lives right in the element: child
 * elements may be icons, but not more text (that one is edited on its own).
 */
export function canEditText(el: Element): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false
  if (NOT_TEXT.has(tagOf(el))) return false
  if (!ownText(el)) return false
  return [...el.children].every((c) => !(c.textContent ?? '').trim())
}

export function hasText(el: Element): boolean {
  return !!(el.textContent ?? '').trim() || ['input', 'textarea', 'button', 'select'].includes(tagOf(el))
}

/* ------------------------------------------------------------------ */
/* Does a class exist in the app's CSS?                                */
/* ------------------------------------------------------------------ */

let selectorCache: { sheets: number; text: string } | null = null
const classCache = new Map<string, boolean>()

function allSelectors(): string {
  const sheets = document.styleSheets.length
  if (selectorCache && selectorCache.sheets === sheets) return selectorCache.text
  classCache.clear()
  const parts: string[] = []
  const walk = (rules: CSSRuleList) => {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) parts.push(rule.selectorText)
      const nested = (rule as CSSGroupingRule).cssRules
      if (nested && nested.length) walk(nested)
    }
  }
  for (const sheet of document.styleSheets) {
    try {
      walk(sheet.cssRules)
    } catch {
      /* cross-origin sheet: unreadable */
    }
  }
  selectorCache = { sheets, text: parts.join('\n') }
  return selectorCache.text
}

/**
 * True when some stylesheet has a rule for `.cls`. Tailwind only ships the
 * classes it found in the source, so a brand-new utility has no effect.
 */
export function classHasRules(cls: string): boolean {
  if (typeof document === 'undefined' || !cls) return false
  const text = allSelectors()
  const cached = classCache.get(cls)
  if (cached !== undefined) return cached
  const needle = `.${CSS.escape(cls)}`
  let found = false
  for (let i = text.indexOf(needle); i !== -1 && !found; i = text.indexOf(needle, i + 1)) {
    const next = text[i + needle.length]
    found = next === undefined || !/[\w\-\\]/.test(next)
  }
  classCache.set(cls, found)
  return found
}

/** Valid class tokens typed by the user ("shadow-lg  p-6" → ["shadow-lg", "p-6"]). */
export function parseClassInput(text: string): string[] {
  return text
    .split(/\s+/)
    .map((c) => c.replace(/^\./, '').trim())
    .filter((c) => c && !/["'<>]/.test(c))
}
