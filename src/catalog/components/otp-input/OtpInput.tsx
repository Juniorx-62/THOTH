import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, LoaderCircleIcon, Tick02Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface OtpInputProps {
  length?: number
  value: string
  onValueChange: (value: string) => void
  /** Called once all cells are filled. */
  onComplete?: (value: string) => void
  /** Insert a visual divider after this many cells (0 = none). */
  groupSize?: number
  mode?: 'numeric' | 'alphanumeric'
  invalid?: boolean
  disabled?: boolean
  /**
   * Verification lifecycle. "verifying" locks the cells, "error" marks them
   * invalid and shakes once, "success" locks them in the success colour.
   * Each change is announced politely.
   */
  status?: 'idle' | 'verifying' | 'error' | 'success'
  /** Message for the current status (defaults per status). */
  statusMessage?: string
  'aria-label'?: string
}

/** One-time-code entry: auto-advance, backspace to previous, paste fills all. */
export function OtpInput({
  length = 6,
  value,
  onValueChange,
  onComplete,
  groupSize = 3,
  mode = 'numeric',
  invalid,
  disabled,
  status = 'idle',
  statusMessage,
  'aria-label': ariaLabel = 'Código de verificação',
}: OtpInputProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([])
  const group = useRef<HTMLDivElement>(null)
  const locked = status === 'verifying' || status === 'success'
  const isInvalid = invalid || status === 'error'

  // A single horizontal shake on error, skipped for reduced motion; focus goes back to the first cell.
  useEffect(() => {
    if (status !== 'error') return
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      group.current?.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }],
        { duration: 320, easing: 'ease-out' },
      )
    }
    refs.current[0]?.focus()
  }, [status])

  const message =
    statusMessage ??
    { idle: '', verifying: 'Verificando o código…', error: 'Esse código não funcionou. Tente de novo.', success: 'Código verificado.' }[status]
  const pattern = mode === 'numeric' ? /[^0-9]/g : /[^a-z0-9]/gi
  const chars = value.split('').slice(0, length)

  const update = (next: string) => {
    const clean = next.replace(pattern, '').slice(0, length).toUpperCase()
    onValueChange(clean)
    if (clean.length === length) onComplete?.(clean)
  }

  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus()

  const onInput = (i: number, raw: string) => {
    const ch = raw.replace(pattern, '').slice(-1)
    if (!ch) return
    const arr = Array.from({ length }, (_, k) => chars[k] ?? '')
    arr[i] = ch
    update(arr.join('').replace(/\s/g, ''))
    focus(i + 1)
  }

  const onKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      const arr = Array.from({ length }, (_, k) => chars[k] ?? '')
      if (arr[i]) arr[i] = ''
      else if (i > 0) {
        arr[i - 1] = ''
        focus(i - 1)
      }
      update(arr.join(''))
    } else if (e.key === 'ArrowLeft') focus(i - 1)
    else if (e.key === 'ArrowRight') focus(i + 1)
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && !locked && chars[i] && e.key.toUpperCase() === chars[i]) {
      // Retyping the character already in the cell changes nothing, so onChange never fires:
      // advance anyway, and re-submit when it completes the code (e.g. retrying after an error).
      e.preventDefault()
      if (i === length - 1) update(Array.from({ length }, (_, k) => chars[k] ?? '').join(''))
      focus(i + 1)
    }
  }

  const onPaste = (e: ClipboardEvent) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text')
    update(text)
    focus(text.replace(pattern, '').length)
  }

  return (
    <div className="flex flex-col gap-2">
    <div ref={group} role="group" aria-label={ariaLabel} aria-busy={status === 'verifying' || undefined} className="flex items-center gap-2" onPaste={onPaste}>
      {Array.from({ length }, (_, i) => (
        <span key={i} className="flex items-center gap-2">
          {groupSize > 0 && i > 0 && i % groupSize === 0 && <span aria-hidden className="h-px w-3 bg-border-strong" />}
          <input
            ref={(el) => {
              refs.current[i] = el
            }}
            value={chars[i] ?? ''}
            disabled={disabled}
            readOnly={locked}
            inputMode={mode === 'numeric' ? 'numeric' : 'text'}
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`Caractere ${i + 1} de ${length}`}
            aria-invalid={isInvalid || undefined}
            maxLength={2}
            onChange={(e) => onInput(i, e.target.value)}
            onKeyDown={(e) => onKeyDown(i, e)}
            onFocus={(e) => e.target.select()}
            className={cx(
              'size-10 rounded-lg border border-border-strong bg-surface text-center font-mono text-lg text-fg shadow-xs caret-primary',
              'transition-[border-color,box-shadow] duration-150 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none',
              'aria-invalid:border-error disabled:opacity-50',
              chars[i] && 'border-fg-subtle',
              status === 'verifying' && 'animate-pulse text-fg-muted',
              status === 'success' && 'border-success! text-success',
            )}
          />
        </span>
      ))}
    </div>
      <p aria-live="polite" className={cx('flex min-h-4 items-center gap-1.5 text-xs', status === 'error' ? 'text-error' : status === 'success' ? 'text-success' : 'text-fg-muted')}>
        {status === 'verifying' && <HugeiconsIcon icon={LoaderCircleIcon} className="size-3.5 animate-spin" aria-hidden />}
        {status === 'error' && <HugeiconsIcon icon={AlertCircleIcon} className="size-3.5" aria-hidden />}
        {status === 'success' && <HugeiconsIcon icon={Tick02Icon} className="size-3.5" aria-hidden />}
        {message}
      </p>
    </div>
  )
}
