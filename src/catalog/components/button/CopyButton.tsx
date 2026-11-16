import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface CopyButtonProps {
  /** Text to copy, or a function that returns it at click time. */
  value: string | (() => string)
  label?: string
  /** Show the label next to the icon. */
  showLabel?: boolean
  size?: 'sm' | 'md'
  variant?: 'ghost' | 'secondary'
  onCopied?: (ok: boolean) => void
  className?: string
}

type Status = 'idle' | 'copied' | 'failed'

export function CopyButton({
  value,
  label = 'Copiar',
  showLabel = false,
  size = 'md',
  variant = 'ghost',
  onCopied,
  className,
}: CopyButtonProps) {
  const [status, setStatus] = useState<Status>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    const text = typeof value === 'function' ? value() : value
    let ok = true
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      ok = false
    }
    setStatus(ok ? 'copied' : 'failed')
    onCopied?.(ok)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), 1600)
  }

  const Icon = status === 'copied' ? Tick02Icon : status === 'failed' ? Cancel01Icon : Copy01Icon
  const text = status === 'copied' ? 'Copiado' : status === 'failed' ? 'Falhou' : label

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={showLabel ? undefined : label}
      className={cx(
        'inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors duration-150',
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
        size === 'sm' ? 'h-control-sm text-xs' : 'h-control-md text-sm',
        showLabel ? (size === 'sm' ? 'px-2' : 'px-2.5') : size === 'sm' ? 'w-control-sm' : 'w-control-md',
        variant === 'ghost'
          ? 'text-fg-muted hover:bg-muted hover:text-fg'
          : 'border border-border bg-secondary text-secondary-fg hover:bg-secondary-hover',
        status === 'copied' && 'text-success!',
        status === 'failed' && 'text-error!',
        className,
      )}
    >
      <span className="relative grid size-3.5 place-items-center">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={status}
            initial={{ opacity: 0, scale: 0.6, filter: 'blur(2px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.6, filter: 'blur(2px)' }}
            transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
            className="absolute inset-0 grid place-items-center"
          >
            <HugeiconsIcon icon={Icon} className="size-3.5" aria-hidden />
          </motion.span>
        </AnimatePresence>
      </span>
      {showLabel && <span>{text}</span>}
      <span className="sr-only" aria-live="polite">
        {status === 'copied' ? 'Copiado para a área de transferência' : status === 'failed' ? 'Não foi possível copiar' : ''}
      </span>
    </button>
  )
}
