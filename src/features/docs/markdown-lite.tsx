import type { ReactNode } from 'react'

/** `code`, **bold** and [text](address) inside one line. Links show only their text (the documents point at repository files). */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\[[^\]]+\]\([^)]+\))/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const t = m[0]
    if (t.startsWith('`')) out.push(<code key={k++} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em] text-fg">{t.slice(1, -1)}</code>)
    else if (t.startsWith('**')) out.push(<strong key={k++} className="font-semibold text-fg">{t.slice(2, -2)}</strong>)
    else out.push(<span key={k++} className="text-primary-emphasis">{t.slice(1, t.indexOf(']'))}</span>)
    last = m.index + t.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/**
 * Small Markdown reader for the project's own documents: headings, paragraphs, lists,
 * quotes, code blocks and tables (tables are kept as aligned text so nothing is lost).
 * It is not a full parser, and does not run any HTML from the file.
 */
export function MarkdownLite({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let i = 0
  let key = 0
  while (i < lines.length) {
    const line = lines[i]!
    if (line.startsWith('```')) {
      const code: string[] = []
      i++
      while (i < lines.length && !lines[i]!.startsWith('```')) code.push(lines[i++]!)
      i++
      blocks.push(<pre key={key++} className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-3 font-mono text-xs leading-relaxed text-fg" tabIndex={0}>{code.join('\n')}</pre>)
    } else if (/^#{1,6}\s/.test(line)) {
      const level = line.match(/^#+/)![0].length
      const text = line.replace(/^#+\s+/, '')
      const cls = level === 1 ? 'mt-2 text-2xl font-semibold text-fg' : level === 2 ? 'mt-6 text-xl font-semibold text-fg' : 'mt-4 text-base font-semibold text-fg'
      blocks.push(level === 1 ? <h2 key={key++} className={cls}>{inline(text)}</h2> : level === 2 ? <h3 key={key++} className={cls}>{inline(text)}</h3> : <h4 key={key++} className={cls}>{inline(text)}</h4>)
      i++
    } else if (/^\s*([-*+]|\d+\.)\s/.test(line)) {
      const ordered = /^\s*\d+\./.test(line)
      const items: string[] = []
      while (i < lines.length && /^\s*([-*+]|\d+\.)\s/.test(lines[i]!)) items.push(lines[i++]!.replace(/^\s*([-*+]|\d+\.)\s+/, ''))
      const li = items.map((t, n) => <li key={n}>{inline(t)}</li>)
      blocks.push(ordered ? <ol key={key++} className="list-decimal space-y-1 pl-6 text-sm text-fg-muted">{li}</ol> : <ul key={key++} className="list-disc space-y-1 pl-6 text-sm text-fg-muted">{li}</ul>)
    } else if (line.startsWith('>')) {
      const q: string[] = []
      while (i < lines.length && lines[i]!.startsWith('>')) q.push(lines[i++]!.replace(/^>\s?/, ''))
      blocks.push(<blockquote key={key++} className="border-l-2 border-primary/50 pl-4 text-sm text-fg-muted">{inline(q.join(' '))}</blockquote>)
    } else if (line.startsWith('|')) {
      const t: string[] = []
      while (i < lines.length && lines[i]!.startsWith('|')) t.push(lines[i++]!)
      blocks.push(<pre key={key++} className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-3 font-mono text-xs leading-relaxed text-fg-muted" tabIndex={0}>{t.join('\n')}</pre>)
    } else if (!line.trim() || /^-{3,}$/.test(line.trim())) {
      i++
    } else {
      const p: string[] = []
      while (i < lines.length && lines[i]!.trim() && !/^(```|#|>|\||\s*([-*+]|\d+\.)\s)/.test(lines[i]!)) p.push(lines[i++]!.trim())
      blocks.push(<p key={key++} className="text-sm leading-relaxed text-fg-muted">{inline(p.join(' '))}</p>)
    }
  }
  return <div className="flex flex-col gap-3">{blocks}</div>
}
