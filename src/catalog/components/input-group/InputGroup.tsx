import { createContext, useContext, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, Cancel01Icon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/** Lets the joined buttons follow the field when it is disabled. */
const GroupContext = createContext<{ disabled?: boolean }>({})

export type InputGroupSize = 'sm' | 'md' | 'lg'

const heights: Record<InputGroupSize, string> = {
  sm: 'h-control-sm text-sm pointer-coarse:text-base',
  md: 'h-control-md text-sm pointer-coarse:text-base',
  lg: 'h-control-lg text-base pointer-coarse:text-base',
}

export interface InputGroupProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  label: string
  /** Keep the label for screen readers only (e.g. a search box with a button). */
  hideLabel?: boolean
  hint?: ReactNode
  /** Error message; replaces the hint and marks the field invalid. */
  error?: ReactNode
  /** Fixed text joined before the field, such as "https://" or "R$". It is not part of the value. */
  prefix?: ReactNode
  /** Fixed text joined after the field, such as ".com.br" or "kg". */
  suffix?: ReactNode
  /** Decorative icon inside the field, at the start. */
  startIcon?: ReactNode
  /** Decorative icon inside the field, at the end. */
  endIcon?: ReactNode
  /** Buttons joined to the start of the field: InputGroupButton or InputCopyButton. */
  startAction?: ReactNode
  /** Buttons joined to the end of the field: InputGroupButton or InputCopyButton. */
  endAction?: ReactNode
  size?: InputGroupSize
  /** Class for the outer wrapper (label + field + message). */
  className?: string
  ref?: Ref<HTMLInputElement>
}

const addon = 'flex shrink-0 items-center bg-background-subtle px-2.5 text-fg-muted whitespace-nowrap select-none'

/**
 * A text field with pieces joined to it: fixed text ("https://", "R$"),
 * icons and buttons (copy, search, clear). The fixed text is read together
 * with the field, and the focus ring wraps the whole group.
 */
export function InputGroup({
  label,
  hideLabel,
  hint,
  error,
  prefix,
  suffix,
  startIcon,
  endIcon,
  startAction,
  endAction,
  size = 'md',
  className,
  disabled,
  id: idProp,
  ...props
}: InputGroupProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const msgId = hint || error ? `${id}-msg` : undefined
  const describedBy = [props['aria-describedby'], prefix ? `${id}-pre` : '', suffix ? `${id}-suf` : '', msgId].filter(Boolean).join(' ') || undefined

  return (
    <GroupContext.Provider value={{ disabled }}>
      <div className={cx('flex min-w-0 flex-col gap-1.5', className)}>
        <label htmlFor={id} className={cx('text-sm font-medium text-fg', hideLabel && 'sr-only')}>
          {label}
        </label>
        <div
          className={cx(
            'flex min-w-0 items-stretch overflow-hidden rounded-md border bg-surface shadow-xs transition-[border-color,box-shadow] duration-150',
            heights[size],
            error
              ? 'border-error has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-error/20'
              : 'border-border-strong hover:border-fg-subtle/60 has-[input:focus-visible]:border-primary has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-primary/20',
            disabled && 'cursor-not-allowed opacity-50',
            props.readOnly && 'bg-background-subtle',
          )}
        >
          {startAction && <div className="flex shrink-0 items-stretch border-r border-border">{startAction}</div>}
          {prefix && (
            <span id={`${id}-pre`} className={cx(addon, 'border-r border-border')}>
              {prefix}
            </span>
          )}
          <div className="flex min-w-0 flex-1 items-center">
            {startIcon && (
              <span aria-hidden className="pointer-events-none flex shrink-0 pl-2.5 text-fg-subtle [&_svg]:size-4">
                {startIcon}
              </span>
            )}
            <input
              id={id}
              disabled={disabled}
              aria-invalid={error ? true : undefined}
              {...props}
              aria-describedby={describedBy}
              className="h-full w-full min-w-0 flex-1 bg-transparent px-2.5 text-fg placeholder:text-fg-subtle focus:outline-none disabled:cursor-not-allowed"
            />
            {endIcon && (
              <span aria-hidden className="pointer-events-none flex shrink-0 pr-2.5 text-fg-subtle [&_svg]:size-4">
                {endIcon}
              </span>
            )}
          </div>
          {suffix && (
            <span id={`${id}-suf`} className={cx(addon, 'border-l border-border')}>
              {suffix}
            </span>
          )}
          {endAction && <div className="flex shrink-0 items-stretch border-l border-border">{endAction}</div>}
        </div>
        {(error || hint) && (
          <p id={msgId} className={cx('flex items-start gap-1.5 text-xs', error ? 'text-error' : 'text-fg-subtle')}>
            {error && <HugeiconsIcon icon={AlertCircleIcon} className="mt-px size-3.5 shrink-0" aria-hidden />}
            {error || hint}
          </p>
        )}
      </div>
    </GroupContext.Provider>
  )
}

export interface InputGroupButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name, and the visible text unless iconOnly. */
  label: string
  icon?: ReactNode
  /** Show only the icon; the label stays as the name read aloud. */
  iconOnly?: boolean
  variant?: 'ghost' | 'primary'
  ref?: Ref<HTMLButtonElement>
}

/** A button that sits flush inside an InputGroup. */
export function InputGroupButton({ label, icon, iconOnly, variant = 'ghost', className, type = 'button', disabled, ...props }: InputGroupButtonProps) {
  const group = useContext(GroupContext)
  return (
    <button
      type={type}
      disabled={disabled ?? group.disabled}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      className={cx(
        'inline-flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap transition-colors duration-150',
        '-outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50',
        '[&_svg]:size-4 [&_svg]:shrink-0',
        iconOnly ? 'px-2' : 'px-3',
        variant === 'primary' ? 'bg-primary text-primary-fg hover:bg-primary-hover focus-visible:outline-primary-fg' : 'text-fg-muted hover:bg-muted hover:text-fg',
        className,
      )}
      {...props}
    >
      {icon && (
        <span aria-hidden className="inline-flex">
          {icon}
        </span>
      )}
      {!iconOnly && label}
    </button>
  )
}

export interface InputCopyButtonProps {
  /** Text to copy, or a function that returns it at click time. */
  value: string | (() => string)
  label?: string
  iconOnly?: boolean
  onCopied?: (ok: boolean) => void
}

/** Copies a value (usually the field's own) and confirms with an icon and a spoken message. */
export function InputCopyButton({ value, label = 'Copiar', iconOnly = true, onCopied }: InputCopyButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    let ok = true
    try {
      await navigator.clipboard.writeText(typeof value === 'function' ? value() : value)
    } catch {
      ok = false
    }
    setStatus(ok ? 'copied' : 'failed')
    onCopied?.(ok)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), 1800)
  }

  return (
    <>
      <InputGroupButton
        label={status === 'copied' ? 'Copiado' : status === 'failed' ? 'Não copiou' : label}
        icon={status === 'copied' ? <HugeiconsIcon icon={Tick02Icon} aria-hidden /> : status === 'failed' ? <HugeiconsIcon icon={Cancel01Icon} aria-hidden /> : <HugeiconsIcon icon={Copy01Icon} aria-hidden />}
        iconOnly={iconOnly}
        onClick={copy}
        className={cx(status === 'copied' && 'text-success!', status === 'failed' && 'text-error!')}
      />
      <span className="sr-only" aria-live="polite">
        {status === 'copied' ? 'Copiado para a área de transferência' : status === 'failed' ? 'Não foi possível copiar. Selecione o texto e copie manualmente.' : ''}
      </span>
    </>
  )
}
