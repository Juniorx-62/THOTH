import { useId, type InputHTMLAttributes } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface LabelInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'placeholder'> {
  /** The visible label. It sits inside the field and moves up when the field has focus or text. */
  label: string
  /** Helper text under the field. */
  hint?: string
  /** Error text; replaces the hint and marks the field as invalid. */
  error?: string
  className?: string
}

/**
 * Text field whose label starts inside the box and moves to the top edge when the
 * field is focused or filled. The label is a real <label> tied to the input, the hint and
 * the error are linked with aria-describedby, so nothing depends on a placeholder.
 */
export function LabelInput({ label, hint, error, className, id: idProp, disabled, ...rest }: LabelInputProps) {
  const auto = useId()
  const id = idProp ?? auto
  const note = error ?? hint
  const noteId = note ? `${id}-note` : undefined
  return (
    <div className={cx('flex w-full flex-col gap-1.5', className)}>
      <div className="relative">
        <input
          {...rest}
          id={id}
          disabled={disabled}
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={noteId}
          className={cx(
            'peer h-14 w-full rounded-lg border bg-surface px-3 pt-5 pb-1 text-base text-fg transition-colors outline-none motion-reduce:transition-none',
            'focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-50',
            error ? 'border-error' : 'border-border hover:border-border-strong',
          )}
        />
        <label
          htmlFor={id}
          className={cx(
            'pointer-events-none absolute top-1/2 left-3 origin-left -translate-y-1/2 text-base text-fg-subtle transition-transform motion-reduce:transition-none',
            'peer-focus:-translate-y-[1.35rem] peer-focus:scale-75 peer-[:not(:placeholder-shown)]:-translate-y-[1.35rem] peer-[:not(:placeholder-shown)]:scale-75',
            error && 'text-error',
          )}
        >
          {label}
        </label>
      </div>
      {note && (
        <p id={noteId} role={error ? 'alert' : undefined} className={cx('px-1 text-xs', error ? 'text-error' : 'text-fg-subtle')}>
          {note}
        </p>
      )}
    </div>
  )
}
