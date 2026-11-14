import { memo, useMemo } from 'react'
import { highlightLines, type CodeLanguage } from '~/lib/code/highlighter'
import { cn } from '~/lib/utils'

interface CodeBlockProps {
  code: string
  language: CodeLanguage
  lineNumbers?: boolean
  wrap?: boolean
  className?: string
  /** Max height before scrolling (CSS length). */
  maxHeight?: string
}

/** Static, syntax-highlighted code. Rendered on the server as well. */
export const CodeBlock = memo(function CodeBlock({
  code,
  language,
  lineNumbers = true,
  wrap = false,
  className,
  maxHeight,
}: CodeBlockProps) {
  const lines = useMemo(() => highlightLines(code.replace(/\n$/, ''), language), [code, language])
  const gutter = String(lines.length).length

  return (
    <div className={cn('overflow-auto', className)} style={{ maxHeight }}>
      <pre translate="no" className={cn('code-surface m-0 py-3', wrap ? 'whitespace-pre-wrap break-words' : 'w-max min-w-full')}>
        <code className="block">
          {lines.map((tokens, i) => (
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
              <span className="min-w-0 flex-1">
                {tokens.length === 0 ? '​' : tokens.map((tk, j) => (tk.cls ? <span key={j} className={tk.cls}>{tk.text}</span> : tk.text))}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
})
