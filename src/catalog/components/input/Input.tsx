import { useId, useState, type InputHTMLAttributes, type ReactNode, type Ref, type TextareaHTMLAttributes } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type InputSize = 'sm' | 'md' | 'lg'

const control =
  'w-full min-w-0 rounded-md border border-border-strong bg-surface text-fg shadow-xs ' +
  'placeholder:text-fg-subtle transition-[border-color,box-shadow] duration-150 ' +
  'hover:border-fg-subtle/60 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/20 ' +
  'disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-background-subtle ' +
  'aria-invalid:border-error aria-invalid:focus-visible:ring-error/20'

/* On touch screens text fields use 16 px: below that, iOS zooms the page on focus. */
const sizes: Record<InputSize, string> = {
  sm: 'h-control-sm px-2 text-sm pointer-coarse:text-base',
  md: 'h-control-md px-2.5 text-sm pointer-coarse:text-base',
  lg: 'h-control-lg px-3 text-base pointer-coarse:text-base',
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  inputSize?: InputSize
  /** Icon or text rendered inside the start of the field. */
  leading?: ReactNode
  /** Element rendered inside the end of the field (kbd hint, clear button). */
  trailing?: ReactNode
  invalid?: boolean
  ref?: Ref<HTMLInputElement>
}

export function Input({ inputSize = 'md', leading, trailing, invalid, className, ...props }: InputProps) {
  const input = (
    <input
      aria-invalid={invalid || undefined}
      className={cx(control, sizes[inputSize], !!leading && 'pl-8', !!trailing && 'pr-9', !leading && !trailing && className)}
      {...props}
    />
  )
  if (!leading && !trailing) return input
  return (
    <div className={cx('relative flex items-center', className)}>
      {leading && (
        <span className="pointer-events-none absolute left-2.5 flex items-center text-fg-subtle [&_svg]:size-4">
          {leading}
        </span>
      )}
      {input}
      {trailing && <span className="absolute right-1.5 flex items-center">{trailing}</span>}
    </div>
  )
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
  ref?: Ref<HTMLTextAreaElement>
}

export function Textarea({ invalid, className, rows = 3, ...props }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cx(control, 'min-h-16 resize-y px-2.5 py-2 text-sm leading-relaxed pointer-coarse:text-base', className)}
      {...props}
    />
  )
}

export interface FieldProps {
  label: ReactNode
  /** Helper text below the control. */
  hint?: ReactNode
  /** Error message — replaces the hint and marks the control invalid. */
  error?: ReactNode
  required?: boolean
  /** Text aligned to the right of the label (e.g. character count). */
  aside?: ReactNode
  className?: string
  children: (props: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true; required?: boolean }) => ReactNode
}

/** Label + control + hint/error, wired for screen readers. */
export function Field({ label, hint, error, required, aside, className, children }: FieldProps) {
  const id = useId()
  const descId = hint || error ? `${id}-desc` : undefined
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-fg">
          {label}
          {required && (
            <span className="ml-0.5 text-fg-subtle" aria-hidden>
              *
            </span>
          )}
        </label>
        {aside && <span className="text-xs text-fg-subtle tabular-nums">{aside}</span>}
      </div>
      {children({ id, 'aria-describedby': descId, 'aria-invalid': error ? true : undefined, required })}
      {(error || hint) && (
        <p id={descId} className={cx('flex items-start gap-1.5 text-xs', error ? 'text-error' : 'text-fg-subtle')}>
          {error && <HugeiconsIcon icon={AlertCircleIcon} className="mt-px size-3.5 shrink-0" aria-hidden />}
          {error || hint}
        </p>
      )}
    </div>
  )
}

export interface TextFieldProps extends Omit<InputProps, 'children' | 'prefix'> {
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
  /** Fixed text joined to the start of the field, e.g. "https://" or "R$". Part of the label, not the value. */
  prefix?: ReactNode
  /** Fixed text joined to the end of the field, e.g. ".com" or "kg". */
  suffix?: ReactNode
  /** Show "n / maxLength" beside the label; announces what is left once it gets close. */
  showCount?: boolean
}

const addon = 'flex shrink-0 items-center border-border-strong bg-background-subtle px-2.5 text-sm text-fg-muted select-none'

/** Convenience: Field + Input in one component, with optional prefix/suffix and character counter. */
export function TextField({ label, hint, error, required, className, prefix, suffix, showCount, maxLength, onChange, ...props }: TextFieldProps) {
  const id = useId()
  const [typed, setTyped] = useState(String(props.defaultValue ?? '').length)
  const length = props.value !== undefined ? String(props.value).length : typed
  const left = maxLength !== undefined ? maxLength - length : undefined
  // Announce only near the limit, so every keystroke is not read aloud.
  const near = left !== undefined && left <= Math.max(5, Math.round((maxLength ?? 0) * 0.1))
  const counter =
    showCount && maxLength !== undefined ? (
      <span className={cx(near && 'text-warning')}>
        {length} / {maxLength}
      </span>
    ) : undefined

  return (
    <Field label={label} hint={hint} error={error} required={required} className={className} aside={counter}>
      {(field) => {
        const input = (
          <Input
            {...props}
            {...field}
            aria-describedby={[field['aria-describedby'], prefix ? `${id}-pre` : '', suffix ? `${id}-suf` : ''].filter(Boolean).join(' ') || undefined}
            maxLength={maxLength}
            onChange={(e) => {
              setTyped(e.target.value.length)
              onChange?.(e)
            }}
            invalid={!!error}
            className={cx(!!prefix && 'rounded-l-none', !!suffix && 'rounded-r-none', !!(prefix || suffix) && 'flex-1')}
          />
        )
        return (
          <>
            {prefix || suffix ? (
              <div className="flex min-w-0 items-stretch">
                {prefix && (
                  <span id={`${id}-pre`} className={cx(addon, 'rounded-l-md border border-r-0')}>
                    {prefix}
                  </span>
                )}
                {input}
                {suffix && (
                  <span id={`${id}-suf`} className={cx(addon, 'rounded-r-md border border-l-0')}>
                    {suffix}
                  </span>
                )}
              </div>
            ) : (
              input
            )}
            {showCount && left !== undefined && (
              <span className="sr-only" aria-live="polite">
                {near ? (left === 0 ? 'Limite de caracteres atingido' : left === 1 ? 'Resta 1 caractere' : `Restam ${left} caracteres`) : ''}
              </span>
            )}
          </>
        )
      }}
    </Field>
  )
}
