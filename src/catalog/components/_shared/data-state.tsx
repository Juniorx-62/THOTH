import type { ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/** Os quatro estados de uma peça de dados: com dados (`ready`), carregando, vazia e com erro. */
export type DataStatus = 'ready' | 'loading' | 'empty' | 'error'

/**
 * O que aparece no lugar dos dados quando não há dados para mostrar. Ocupa a mesma altura da peça pronta,
 * para a página não pular quando o estado muda. Carregando e vazio avisam por `role="status"`; o erro,
 * por `role="alert"`, com um botão para tentar de novo quando há `onRetry`.
 */
export function DataState({
  status,
  height,
  label,
  emptyText = 'Ainda não há dados para mostrar.',
  errorText = 'Não foi possível carregar os dados.',
  onRetry,
  className,
}: {
  status: Exclude<DataStatus, 'ready'>
  height: number
  /** Nome da peça, lido por quem usa leitor de tela. */
  label: string
  emptyText?: ReactNode
  errorText?: ReactNode
  onRetry?: () => void
  className?: string
}) {
  if (status === 'loading') {
    return (
      <div role="status" aria-label={`Carregando: ${label}`} style={{ height }} className={cx('flex w-full items-end gap-2 rounded-lg border border-border bg-background-subtle p-4', className)}>
        {[48, 72, 40, 88, 60, 76].map((h, i) => (
          <span key={i} aria-hidden className="flex-1 animate-pulse rounded-md bg-muted" style={{ height: `${h}%`, animationDelay: `${i * 90}ms` }} />
        ))}
      </div>
    )
  }
  const error = status === 'error'
  return (
    <div
      role={error ? 'alert' : 'status'}
      style={{ height }}
      className={cx('flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 text-center text-sm', error ? 'border-error/50 text-error' : 'border-border-strong text-fg-muted', className)}
    >
      <span className="font-medium">{error ? errorText : emptyText}</span>
      {error && onRetry && (
        <button type="button" onClick={onRetry} className="inline-flex min-h-8 items-center rounded-md border border-border-strong px-3 text-fg hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-11">
          Tentar de novo
        </button>
      )}
    </div>
  )
}
