import { useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, Cancel01Icon, PencilEdit01Icon, Tick02Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface EditableProps {
  /** What the text is, e.g. "Nome do projeto". Read by screen readers; shown above the text with showLabel. */
  label: string
  showLabel?: boolean
  value: string
  /** Receives the new text when an edit is saved. */
  onValueChange: (value: string) => void
  /** Shown in place of an empty value, e.g. "Adicionar uma descrição". */
  placeholder?: string
  /** Several lines: Enter breaks the line and Ctrl+Enter (⌘+Enter on Mac) saves. */
  multiline?: boolean
  /** Returns an error message to block saving, or nothing when the text is fine. */
  validate?: (value: string) => string | undefined | null
  /** Saving also happens when focus leaves the field. On by default. */
  submitOnBlur?: boolean
  /** Show Save and Cancel buttons while editing (always on for multiple lines). */
  showActions?: boolean
  maxLength?: number
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  className?: string
}

const text = {
  sm: 'text-sm leading-5 pointer-coarse:text-base pointer-coarse:leading-6',
  md: 'text-base leading-6 pointer-coarse:text-base',
  lg: 'text-xl leading-7 font-semibold tracking-tight',
}

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

/**
 * Text that turns into a field in place. Click it, or focus it and press Enter,
 * to edit; Enter saves and Esc cancels (Ctrl+Enter saves multiple lines). The
 * edit is checked before saving and focus returns to the text afterwards.
 */
export function Editable({
  label,
  showLabel = false,
  value,
  onValueChange,
  placeholder = 'Clique para adicionar',
  multiline = false,
  validate,
  submitOnBlur = true,
  showActions = false,
  maxLength,
  size = 'md',
  disabled = false,
  className,
}: EditableProps) {
  const id = useId()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const [mac, setMac] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<HTMLButtonElement>(null)
  const fieldRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const refocusView = useRef(false)
  // Mirrors `editing` synchronously, so a blur fired while the field unmounts is ignored.
  const active = useRef(false)
  const actions = showActions || multiline

  useEffect(() => setMac(isMac()), [])

  // Entering edit mode: focus the field; select a single line, put the caret at the end of several.
  useLayoutEffect(() => {
    const el = fieldRef.current
    if (!editing || !el) return
    el.focus()
    if (multiline) el.setSelectionRange(el.value.length, el.value.length)
    else el.select()
  }, [editing, multiline])

  // Multiple lines grow with the text instead of scrolling.
  useLayoutEffect(() => {
    const el = fieldRef.current
    if (!editing || !multiline || !el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight + 2}px`
  }, [draft, editing, multiline])

  // Back to reading: return focus to the text when the edit ended from the keyboard or the buttons.
  useEffect(() => {
    if (editing || !refocusView.current) return
    refocusView.current = false
    viewRef.current?.focus()
  }, [editing])

  useEffect(() => {
    if (!status) return
    const t = setTimeout(() => setStatus(''), 2000)
    return () => clearTimeout(t)
  }, [status])

  const start = () => {
    if (disabled) return
    active.current = true
    setDraft(value)
    setError(null)
    setEditing(true)
  }

  const save = (refocus: boolean) => {
    const next = multiline ? draft.replace(/\s+$/, '') : draft.trim()
    const problem = validate?.(next)
    if (problem) {
      setError(problem)
      if (refocus) fieldRef.current?.focus()
      return
    }
    active.current = false
    refocusView.current = refocus
    setEditing(false)
    setError(null)
    if (next !== value) {
      onValueChange(next)
      setStatus('Alteração salva')
    }
  }

  const cancel = (refocus: boolean) => {
    active.current = false
    refocusView.current = refocus
    setEditing(false)
    setDraft(value)
    setError(null)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      cancel(true)
    } else if (e.key === 'Enter' && !e.nativeEvent.isComposing && (!multiline || e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      save(true)
    }
  }

  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    // Moving to the Save or Cancel buttons is not leaving.
    if (!active.current || rootRef.current?.contains(e.relatedTarget as Node | null)) return
    if (submitOnBlur) save(false)
  }

  const shortcut = multiline ? `${mac ? '⌘' : 'Ctrl'}+Enter salva` : 'Enter salva'
  const hintId = `${id}-hint`
  const errorId = `${id}-error`

  return (
    <div ref={rootRef} onBlur={onBlur} className={cx('flex min-w-0 flex-col gap-1', className)}>
      {showLabel &&
        (editing ? (
          <label htmlFor={`${id}-field`} className="text-xs font-medium text-fg-muted">
            {label}
          </label>
        ) : (
          <span className="text-xs font-medium text-fg-muted">{label}</span>
        ))}

      {editing ? (
        <div className="flex flex-col gap-1.5">
          {!showLabel && (
            <label htmlFor={`${id}-field`} className="sr-only">
              {label}
            </label>
          )}
          {multiline ? (
            <textarea
              ref={fieldRef}
              id={`${id}-field`}
              rows={2}
              value={draft}
              maxLength={maxLength}
              onChange={(e) => {
                setDraft(e.target.value)
                if (error) setError(validate?.(e.target.value) || null)
              }}
              onKeyDown={onKeyDown}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? `${errorId} ${hintId}` : hintId}
              className={cx(field, text[size], 'resize-none overflow-hidden')}
            />
          ) : (
            <input
              ref={fieldRef}
              id={`${id}-field`}
              type="text"
              value={draft}
              maxLength={maxLength}
              enterKeyHint="done"
              onChange={(e) => {
                setDraft(e.target.value)
                if (error) setError(validate?.(e.target.value.trim()) || null)
              }}
              onKeyDown={onKeyDown}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? `${errorId} ${hintId}` : hintId}
              className={cx(field, text[size])}
            />
          )}
          {error && (
            <p id={errorId} className="flex items-start gap-1.5 text-xs text-error">
              <HugeiconsIcon icon={AlertCircleIcon} className="mt-px size-3.5 shrink-0" aria-hidden />
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p id={hintId} className="text-xs text-fg-subtle">
              {shortcut} · Esc cancela
            </p>
            {actions && (
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => cancel(true)} className={cx(button, 'text-fg-muted hover:bg-muted hover:text-fg')}>
                  <HugeiconsIcon icon={Cancel01Icon} aria-hidden />
                  Cancelar
                </button>
                <button type="button" onClick={() => save(true)} className={cx(button, 'bg-primary text-primary-fg hover:bg-primary-hover')}>
                  <HugeiconsIcon icon={Tick02Icon} aria-hidden />
                  Salvar
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <button
          ref={viewRef}
          type="button"
          onClick={start}
          disabled={disabled}
          aria-label={`${label}: ${value || 'vazio'}. Editar`}
          className={cx(
            'group/edit -mx-2 flex w-[calc(100%+1rem)] min-w-0 items-start gap-2 rounded-md border border-transparent px-2 py-1 text-left transition-colors duration-150',
            'outline-offset-0 focus-visible:outline-2 focus-visible:outline-ring',
            disabled ? 'cursor-not-allowed opacity-60' : 'cursor-text hover:bg-muted',
            text[size],
          )}
        >
          <span className={cx('min-w-0 flex-1 break-words', multiline && 'whitespace-pre-wrap', value ? 'text-fg' : 'text-fg-subtle italic')}>
            {value || placeholder}
          </span>
          {!disabled && (
            <HugeiconsIcon icon={PencilEdit01Icon}
              aria-hidden
              className={cx(
                'shrink-0 text-fg-subtle opacity-0 transition-opacity duration-150 group-hover/edit:opacity-100 group-focus-visible/edit:opacity-100 pointer-coarse:opacity-100',
                size === 'lg' ? 'mt-1.5 size-4' : 'mt-1 size-3.5',
              )}
            />
          )}
        </button>
      )}
      <span className="sr-only" aria-live="polite">
        {status}
      </span>
    </div>
  )
}

const field =
  '-mx-2 w-[calc(100%+1rem)] min-w-0 rounded-md border border-primary bg-surface px-2 py-1 text-fg shadow-xs ring-3 ring-primary/20 outline-none ' +
  'placeholder:text-fg-subtle aria-invalid:border-error aria-invalid:ring-error/20'

const button =
  'inline-flex h-control-sm items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors duration-150 ' +
  'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-3.5'
