import { useId, type InputHTMLAttributes, type ReactNode, type Ref, type TextareaHTMLAttributes } from 'react'
import { CircleAlert } from 'lucide-react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type InputSize = 'sm' | 'md' | 'lg'

const control =
  'w-full min-w-0 rounded-md border border-border-strong bg-surface text-fg shadow-xs ' +
  'placeholder:text-fg-subtle transition-[border-color,box-shadow] duration-150 ' +
  'hover:border-fg-subtle/60 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/20 ' +
  'disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-background-subtle ' +
  'aria-invalid:border-error aria-invalid:focus-visible:ring-error/20'

const sizes: Record<InputSize, string> = {
  sm: 'h-control-sm px-2 text-sm',
  md: 'h-control-md px-2.5 text-sm',
  lg: 'h-control-lg px-3 text-base',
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
      className={cx(control, 'min-h-16 resize-y px-2.5 py-2 text-sm leading-relaxed', className)}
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
          {error && <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />}
          {error || hint}
        </p>
      )}
    </div>
  )
}

export interface TextFieldProps extends Omit<InputProps, 'children'> {
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
}

/** Convenience: Field + Input in one component. */
export function TextField({ label, hint, error, required, className, ...props }: TextFieldProps) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(field) => <Input {...props} {...field} invalid={!!error} />}
    </Field>
  )
}
