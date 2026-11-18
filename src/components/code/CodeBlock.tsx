import { memo, useMemo } from 'react'
import { highlightLines, type CodeLanguage, type Token } from '~/lib/code/highlighter'
import { cn } from '~/lib/utils'

interface CodeBlockProps {
  code: string
  language: CodeLanguage
  lineNumbers?: boolean
  /** Break long lines instead of scrolling sideways (default). */
  wrap?: boolean
  className?: string
  /** Max height before scrolling (CSS length). */
  maxHeight?: string
  /**
   * Names the code area (e.g. "Código de Button.tsx") and puts it in the Tab
   * order, so the arrow keys can scroll it. Pass it when the block can scroll.
   */
  label?: string
}

/** Columns of leading whitespace (tabs count as the 2-column tab size). */
function indentOf(tokens: Token[]) {
  const text = tokens.map((t) => t.text).join('')
  const lead = /^[ \t]*/.exec(text)?.[0] ?? ''
  return [...lead].reduce((n, ch) => n + (ch === '\t' ? 2 : 1), 0)
}

/** Static, syntax-highlighted code. Rendered on the server as well. */
export const CodeBlock = memo(function CodeBlock({
  code,
  language,
  lineNumbers = true,
  wrap = true,
  className,
  maxHeight,
  label,
}: CodeBlockProps) {
  const lines = useMemo(() => highlightLines(code.replace(/\n$/, ''), language), [code, language])
  const gutter = String(lines.length).length

  return (
    <div
      className={cn(
        wrap ? 'overflow-x-hidden overflow-y-auto' : 'overflow-auto',
        label && 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
        className,
      )}
      style={{ maxHeight }}
      {...(label ? { tabIndex: 0, role: 'region', 'aria-label': label } : {})}
    >
      <pre translate="no" className={cn('code-surface m-0 py-3', wrap ? 'whitespace-pre-wrap' : 'w-max min-w-full')}>
        <code className="block">
          {lines.map((tokens, i) => {
            // A wrapped line continues under its own indentation (plus two columns),
            // so the structure of the code stays readable. Capped for narrow screens.
            const hang = wrap ? Math.min(indentOf(tokens), 16) + 2 : 0
            return (
              <span key={i} className="flex px-4 hover:bg-muted/40">
                {lineNumbers && (
                  <span
                    aria-hidden
                    className="mr-4 shrink-0 text-right text-fg-disabled select-none"
                    style={{ width: `${gutter}ch` }}
                  >
                    {i + 1}
                  </span>
                )}
                <span
                  className={cn('min-w-0 flex-1', wrap && '[overflow-wrap:anywhere]')}
                  style={wrap ? { paddingLeft: `${hang}ch`, textIndent: `-${hang}ch` } : undefined}
                >
                  {tokens.length === 0 ? '​' : tokens.map((tk, j) => (tk.cls ? <span key={j} className={tk.cls}>{tk.text}</span> : tk.text))}
                </span>
              </span>
            )
          })}
        </code>
      </pre>
    </div>
  )
})
