import { useId, useState, type ChangeEvent, type ClipboardEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, CheckmarkCircle02Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type MaskKind = 'cpf' | 'cnpj' | 'cep' | 'phone' | 'card' | 'date' | 'plate'

/*
 * Patterns: 9 = digit, A = letter, * = letter or digit; anything else is a
 * fixed character that is shown but never stored. Some formats depend on what
 * was typed so far, so each pattern is a function of the value without mask.
 */
const patterns: Record<MaskKind, (raw: string) => string> = {
  cpf: () => '999.999.999-99',
  // The Receita Federal also issues CNPJs with letters in the first 12 characters.
  cnpj: () => '**.***.***/****-99',
  cep: () => '99999-999',
  // Mobile numbers have 9 digits and start with 9; landlines have 8.
  phone: (raw) => (raw[2] === '9' ? '(99) 99999-9999' : '(99) 9999-9999'),
  // American Express has 15 digits, Diners Club 14, the other brands 16.
  card: (raw) => (/^3[47]/.test(raw) ? '9999 999999 99999' : /^3(0[0-5]|[68])/.test(raw) ? '9999 999999 9999' : '9999 9999 9999 9999'),
  date: () => '99/99/9999',
  // Mercosul plates (ABC1D23) have a letter in the 5th position; older ones are ABC-1234.
  plate: (raw) => (/^[A-Z]{3}\d[A-Z]/.test(raw) ? 'AAA9A99' : 'AAA-9*99'),
}

const isSlot = (p: string) => p === '9' || p === 'A' || p === '*'
const fits = (slot: string, ch: string) => (slot === '9' ? /\d/.test(ch) : slot === 'A' ? /[A-Z]/.test(ch) : /[0-9A-Z]/.test(ch))
const slots = (kind: MaskKind, raw: string) => patterns[kind](raw).split('').filter(isSlot)
/** How many characters the mask takes for this value (phones and cards vary). */
const capacity = (kind: MaskKind, raw: string) => slots(kind, raw).length
/** Characters that are part of the value: fixed characters are never letters or digits. */
const countRaw = (text: string) => text.replace(/[^0-9A-Za-z]/g, '').length

/** Keeps only the characters the mask accepts, in order: "529.982.247-25" → "52998224725". */
export function unmask(text: string, kind: MaskKind): string {
  let raw = ''
  for (const ch of text.toUpperCase().replace(/[^0-9A-Z]/g, '')) {
    const next = slots(kind, raw + ch)
    if (raw.length >= next.length) break
    if (fits(next[raw.length], ch)) raw += ch
  }
  return raw
}

/** Applies the mask to a value without it: "52998224725" → "529.982.247-25". */
export function formatMask(raw: string, kind: MaskKind): string {
  const value = unmask(raw, kind)
  let out = ''
  let i = 0
  for (const p of patterns[kind](value)) {
    if (i >= value.length) break
    out += isSlot(p) ? value[i++] : p
  }
  return out
}

/** CPF check digits (mod 11). Rejects repeated digits such as 111.111.111-11. */
export function isValidCpf(raw: string): boolean {
  if (!/^\d{11}$/.test(raw) || /^(\d)\1{10}$/.test(raw)) return false
  const digit = (len: number) => {
    let sum = 0
    for (let i = 0; i < len; i++) sum += Number(raw[i]) * (len + 1 - i)
    const rest = (sum * 10) % 11
    return rest === 10 ? 0 : rest
  }
  return digit(9) === Number(raw[9]) && digit(10) === Number(raw[10])
}

/** CNPJ check digits, numeric or with letters (each character counts as its ASCII code minus 48). */
export function isValidCnpj(raw: string): boolean {
  if (!/^[0-9A-Z]{12}\d{2}$/.test(raw) || /^(.)\1{13}$/.test(raw)) return false
  const digit = (len: number) => {
    const weights = len === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    const sum = weights.reduce((acc, w, i) => acc + (raw.charCodeAt(i) - 48) * w, 0)
    const rest = sum % 11
    return rest < 2 ? 0 : 11 - rest
  }
  return digit(12) === Number(raw[12]) && digit(13) === Number(raw[13])
}

/** Card numbers end with a Luhn check digit. */
const isValidCard = (raw: string) => {
  let sum = 0
  for (let i = 0; i < raw.length; i++) {
    let d = Number(raw[raw.length - 1 - i])
    if (i % 2 === 1) d = d * 2 > 9 ? d * 2 - 9 : d * 2
    sum += d
  }
  return sum % 10 === 0
}

/** A real calendar date, dd/mm/aaaa, from the year 1900 on. */
const isValidDate = (raw: string) => {
  const d = Number(raw.slice(0, 2))
  const m = Number(raw.slice(2, 4))
  const y = Number(raw.slice(4))
  const date = new Date(y, m - 1, d)
  return y >= 1900 && date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
}

interface MaskInfo {
  /** Name with article, for messages: "o CPF", "a data". */
  the: string
  placeholder: string
  inputMode: 'numeric' | 'tel' | 'text'
  autoComplete?: string
  letters?: boolean
  check?: (raw: string) => boolean
  invalid?: string
}

const info: Record<MaskKind, MaskInfo> = {
  cpf: { the: 'o CPF', placeholder: '000.000.000-00', inputMode: 'numeric', check: isValidCpf, invalid: 'Esse CPF não é válido. Confira se todos os números estão certos.' },
  cnpj: { the: 'o CNPJ', placeholder: '00.000.000/0000-00', inputMode: 'text', letters: true, check: isValidCnpj, invalid: 'Esse CNPJ não é válido. Confira os caracteres digitados.' },
  cep: { the: 'o CEP', placeholder: '00000-000', inputMode: 'numeric', autoComplete: 'postal-code' },
  phone: { the: 'o telefone', placeholder: '(00) 00000-0000', inputMode: 'tel', autoComplete: 'tel-national' },
  card: { the: 'o número do cartão', placeholder: '0000 0000 0000 0000', inputMode: 'numeric', autoComplete: 'cc-number', check: isValidCard, invalid: 'Esse número de cartão não é válido. Confira os dígitos.' },
  date: { the: 'a data', placeholder: 'dd/mm/aaaa', inputMode: 'numeric', check: isValidDate, invalid: 'Essa data não existe. Confira o dia e o mês.' },
  plate: { the: 'a placa', placeholder: 'ABC1D23', inputMode: 'text', letters: true },
}

/** Pasted text in other common shapes: "+55 11 98765-4321", "2026-11-15". */
const fromPaste = (kind: MaskKind, text: string) => {
  const t = text.trim()
  if (kind === 'phone') return t.replace(/\D/g, '').replace(/^(00)?55(?=\d{10,11}$)/, '')
  const iso = kind === 'date' ? t.match(/^(\d{4})-(\d{2})-(\d{2})/) : null
  return iso ? iso[3] + iso[2] + iso[1] : t
}

/** Caret index just after the n-th character of the value inside the formatted text. */
const caretAfter = (formatted: string, n: number) => {
  if (n <= 0) return 0
  let seen = 0
  for (let i = 0; i < formatted.length; i++) {
    if (/[0-9A-Z]/.test(formatted[i]) && ++seen === n) return i + 1
  }
  return formatted.length
}

export interface MaskInputProps {
  label: string
  mask: MaskKind
  /** Value without the mask: digits, plus letters for CNPJ and plates. */
  value: string
  /** Receives the value without the mask and the formatted text. */
  onValueChange: (raw: string, formatted: string) => void
  /** Called once the value fills the mask, e.g. to look up a CEP. */
  onComplete?: (raw: string, formatted: string) => void
  /**
   * Built-in messages: wrong check digits (CPF, CNPJ, card) or a date that does
   * not exist as soon as the value is complete, missing characters on leaving the field.
   */
  validate?: boolean
  hint?: string
  /** Error from outside (e.g. the server); takes the place of the built-in messages. */
  error?: string
  /** Defaults to the format, e.g. 000.000.000-00. */
  placeholder?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  /** Sends the value without the mask with the form. */
  name?: string
  className?: string
}

/**
 * Text field that formats Brazilian documents and numbers while you type:
 * CPF, CNPJ, CEP, phone, card, date and car plate. Keeps the caret in place
 * when editing the middle, Backspace jumps over fixed characters, and pasting
 * a formatted or unformatted value works.
 */
export function MaskInput({
  label,
  mask,
  value,
  onValueChange,
  onComplete,
  validate = false,
  hint,
  error,
  placeholder,
  required,
  disabled,
  readOnly,
  name,
  className,
}: MaskInputProps) {
  const id = useId()
  const [touched, setTouched] = useState(false)
  const m = info[mask]
  const raw = unmask(value, mask)
  const formatted = formatMask(raw, mask)
  const size = capacity(mask, raw)
  const complete = raw.length === size
  const missing = size - raw.length
  const unit = m.letters ? (missing === 1 ? 'caractere' : 'caracteres') : missing === 1 ? 'número' : 'números'

  // Built-in messages only with validate on: wrong check digits right away,
  // missing characters once the field has been left.
  const wrongDigits = complete && !!m.check && !m.check(raw)
  const builtIn = !validate
    ? ''
    : wrongDigits
      ? m.invalid
      : touched && raw.length > 0 && !complete
        ? `${missing === 1 ? 'Falta' : 'Faltam'} ${missing} ${unit} para completar ${m.the}.`
        : touched && required && raw.length === 0
          ? `Preencha ${m.the}.`
          : ''
  const message = error || builtIn
  const ok = validate && complete && !!m.check && !message
  const describedBy = message || hint ? `${id}-msg` : undefined

  /** Writes the formatted text and the caret straight away, so React finds them already in place. */
  const apply = (next: string, before: number, el: HTMLInputElement) => {
    const text = formatMask(next, mask)
    if (el.value !== text) el.value = text
    if (document.activeElement === el) {
      const caret = caretAfter(text, before)
      el.setSelectionRange(caret, caret)
    }
    if (next === raw) return
    onValueChange(next, text)
    if (next.length === capacity(mask, next)) onComplete?.(next, text)
  }

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const el = e.currentTarget
    const typed = el.value
    const caret = el.selectionStart ?? typed.length
    const kind = (e.nativeEvent as InputEvent).inputType ?? ''
    let next = unmask(typed, mask)
    let before = unmask(typed.slice(0, caret), mask).length
    // Backspace or Delete over a fixed character (".", "-", "/") removed nothing
    // from the value: remove the character next to it instead.
    if (next === raw && typed.length < formatted.length && kind.startsWith('delete')) {
      if (kind === 'deleteContentBackward' && before > 0) {
        next = unmask(raw.slice(0, before - 1) + raw.slice(before), mask)
        before -= 1
      } else if (kind === 'deleteContentForward') {
        next = unmask(raw.slice(0, before) + raw.slice(before + 1), mask)
      }
    }
    apply(next, before, el)
  }

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text')
    if (!text) return
    e.preventDefault()
    const el = e.currentTarget
    const start = countRaw(formatted.slice(0, el.selectionStart ?? formatted.length))
    const end = countRaw(formatted.slice(0, el.selectionEnd ?? formatted.length))
    const head = raw.slice(0, start) + fromPaste(mask, text)
    const next = unmask(head + raw.slice(end), mask)
    apply(next, Math.min(next.length, unmask(head, mask).length), el)
  }

  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {label}
        {required && (
          <span className="ml-0.5 text-fg-subtle" aria-hidden>
            *
          </span>
        )}
      </label>
      <div className="relative flex items-center">
        <input
          id={id}
          type="text"
          value={formatted}
          onChange={onChange}
          onPaste={onPaste}
          onBlur={() => setTouched(true)}
          placeholder={placeholder ?? m.placeholder}
          inputMode={m.inputMode}
          autoComplete={m.autoComplete ?? 'off'}
          autoCapitalize={m.letters ? 'characters' : 'off'}
          autoCorrect="off"
          spellCheck={false}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={!!message || undefined}
          aria-describedby={describedBy}
          className={cx(
            'h-control-md w-full min-w-0 rounded-md border border-border-strong bg-surface px-2.5 text-sm text-fg tabular-nums shadow-xs pointer-coarse:text-base',
            'transition-[border-color,box-shadow] duration-150 placeholder:text-fg-subtle hover:border-fg-subtle/60',
            'focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none',
            'disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-background-subtle',
            'aria-invalid:border-error aria-invalid:focus-visible:ring-error/20',
            ok && 'pr-9',
          )}
        />
        {ok && <HugeiconsIcon icon={CheckmarkCircle02Icon} aria-hidden className="pointer-events-none absolute right-2.5 size-4 text-success" />}
      </div>
      {(message || hint) && (
        <p id={`${id}-msg`} aria-live="polite" className={cx('flex items-start gap-1.5 text-xs', message ? 'text-error' : 'text-fg-subtle')}>
          {message && <HugeiconsIcon icon={AlertCircleIcon} className="mt-px size-3.5 shrink-0" aria-hidden />}
          {message || hint}
        </p>
      )}
      {name && <input type="hidden" name={name} value={raw} />}
    </div>
  )
}
