import { useId, useState, type Ref } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, Cancel01Icon, Tick02Icon, ViewIcon, ViewOffSlashIcon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface PasswordRule {
  label: string
  test: (value: string) => boolean
}

export const defaultRules: PasswordRule[] = [
  { label: 'Pelo menos 12 caracteres', test: (v) => v.length >= 12 },
  { label: 'Letras maiúsculas e minúsculas', test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { label: 'Um número', test: (v) => /\d/.test(v) },
  { label: 'Um símbolo', test: (v) => /[^A-Za-z0-9]/.test(v) },
]

export interface PasswordFieldProps {
  label?: string
  value: string
  onValueChange: (value: string) => void
  rules?: PasswordRule[] | false
  /** Show a strength meter derived from the rules. */
  meter?: boolean
  /** "new-password" for sign-up and changes, "current-password" for sign-in. */
  autoComplete?: 'new-password' | 'current-password'
  error?: string
  /** Reference to the <input>, to focus it from a form. */
  ref?: Ref<HTMLInputElement>
  className?: string
}

const strengthLabel = ['Muito fraca', 'Fraca', 'Razoável', 'Boa', 'Forte']
const strengthTone = ['bg-error', 'bg-error', 'bg-warning', 'bg-info', 'bg-success']

/**
 * Password input with a show/hide toggle, rules that tick off as you type
 * and an optional strength meter. Rules are linked to the input, and their
 * progress is announced politely — not on every keystroke.
 */
export function PasswordField({
  label = 'Senha',
  value,
  onValueChange,
  rules = defaultRules,
  meter = true,
  autoComplete = 'new-password',
  error,
  ref,
  className,
}: PasswordFieldProps) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const list = rules || []
  const met = list.filter((r) => r.test(value)).length
  const score = list.length ? Math.round((met / list.length) * 4) : 0
  const described = [list.length ? `${id}-rules` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined

  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {label}
      </label>
      <div
        className={cx(
          'flex h-control-md items-center rounded-md border bg-background pr-1 focus-within:ring-2',
          error ? 'border-error focus-within:ring-error/25' : 'border-border-strong focus-within:border-ring focus-within:ring-ring/30',
        )}
      >
        <input
          ref={ref}
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          spellCheck={false}
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          aria-invalid={!!error || undefined}
          aria-describedby={described}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-fg outline-none pointer-coarse:text-base"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          aria-controls={id}
          className="grid size-7 place-items-center rounded text-fg-subtle transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
        >
          {visible ? <HugeiconsIcon icon={ViewOffSlashIcon} className="size-4" aria-hidden /> : <HugeiconsIcon icon={ViewIcon} className="size-4" aria-hidden />}
        </button>
      </div>

      {meter && list.length > 0 && (
        <div className="flex items-center gap-2" aria-hidden>
          <div className="grid flex-1 grid-cols-4 gap-1">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={cx('h-1 rounded-full transition-colors', value && i < score ? strengthTone[score] : 'bg-muted')} />
            ))}
          </div>
          <span className="w-16 text-right text-2xs text-fg-subtle">{value ? strengthLabel[score] : ''}</span>
        </div>
      )}

      {list.length > 0 && (
        <ul id={`${id}-rules`} className="flex flex-col gap-1 text-xs">
          {list.map((r) => {
            const ok = r.test(value)
            return (
              <li key={r.label} className={cx('flex items-center gap-1.5', ok ? 'text-success' : 'text-fg-subtle')}>
                {ok ? <HugeiconsIcon icon={Tick02Icon} className="size-3.5" aria-hidden /> : <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />}
                {r.label}
                <span className="sr-only">{ok ? ' (atendida)' : ' (não atendida)'}</span>
              </li>
            )
          })}
        </ul>
      )}
      <p className="sr-only" aria-live="polite">
        {value && list.length ? `${met} de ${list.length} regras atendidas` : ''}
      </p>
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-xs text-error">
          <HugeiconsIcon icon={AlertCircleIcon} className="size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  )
}
