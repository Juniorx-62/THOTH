import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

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
  'aria-label': ariaLabel = 'Verification code',
}: OtpInputProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([])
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
  }

  const onPaste = (e: ClipboardEvent) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text')
    update(text)
    focus(text.replace(pattern, '').length)
  }

  return (
    <div role="group" aria-label={ariaLabel} className="flex items-center gap-2" onPaste={onPaste}>
      {Array.from({ length }, (_, i) => (
        <span key={i} className="flex items-center gap-2">
          {groupSize > 0 && i > 0 && i % groupSize === 0 && <span aria-hidden className="h-px w-3 bg-border-strong" />}
          <input
            ref={(el) => {
              refs.current[i] = el
            }}
            value={chars[i] ?? ''}
            disabled={disabled}
            inputMode={mode === 'numeric' ? 'numeric' : 'text'}
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`Character ${i + 1} of ${length}`}
            aria-invalid={invalid || undefined}
            maxLength={2}
            onChange={(e) => onInput(i, e.target.value)}
            onKeyDown={(e) => onKeyDown(i, e)}
            onFocus={(e) => e.target.select()}
            className={cx(
              'size-10 rounded-lg border border-border-strong bg-surface text-center font-mono text-lg text-fg shadow-xs caret-primary',
              'transition-[border-color,box-shadow] duration-150 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none',
              'aria-invalid:border-error disabled:opacity-50',
              chars[i] && 'border-fg-subtle',
            )}
          />
        </span>
      ))}
    </div>
  )
}
