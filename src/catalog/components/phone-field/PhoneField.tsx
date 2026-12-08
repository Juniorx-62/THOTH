import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type ClipboardEvent, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, ArrowDown01Icon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { portalTarget, useDismiss, useFloating } from '../_shared/floating'
import { isTouchOnly } from '../_shared/focus'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface PhoneCountry {
  /** ISO 3166-1 alpha-2 code, shown as a badge ("BR"). Flags as emoji do not render on Windows. */
  code: string
  name: string
  /** Country calling code without "+": "55". */
  dial: string
  /** National format, "#" for each digit; a function when it depends on what was typed (Brazilian mobiles). */
  mask: string | ((digits: string) => string)
  /** Shortest valid national number. Defaults to the number of "#" in the mask. */
  minDigits?: number
  /** Example shown as placeholder. */
  example?: string
}

/** A short list of common countries for products in Brazil. Pass `countries` to use your own. */
export const defaultCountries: PhoneCountry[] = [
  // Mobiles have 11 digits and the third one is 9; landlines have 10.
  { code: 'BR', name: 'Brasil', dial: '55', mask: (d) => (d[2] === '9' ? '(##) #####-####' : '(##) ####-####'), minDigits: 10, example: '(11) 98765-4321' },
  { code: 'PT', name: 'Portugal', dial: '351', mask: '### ### ###', example: '912 345 678' },
  { code: 'DE', name: 'Alemanha', dial: '49', mask: '#### #######', minDigits: 10, example: '1512 3456789' },
  { code: 'AR', name: 'Argentina', dial: '54', mask: '## ####-####', example: '11 2345-6789' },
  { code: 'CL', name: 'Chile', dial: '56', mask: '# #### ####', example: '9 6123 4567' },
  { code: 'CO', name: 'Colômbia', dial: '57', mask: '### ### ####', example: '321 123 4567' },
  { code: 'ES', name: 'Espanha', dial: '34', mask: '### ### ###', example: '612 345 678' },
  { code: 'US', name: 'Estados Unidos', dial: '1', mask: '(###) ###-####', example: '(201) 555-0123' },
  { code: 'FR', name: 'França', dial: '33', mask: '# ## ## ## ##', example: '6 12 34 56 78' },
  { code: 'IT', name: 'Itália', dial: '39', mask: '### ### ####', example: '312 345 6789' },
  { code: 'JP', name: 'Japão', dial: '81', mask: '##-####-####', example: '90-1234-5678' },
  { code: 'MX', name: 'México', dial: '52', mask: '## #### ####', example: '55 1234 5678' },
  { code: 'PY', name: 'Paraguai', dial: '595', mask: '### ### ###', example: '961 456 789' },
  { code: 'GB', name: 'Reino Unido', dial: '44', mask: '#### ######', example: '7400 123456' },
  { code: 'UY', name: 'Uruguai', dial: '598', mask: '## ### ###', example: '94 231 234' },
]

const patternOf = (c: PhoneCountry, digits: string) => (typeof c.mask === 'function' ? c.mask(digits) : c.mask)
/** Most digits the national number can have (the longest pattern). */
const capacityOf = (c: PhoneCountry, digits: string) => patternOf(c, digits.padEnd(20, '9')).split('#').length - 1
const minOf = (c: PhoneCountry) => c.minDigits ?? capacityOf(c, '')

/** "11987654321" → "(11) 98765-4321" for Brazil; stops where the digits end. */
export function formatPhone(digits: string, country: PhoneCountry): string {
  const d = digits.replace(/\D/g, '').slice(0, capacityOf(country, digits))
  let out = ''
  let i = 0
  for (const p of patternOf(country, d)) {
    if (i >= d.length) break
    out += p === '#' ? d[i++] : p
  }
  return out
}

/** Valid when the national number has as many digits as the country allows. */
export function isValidPhone(digits: string, country: PhoneCountry): boolean {
  return digits.length >= minOf(country) && digits.length <= capacityOf(country, digits)
}

