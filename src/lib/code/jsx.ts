/**
 * Serialises props into a JSX usage snippet. Props equal to their defaults
 * are omitted so the snippet shows only what the user changed.
 */
export type JsxValue = string | number | boolean | null | undefined | JsxRaw | unknown[] | Record<string, unknown>

/** Marks a value to be emitted verbatim inside braces, e.g. raw('() => {}'). */
export interface JsxRaw {
  __raw: string
}
export const raw = (code: string): JsxRaw => ({ __raw: code })

function isRaw(v: unknown): v is JsxRaw {
  return typeof v === 'object' && v !== null && '__raw' in v
}

function formatValue(value: JsxValue): string | null {
  if (value === undefined || value === null) return null
  if (isRaw(value)) return `{${value.__raw}}`
  if (typeof value === 'string') return /["{}]/.test(value) ? `{${JSON.stringify(value)}}` : `"${value}"`
  if (typeof value === 'number') return `{${value}}`
  if (typeof value === 'boolean') return value ? '' : '{false}'
  return `{${JSON.stringify(value)}}`
}

export interface JsxOptions {
  defaults?: Record<string, unknown>
  children?: string
  /** Force one prop per line. Auto when the tag gets long. */
  multiline?: boolean
  indent?: string
}

export function jsx(tag: string, props: Record<string, JsxValue>, options: JsxOptions = {}): string {
  const { defaults = {}, children, indent = '' } = options
  const attrs: string[] = []
  for (const [key, value] of Object.entries(props)) {
    if (key in defaults && JSON.stringify(defaults[key]) === JSON.stringify(value)) continue
    if (value === false && !(key in defaults)) continue
    const formatted = formatValue(value)
    if (formatted === null) continue
    attrs.push(formatted === '' ? key : `${key}=${formatted}`)
  }
  const oneLine = `<${tag}${attrs.length ? ' ' + attrs.join(' ') : ''}`
  const multiline = options.multiline ?? oneLine.length > 72
  const open = multiline && attrs.length > 1 ? `<${tag}\n${attrs.map((a) => `${indent}  ${a}`).join('\n')}\n${indent}` : oneLine
  if (children === undefined || children === '') return `${open}${multiline && attrs.length > 1 ? '' : ' '}/>`
  const inner = children.includes('\n') ? `\n${children.replace(/^/gm, `${indent}  `)}\n${indent}` : children
  return `${open}>${inner}</${tag}>`
}

export function importLine(names: string[], from: string): string {
  return `import { ${names.join(', ')} } from '${from}'`
}
