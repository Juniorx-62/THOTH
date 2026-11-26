import type { ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type GenerateStatus = 'idle' | 'generating' | 'done'

export interface GenerateButtonProps {
  status: GenerateStatus
  /** Starts the work (only fires while idle or done). */
  onGenerate: () => void
  /** Stops the work (only fires while generating). */
  onCancel?: () => void
  idleLabel?: string
  generatingLabel?: string
  doneLabel?: string
  /** What the result is called in the live message, e.g. "O resumo". */
  subject?: string
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  icon?: ReactNode
  className?: string
}

const sizes = { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4 text-sm', lg: 'h-12 px-5 text-base' }

const Sparkle = ({ spin }: { spin: boolean }) => (
  <svg viewBox="0 0 24 24" className={cx('size-4', spin && 'animate-pulse motion-reduce:animate-none')} fill="currentColor" aria-hidden>
    <path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM19 14l.9 2.6L22.5 17.5l-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9z" />
  </svg>
)

/**
 * Button for slow, AI-style work: idle → generating → done. While generating it stays
 * focused and turns into a Cancelar action; the state change is announced in a polite
 * live region. The button pulses only while generating, and stops with reduced motion.
 */
export function GenerateButton({
  status,
  onGenerate,
  onCancel,
  idleLabel = 'Gerar resumo',
  generatingLabel = 'Gerando…',
  doneLabel = 'Gerar de novo',
  subject = 'O resultado',
  size = 'md',
  disabled = false,
  icon,
  className,
}: GenerateButtonProps) {
  const generating = status === 'generating'
  const label = generating ? (onCancel ? 'Cancelar' : generatingLabel) : status === 'done' ? doneLabel : idleLabel
  return (
    <div className={cx('inline-flex flex-col gap-1.5', className)}>
      <button
        type="button"
        disabled={disabled}
        aria-busy={generating || undefined}
        onClick={generating ? onCancel : onGenerate}
        className={cx(
          'relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-lg font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 pointer-coarse:min-h-11',
          sizes[size],
          generating ? 'animate-pulse border border-border bg-muted text-fg motion-reduce:animate-none' : 'bg-primary text-primary-fg hover:bg-primary-hover',
        )}
      >
        <span className="relative inline-flex items-center gap-2">
          {icon ?? <Sparkle spin={generating} />}
          {label}
        </span>
      </button>
      <span aria-live="polite" className="sr-only">
        {generating ? `${generatingLabel}` : status === 'done' ? `${subject} está pronto.` : ''}
      </span>
    </div>
  )
}