/** The country whose calling code starts these international digits ("351912…" → Portugal), if only one fits. */
export function detectCountry(digits: string, countries: PhoneCountry[]): PhoneCountry | null {
  const matches = countries.filter((c) => digits.startsWith(c.dial)).sort((a, b) => b.dial.length - a.dial.length)
  const best = matches[0]
  if (!best) return null
  // "+5" could still become +55, +598…: wait while a longer code is still possible.
  const longer = countries.some((c) => c.dial.length > digits.length && c.dial.startsWith(digits))
  return longer ? null : best
}

/** "+5511987654321" → country and national digits, using `fallback` when the code is not in the list. */
export function parsePhone(value: string, countries: PhoneCountry[], fallback: PhoneCountry) {
  const digits = value.replace(/\D/g, '')
  if (!value.trim().startsWith('+')) return { country: fallback, digits }
  if (digits.startsWith(fallback.dial)) return { country: fallback, digits: digits.slice(fallback.dial.length) }
  const found = detectCountry(digits, countries)
  return found ? { country: found, digits: digits.slice(found.dial.length) } : { country: fallback, digits: '' }
}

/** Caret index just after the n-th digit of the formatted text. */
const caretAfter = (formatted: string, n: number) => {
  if (n <= 0) return 0
  let seen = 0
  for (let i = 0; i < formatted.length; i++) if (/\d/.test(formatted[i]) && ++seen === n) return i + 1
  return formatted.length
}
const countDigits = (t: string) => t.replace(/\D/g, '').length
const normalize = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export interface PhoneValueDetails {
  country: PhoneCountry
  /** National digits only: "11987654321". */
  digits: string
  /** As shown in the field: "(11) 98765-4321". */
  formatted: string
  valid: boolean
}

export interface PhoneFieldLabels {
  /** Name of the country button; receives the current country. */
  country: (c: PhoneCountry) => string
  search: string
  empty: string
  list: string
}

const defaultLabels: PhoneFieldLabels = {
  country: (c) => `País: ${c.name}, +${c.dial}`,
  search: 'Buscar país',
  empty: 'Nenhum país encontrado',
  list: 'Países',
}

export type PhoneFieldSize = 'sm' | 'md' | 'lg'

export interface PhoneFieldProps {
  label: string
  /** Number in international (E.164) format, "+5511987654321"; '' when empty. */
  value?: string
  defaultValue?: string
  /** Receives the E.164 value and the details: country, national digits, text shown and whether it is complete. */
  onValueChange?: (value: string, details: PhoneValueDetails) => void
  /** ISO code of the selected country. */
  country?: string
  defaultCountry?: string
  onCountryChange?: (country: PhoneCountry) => void
  countries?: PhoneCountry[]
  /** Hide the country button for national-only forms; pasting "+…" still works for the chosen country. */
  showCountrySelect?: boolean
  hint?: string
  /** Error message from your validation (e.g. on blur or from the server). */
  error?: string
  placeholder?: string
  size?: PhoneFieldSize
  required?: boolean
  disabled?: boolean
  /** Sends the E.164 value with the form, in a hidden field. */
  name?: string
  labels?: Partial<PhoneFieldLabels>
  onBlur?: () => void
  className?: string
}

const HEIGHT: Record<PhoneFieldSize, string> = { sm: 'h-control-sm', md: 'h-control-md', lg: 'h-control-lg' }
const TEXT: Record<PhoneFieldSize, string> = { sm: 'text-xs', md: 'text-sm', lg: 'text-base' }

/**
 * Phone number field with country: formats as you type in the country's
 * pattern, keeps the caret in place, and returns the number in international
 * format (E.164) for SMS and messaging APIs. Typing or pasting "+351 …"
 * switches the country by itself.
 */
