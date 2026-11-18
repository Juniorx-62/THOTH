import { useId, useRef, useState, type ReactNode } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { ArrowDown01Icon, ColorPickerIcon, UndoIcon } from '@hugeicons/core-free-icons'
import { Tooltip } from '~/components/ui'
import { cn } from '~/lib/utils'
import { parseColor, toHex } from './color'
import type { Inspectable, InspectorController } from './controller'
import { ScrubInput } from '~/components/preview/ScrubInput'
import { formatNumber, parseCssNumber } from '~/components/preview/scrub'

/** Reads and writes the selected element's styles for the panel fields. */
export interface StyleBinding {
  el: Inspectable
  controller: InspectorController
  /** Inline value when the inspector (or the component) set one, else the computed value. */
  get: (prop: string) => string
  computed: (prop: string) => string
  set: (prop: string, value: string, group?: number) => boolean
  changed: (prop: string) => boolean
  reset: (prop: string) => void
}

export function bindStyles(controller: InspectorController, el: Inspectable): StyleBinding {
  const cs = getComputedStyle(el)
  return {
    el,
    controller,
    get: (prop) => el.style.getPropertyValue(prop) || cs.getPropertyValue(prop),
    computed: (prop) => cs.getPropertyValue(prop),
    set: (prop, value, group) => controller.setStyle(el, prop, value, { group }),
    changed: (prop) => controller.isChanged(el, prop),
    reset: (prop) => controller.resetStyle(el, prop),
  }
}

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export function PanelSection({
  title,
  icon,
  children,
  defaultOpen = true,
  aside,
}: {
  title: string
  icon?: IconSvgElement
  children: ReactNode
  defaultOpen?: boolean
  aside?: ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <section className="border-b border-border last:border-b-0" aria-labelledby={`${id}-h`}>
      <div className="flex items-center gap-2 pr-3">
        <h3 id={`${id}-h`} className="min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${id}-c`}
            onClick={() => setOpen((o) => !o)}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-fg hover:text-fg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          >
            {icon && <HugeiconsIcon icon={icon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />}
            <span className="min-w-0 flex-1 truncate">{title}</span>
            <HugeiconsIcon icon={ArrowDown01Icon} className={cn('size-3.5 shrink-0 text-fg-subtle transition-transform', !open && '-rotate-90')} aria-hidden />
          </button>
        </h3>
        {aside}
      </div>
      <div id={`${id}-c`} hidden={!open} className="flex flex-col gap-3 px-4 pb-4">
        {children}
      </div>
    </section>
  )
}

/** Label above a control, with a reset button when the inspector changed it. */
export function Field({
  label,
  htmlFor,
  labelId,
  changed,
  onReset,
  children,
  className,
}: {
  label: string
  /** The control the label names; without it, pass `labelId` and point aria-labelledby at it. */
  htmlFor?: string
  labelId?: string
  changed?: boolean
  onReset?: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      <div className="flex h-4 items-center gap-1">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="min-w-0 truncate text-xs text-fg-muted">
            {label}
          </label>
        ) : (
          <span id={labelId} className="min-w-0 truncate text-xs text-fg-muted">
            {label}
          </span>
        )}
        {changed && onReset && (
          <Tooltip content="Voltar ao valor original">
            <button
              type="button"
              onClick={onReset}
              aria-label={`Voltar ${label.toLowerCase()} ao valor original`}
              className="ml-auto grid size-4 place-items-center rounded-xs text-primary-emphasis hover:bg-primary/14 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <HugeiconsIcon icon={UndoIcon} className="size-3" aria-hidden />
            </button>
          </Tooltip>
        )}
      </div>
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* CSS number field                                                    */
/* ------------------------------------------------------------------ */

export interface CssNumberFieldProps {
  b: StyleBinding
  prop: string
  label: string
  /** Unit added to typed or dragged numbers when the value has none (px). '' for unitless. */
  unit?: string
  step?: number
  min?: number
  max?: number
  sensitivity?: number
  /** Number to start dragging from when the value is a keyword (auto, normal). */
  fallback?: () => number
  /** Shows the value multiplied (opacity 0.5 → 50 %). */
  scale?: number
  suffix?: string
  /** Box model: compact, no label above. */
  compact?: boolean
  className?: string
}

export function CssNumberField({ b, prop, label, unit = 'px', step = 1, min, max, sensitivity, fallback, scale = 1, suffix, compact, className }: CssNumberFieldProps) {
  const id = useId()
  const group = useRef<number | undefined>(undefined)
  const raw = b.get(prop).trim()
  const parsed = parseCssNumber(raw)
  const valueUnit = parsed ? parsed.unit : unit
  // Two decimals are plenty to read; typing keeps any precision.
  const value = parsed ? Number((parsed.value * scale).toFixed(2)) : null
  const write = (n: number) => b.set(prop, `${formatNumber(n / scale, false, 4)}${valueUnit}`, group.current)
  const changed = b.changed(prop)

  const input = (
    <ScrubInput
      id={id}
      value={value}
      display={raw}
      unit={scale === 1 ? valueUnit : suffix}
      suffix={compact ? undefined : (suffix ?? (parsed ? valueUnit || undefined : undefined))}
      step={step}
      min={min}
      max={max}
      sensitivity={sensitivity}
      scrubFrom={fallback ? () => fallback() * scale : undefined}
      size={compact ? 'xs' : 'sm'}
      align={compact ? 'center' : 'left'}
      changed={changed}
      onChange={write}
      onText={(t) => {
        // "2rem", "auto", "50%": CSS as typed. A bare number gets the unit.
        const n = parseCssNumber(t)
        if (n && !n.unit && scale !== 1) return b.set(prop, formatNumber(n.value / scale, false, 4))
        return b.set(prop, t)
      }}
      onScrubStart={() => {
        group.current = b.controller.beginGroup()
      }}
      onScrubEnd={() => {
        group.current = undefined
      }}
      aria-label={compact ? label : undefined}
      title={compact ? `${label}: arraste para os lados ou clique para digitar` : undefined}
      className={cn(compact ? 'w-8' : 'w-full', className)}
    />
  )
  if (compact) return input
  return (
    <Field label={label} htmlFor={id} changed={changed} onReset={() => b.reset(prop)}>
      {input}
    </Field>
  )
}

/* ------------------------------------------------------------------ */
/* Colour                                                              */
/* ------------------------------------------------------------------ */

interface EyeDropperResult {
  sRGBHex: string
}
interface EyeDropperCtor {
  new (): { open: () => Promise<EyeDropperResult> }
}

export function ColorField({ b, prop, label }: { b: StyleBinding; prop: string; label: string }) {
  const id = useId()
  const [draft, setDraft] = useState<string | null>(null)
  const [invalid, setInvalid] = useState(false)
  const rgba = parseColor(b.computed(prop))
  const hex = rgba ? toHex(rgba) : '#000000'
  const transparent = !rgba || rgba.a === 0
  const shown = transparent ? 'transparent' : rgba && rgba.a < 0.995 ? `${hex} · ${Math.round(rgba.a * 100)}%` : hex
  const changed = b.changed(prop)
  const EyeDropper = typeof window !== 'undefined' ? (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper : undefined

  const commit = (text: string) => {
    const t = text.trim()
    setDraft(null)
    if (!t || t === shown) return
    if (b.set(prop, t)) setInvalid(false)
    else {
      setInvalid(true)
      setTimeout(() => setInvalid(false), 1400)
    }
  }

  return (
    <Field label={label} htmlFor={id} changed={changed} onReset={() => b.reset(prop)}>
      <div className="flex min-w-0 items-center gap-1.5">
        <span className={cn('relative grid size-control-sm shrink-0 place-items-center overflow-hidden rounded-md border border-border-strong', transparent && 'bg-checker')}>
          <span className="absolute inset-0" style={{ background: transparent ? undefined : b.computed(prop) }} aria-hidden />
          <input
            type="color"
            value={hex}
            aria-label={`${label}: escolher a cor`}
            onChange={(e) => b.set(prop, e.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </span>
        <input
          id={id}
          type="text"
          spellCheck={false}
          autoComplete="off"
          value={draft ?? shown}
          aria-invalid={invalid || undefined}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={(e) => {
            setDraft(e.target.value)
            e.target.select()
          }}
          onBlur={() => draft !== null && commit(draft)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              commit(draft ?? shown)
            } else if (e.key === 'Escape') {
              e.stopPropagation()
              setDraft(null)
              e.currentTarget.blur()
            }
          }}
          className={cn(
            'h-control-sm min-w-0 flex-1 rounded-md border bg-surface px-2 font-mono text-xs text-fg outline-none focus:border-ring',
            invalid ? 'border-error' : changed ? 'border-primary/60' : 'border-border hover:border-border-strong',
          )}
        />
        {EyeDropper && (
          <Tooltip content="Pegar uma cor da tela">
            <button
              type="button"
              aria-label={`${label}: pegar uma cor da tela`}
              onClick={() => {
                new EyeDropper()
                  .open()
                  .then((r) => b.set(prop, r.sRGBHex))
                  .catch(() => {
                    /* cancelled with Esc */
                  })
              }}
              className="grid size-control-sm shrink-0 place-items-center rounded-md border border-border text-fg-muted hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              <HugeiconsIcon icon={ColorPickerIcon} className="size-3.5" aria-hidden />
            </button>
          </Tooltip>
        )}
      </div>
    </Field>
  )
}

/* ------------------------------------------------------------------ */
/* Segmented choice (flex direction, alignment, shadow presets)        */
/* ------------------------------------------------------------------ */

export interface SegmentOption {
  value: string
  label: string
  icon?: IconSvgElement
  /** Text instead of an icon. */
  text?: string
}

export function Segmented({
  label,
  value,
  options,
  onChange,
  iconClassName,
  changed,
  onReset,
}: {
  label: string
  value: string
  options: SegmentOption[]
  onChange: (value: string) => void
  iconClassName?: string
  changed?: boolean
  onReset?: () => void
}) {
  const id = useId()
  return (
    <Field label={label} labelId={`${id}-l`} changed={changed} onReset={onReset}>
      <div role="group" aria-labelledby={`${id}-l`} className="flex w-full min-w-0 items-center gap-0.5 rounded-lg border border-border bg-background-subtle p-0.5">
        {options.map((o) => {
          const pressed = o.value === value
          const button = (
            <button
              key={o.value}
              type="button"
              aria-pressed={pressed}
              aria-label={o.icon ? o.label : undefined}
              onClick={() => onChange(o.value)}
              className={cn(
                'grid h-6 min-w-0 flex-1 place-items-center rounded-md px-1 text-2xs transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                pressed ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-border-strong' : 'text-fg-subtle hover:text-fg',
              )}
            >
              {o.icon ? <HugeiconsIcon icon={o.icon} className={cn('size-3.5', iconClassName)} aria-hidden /> : <span className="truncate">{o.text ?? o.label}</span>}
            </button>
          )
          return o.icon ? (
            <Tooltip key={o.value} content={o.label}>
              {button}
            </Tooltip>
          ) : (
            button
          )
        })}
      </div>
    </Field>
  )
}

/** A plain <select> styled like the kit: fast and native on phones. */
export function NativeSelect({
  b,
  prop,
  label,
  options,
}: {
  b: StyleBinding
  prop: string
  label: string
  options: { value: string; label: string }[]
}) {
  const id = useId()
  const value = b.get(prop).trim()
  const known = options.some((o) => o.value === value)
  const changed = b.changed(prop)
  return (
    <Field label={label} htmlFor={id} changed={changed} onReset={() => b.reset(prop)}>
      <span className="relative flex min-w-0">
        <select
          id={id}
          value={value}
          onChange={(e) => b.set(prop, e.target.value)}
          className={cn(
            'h-control-sm w-full min-w-0 appearance-none rounded-md border bg-surface pr-7 pl-2 font-mono text-xs text-fg outline-none focus:border-ring',
            changed ? 'border-primary/60' : 'border-border hover:border-border-strong',
          )}
        >
          {!known && <option value={value}>{value}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <HugeiconsIcon icon={ArrowDown01Icon} className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-fg-subtle" aria-hidden />
      </span>
    </Field>
  )
}