export function PhoneField({
  label,
  value,
  defaultValue = '',
  onValueChange,
  country: countryProp,
  defaultCountry = 'BR',
  onCountryChange,
  countries = defaultCountries,
  showCountrySelect = true,
  hint,
  error,
  placeholder,
  size = 'md',
  required,
  disabled,
  name,
  labels: labelsProp,
  onBlur,
  className,
}: PhoneFieldProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const id = useId()
  const listId = `${id}-list`
  const inputRef = useRef<HTMLInputElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const byCode = (code: string | undefined) => countries.find((c) => c.code === code) ?? countries[0]

  const [ownCountry, setOwnCountry] = useState(() => parsePhone(value ?? defaultValue, countries, byCode(countryProp ?? defaultCountry)).country.code)
  const [ownValue, setOwnValue] = useState(defaultValue)
  const current = value ?? ownValue
  const fallback = byCode(countryProp ?? ownCountry)
  const parsed = parsePhone(current, countries, fallback)
  const country = countryProp ? fallback : parsed.country
  const digits = parsed.digits.slice(0, capacityOf(country, parsed.digits))
  const formatted = formatPhone(digits, country)
  // Text typed after "+" while the calling code is still incomplete ("+35").
  const [draft, setDraft] = useState<string | null>(null)

  const emit = (nextCountry: PhoneCountry, nextDigits: string) => {
    const e164 = nextDigits ? `+${nextCountry.dial}${nextDigits}` : ''
    if (value === undefined) setOwnValue(e164)
    onValueChange?.(e164, {
      country: nextCountry,
      digits: nextDigits,
      formatted: formatPhone(nextDigits, nextCountry),
      valid: isValidPhone(nextDigits, nextCountry),
    })
  }
  const chooseCountry = (next: PhoneCountry) => {
    setOwnCountry(next.code)
    if (next.code !== country.code) onCountryChange?.(next)
  }

  /** Writes the text and the caret straight away, so React finds them already in place. */
  const apply = (nextCountry: PhoneCountry, nextDigits: string, before: number, el: HTMLInputElement) => {
    const clipped = nextDigits.slice(0, capacityOf(nextCountry, nextDigits))
    const text = formatPhone(clipped, nextCountry)
    if (el.value !== text) el.value = text
    if (document.activeElement === el) {
      const caret = caretAfter(text, Math.min(before, clipped.length))
      el.setSelectionRange(caret, caret)
    }
    if (nextCountry.code !== country.code) chooseCountry(nextCountry)
    if (clipped !== digits || nextCountry.code !== country.code) emit(nextCountry, clipped)
  }

  /** "+351 912…" or "00351…": switches the country when the calling code is in the list. */
  const international = (text: string): { country: PhoneCountry; digits: string } | { pending: string } | null => {
    const t = text.trim()
    if (!t.startsWith('+') && !t.startsWith('00')) return null
    const all = t.replace(/\D/g, '').replace(/^00/, '')
    const found = detectCountry(all, countries)
    return found ? { country: found, digits: all.slice(found.dial.length) } : { pending: `+${all}` }
  }

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const el = e.currentTarget
    const typed = el.value
    const intl = international(typed)
    if (intl && 'pending' in intl) {
      setDraft(intl.pending)
      return
    }
    setDraft(null)
    if (intl && 'country' in intl) return apply(intl.country, intl.digits, intl.digits.length, el)
    const caret = el.selectionStart ?? typed.length
    let next = typed.replace(/\D/g, '')
    let before = countDigits(typed.slice(0, caret))
    const kind = (e.nativeEvent as InputEvent).inputType ?? ''
    // Backspace over "(", ")", "-" or a space removed no digit: remove the digit before it.
    if (next === digits && typed.length < formatted.length && kind === 'deleteContentBackward' && before > 0) {
      next = digits.slice(0, before - 1) + digits.slice(before)
      before -= 1
    }
    apply(country, next, before, el)
  }

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text')
    if (!text) return
    e.preventDefault()
    setDraft(null)
    const el = e.currentTarget
    const intl = international(text)
    if (intl && 'country' in intl) return apply(intl.country, intl.digits, intl.digits.length, el)
    let pasted = text.replace(/\D/g, '')
    // A full number with the country code but without "+" ("5511987654321").
    if (pasted.startsWith(country.dial) && pasted.length > capacityOf(country, pasted)) pasted = pasted.slice(country.dial.length)
    const start = countDigits(formatted.slice(0, el.selectionStart ?? formatted.length))
    const end = countDigits(formatted.slice(0, el.selectionEnd ?? formatted.length))
    const head = digits.slice(0, start) + pasted
    apply(country, head + digits.slice(end), head.length, el)
  }

  /* ---- country list ---- */
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const { anchorRef, floatingRef, style } = useFloating<HTMLDivElement, HTMLDivElement>(open, { side: 'bottom', align: 'start', offset: 4 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const filtered = useMemo(() => {
    const q = normalize(query.trim().replace(/^\+/, ''))
    if (!q) return countries
    return countries.filter((c) => normalize(c.name).includes(q) || c.dial.startsWith(q) || c.code.toLowerCase() === q)
  }, [countries, query])

  const close = (focus: 'button' | 'input' | null) => {
    setOpen(false)
    setQuery('')
    if (focus === 'button') buttonRef.current?.focus()
    if (focus === 'input') inputRef.current?.focus()
  }
  useDismiss(open, (reason) => close(reason === 'escape' ? 'button' : null), [anchorRef, floatingRef])

  useEffect(() => {
    if (!open) return
    const i = filtered.findIndex((c) => c.code === country.code)
    setActive(i < 0 ? 0 : i)
    // On touch screens the list gets focus, so the on-screen keyboard does not cover it.
    // The panel starts hidden until it is positioned, and hidden elements cannot take focus: wait a frame.
    const frame = requestAnimationFrame(() => (isTouchOnly() ? floatingRef.current : searchRef.current)?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (!open) return
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, open, listId])

  const pick = (c: PhoneCountry) => {
    setDraft(null)
    chooseCountry(c)
    if (c.code !== country.code) emit(c, digits.slice(0, capacityOf(c, digits)))
    close('input')
  }

  const onListKey = (e: KeyboardEvent<HTMLElement>) => {
    const n = filtered.length
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (n ? (a + 1) % n : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (n ? (a - 1 + n) % n : 0))
    } else if (e.key === 'Home' && e.currentTarget !== searchRef.current) {
      e.preventDefault()
      setActive(0)
    } else if (e.key === 'End' && e.currentTarget !== searchRef.current) {
      e.preventDefault()
      setActive(Math.max(0, n - 1))
    } else if (e.key === 'Enter' && filtered[active]) {
      e.preventDefault()
      pick(filtered[active])
    } else if (e.key === 'Tab') {
      // Focus back on the country button before the default Tab: Tab then goes on to the number field.
      close('button')
    }
  }

  const describedBy = error || hint ? `${id}-msg` : undefined
  const target = open ? portalTarget(anchorRef.current) : null

  return (
    <div className={cx('flex min-w-0 flex-col gap-1.5', className)}>
      <label id={`${id}-label`} htmlFor={id} className="text-sm font-medium text-fg">
        {label}
        {required && (
          <span className="ml-0.5 text-fg-subtle" aria-hidden>
            *
          </span>
        )}
      </label>
      <div
        ref={anchorRef}
        role="group"
        aria-labelledby={`${id}-label`}
        data-invalid={error ? '' : undefined}
        className={cx(
          'flex w-full min-w-0 items-stretch rounded-md border border-border-strong bg-surface shadow-xs',
          'transition-[border-color,box-shadow] duration-150 hover:border-fg-subtle/60',
          'has-[input:focus-visible]:border-primary has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-primary/20',
          'data-invalid:border-error data-invalid:has-[input:focus-visible]:ring-error/20',
          disabled && 'pointer-events-none opacity-50',
          HEIGHT[size],
        )}
      >
        {showCountrySelect && (
          <button
            ref={buttonRef}
            type="button"
            disabled={disabled}
            aria-label={labels.country(country)}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            onClick={() => (open ? close(null) : setOpen(true))}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && !open) {
                e.preventDefault()
                setOpen(true)
              }
            }}
            className={cx(
              'flex shrink-0 items-center gap-1.5 rounded-l-md border-r border-border pr-1.5 pl-2 text-fg',
              'hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
              TEXT[size],
            )}
          >
            <span aria-hidden className="rounded-sm bg-muted px-1 font-mono text-3xs leading-4 font-medium text-fg-muted">
              {country.code}
            </span>
            <span aria-hidden className="tabular-nums">+{country.dial}</span>
            <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cx('size-3.5 text-fg-subtle transition-transform duration-150', open && 'rotate-180')} />
          </button>
        )}
        {!showCountrySelect && (
          <span aria-hidden className={cx('flex shrink-0 items-center border-r border-border px-2 text-fg-muted tabular-nums', TEXT[size])}>
            +{country.dial}
          </span>
        )}
        <input
          ref={inputRef}
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete={showCountrySelect ? 'tel' : 'tel-national'}
          value={draft ?? formatted}
          onChange={onChange}
          onPaste={onPaste}
          onBlur={() => {
            setDraft(null)
            onBlur?.()
          }}
          placeholder={placeholder ?? country.example ?? formatPhone('0'.repeat(capacityOf(country, '')), country)}
          required={required}
          disabled={disabled}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy}
          className={cx(
            'min-w-0 flex-1 rounded-r-md bg-transparent px-2.5 text-fg tabular-nums placeholder:text-fg-subtle focus-visible:outline-none pointer-coarse:text-base',
            TEXT[size],
          )}
        />
      </div>
      {(error || hint) && (
        <p id={`${id}-msg`} aria-live="polite" className={cx('flex items-start gap-1.5 text-xs', error ? 'text-error' : 'text-fg-subtle')}>
          {error && <HugeiconsIcon icon={AlertCircleIcon} className="mt-px size-3.5 shrink-0" aria-hidden />}
          {error || hint}
        </p>
      )}
      {name && <input type="hidden" name={name} value={digits ? `+${country.dial}${digits}` : ''} />}
      {open &&
        target &&
        createPortal(
          <div
            ref={floatingRef}
            style={style}
            tabIndex={-1}
            onKeyDown={(e) => {
              if (e.target === e.currentTarget) onListKey(e)
            }}
            className="surface-overlay z-60 flex w-64 max-w-[calc(100vw-1rem)] flex-col rounded-lg outline-none motion-safe:animate-scale-in reduced:animate-none"
          >
            <div className="relative border-b border-border p-1">
              <HugeiconsIcon icon={Search01Icon} aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-fg-subtle" />
              <input
                ref={searchRef}
                role="combobox"
                aria-label={labels.search}
                aria-expanded="true"
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={filtered[active] ? `${listId}-${active}` : undefined}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActive(0)
                }}
                onKeyDown={onListKey}
                placeholder={labels.search}
                className="h-control-sm w-full rounded-md bg-transparent pr-2 pl-7 text-sm text-fg placeholder:text-fg-subtle focus-visible:outline-none pointer-coarse:text-base"
              />
            </div>
            <ul id={listId} role="listbox" aria-label={labels.list} className="max-h-60 overflow-y-auto overscroll-contain p-1">
              {filtered.map((c, i) => (
                <li
                  key={c.code}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={c.code === country.code}
                  onPointerDown={(e) => e.preventDefault()}
                  onPointerMove={() => setActive(i)}
                  onClick={() => pick(c)}
                  className={cx('flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm text-fg pointer-coarse:py-2.5', i === active && 'bg-muted')}
                >
                  <span aria-hidden className="w-6 shrink-0 rounded-sm bg-muted text-center font-mono text-3xs leading-4 font-medium text-fg-muted">
                    {c.code}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{c.name}</span>
                  <span className="text-xs text-fg-subtle tabular-nums">+{c.dial}</span>
                  <HugeiconsIcon icon={Tick02Icon} aria-hidden className={cx('size-3.5 text-primary-emphasis', c.code !== country.code && 'invisible')} />
                </li>
              ))}
              {filtered.length === 0 && <li className="px-2 py-6 text-center text-sm text-fg-subtle">{labels.empty}</li>}
            </ul>
          </div>,
          target,
        )}
    </div>
  )
}
