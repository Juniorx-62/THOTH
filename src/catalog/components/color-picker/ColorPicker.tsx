import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/* ---------------------------------------------------------------------- */
/* Colour maths (no library)                                               */
/* ---------------------------------------------------------------------- */

/** Hue 0–360, saturation and value (brightness) 0–100, alpha 0–1. */
export interface Hsva {
  h: number
  s: number
  v: number
  a: number
}

const clamp = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, n))

function rgbToHsv(r: number, g: number, b: number) {
  const [rr, gg, bb] = [r / 255, g / 255, b / 255]
  const max = Math.max(rr, gg, bb)
  const d = max - Math.min(rr, gg, bb)
  let h = 0
  if (d) h = max === rr ? ((gg - bb) / d) % 6 : max === gg ? (bb - rr) / d + 2 : (rr - gg) / d + 4
  return { h: (h * 60 + 360) % 360, s: max ? (d / max) * 100 : 0, v: max * 100 }
}

export function hsvToRgb({ h, s, v }: Pick<Hsva, 'h' | 's' | 'v'>): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return Math.round((v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
  }
  return [f(5), f(3), f(1)]
}

/** "#3F63E6", "#3f6", "3F63E680" → HSVA. Returns null for anything else. */
export function hexToHsva(hex: string): Hsva | null {
  const m = hex.trim().replace(/^#/, '')
  if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(m)) return null
  const full = m.length <= 4 ? m.replace(/./g, (c) => c + c) : m
  const n = (i: number) => parseInt(full.slice(i, i + 2), 16)
  return { ...rgbToHsv(n(0), n(2), n(4)), a: full.length === 8 ? n(6) / 255 : 1 }
}

/** HSVA → "#RRGGBB", or "#RRGGBBAA" when not fully opaque. */
export function hsvaToHex(c: Hsva): string {
  const hex = [...hsvToRgb(c), ...(c.a < 1 ? [Math.round(c.a * 255)] : [])].map((x) => x.toString(16).padStart(2, '0')).join('')
  return `#${hex}`.toUpperCase()
}

const normalize = (hex: string) => {
  const c = hexToHsva(hex)
  return c ? hsvaToHex(c) : null
}

/** Rough colour name for screen readers: "azul", "verde"… */
function hueName(h: number) {
  const names: Array<[number, string]> = [
    [15, 'vermelho'],
    [45, 'laranja'],
    [70, 'amarelo'],
    [160, 'verde'],
    [200, 'ciano'],
    [255, 'azul'],
    [290, 'roxo'],
    [335, 'rosa'],
    [361, 'vermelho'],
  ]
  return names.find(([max]) => h < max)?.[1] ?? 'vermelho'
}

/** Black or white, whichever reads better on top of the colour (for the check mark). */
const inkOn = (c: Hsva) => {
  const [r, g, b] = hsvToRgb(c)
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 && c.a > 0.5 ? 'text-black' : 'text-white'
}

/* ---------------------------------------------------------------------- */
/* Pointer dragging shared by the area and the sliders                     */
/* ---------------------------------------------------------------------- */

function useDrag(onMove: (x: number, y: number) => void) {
  const latest = useRef(onMove)
  latest.current = onMove
  const track = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    latest.current(clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1))
  }
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      e.currentTarget.focus({ preventScroll: true })
      track(e)
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) track(e)
    },
  }
}

/** Arrow keys (Shift = ×10), PageUp/PageDown (×10), Home/End: shared by the sliders. */
function stepFromKey(e: KeyboardEvent): { delta?: number; to?: 'min' | 'max' } | null {
  const big = e.shiftKey ? 10 : 1
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') return { delta: big }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') return { delta: -big }
  if (e.key === 'PageUp') return { delta: 10 }
  if (e.key === 'PageDown') return { delta: -10 }
  if (e.key === 'Home') return { to: 'min' }
  if (e.key === 'End') return { to: 'max' }
  return null
}

const checker: CSSProperties = {
  backgroundImage: 'repeating-conic-gradient(var(--color-muted) 0% 25%, var(--color-surface-elevated) 0% 50%)',
  backgroundSize: '10px 10px',
}

// White ring plus a thin dark one: the thumb stays visible on any colour.
const thumb = 'pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm ring-1 ring-black/40'
const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface'

/* ---------------------------------------------------------------------- */

export interface ColorPickerProps {
  /** Name of the colour being chosen, e.g. "Cor da marca". */
  label: string
  /** Hex colour: #RRGGBB, or #RRGGBBAA with transparency. */
  value: string
  onValueChange: (hex: string) => void
  /** Adds the transparency slider; the value gains two hex digits. */
  alpha?: boolean
  /** Ready-made colours shown as swatches. */
  presets?: Array<string | { value: string; label: string }>
  /** Show the copy button next to the hex field. */
  copyable?: boolean
  disabled?: boolean
  className?: string
}

/**
 * Colour picker without dependencies: a saturation and brightness area, a hue
 * slider, optional transparency, a hex field, ready-made swatches and a copy
 * button. Every slider works with mouse, touch and keyboard.
 */
export function ColorPicker({ label, value, onValueChange, alpha = false, presets, copyable = true, disabled = false, className }: ColorPickerProps) {
  const id = useId()
  const [hsva, setHsva] = useState<Hsva>(() => hexToHsva(value) ?? { h: 226, s: 73, v: 90, a: 1 })
  // The hue survives greys and black (where the hex has no hue) because we keep HSVA, not the hex.
  const lastHex = useRef(normalize(value))
  const color = alpha ? hsva : { ...hsva, a: 1 }
  const hex = hsvaToHex(color)
  const [draft, setDraft] = useState(hex)
  const [editingHex, setEditingHex] = useState(false)
  const [copied, setCopied] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // A new value from outside (not one we just sent) moves the controls.
  useEffect(() => {
    const next = normalize(value)
    if (!next || next === lastHex.current) return
    lastHex.current = next
    const c = hexToHsva(next)
    if (c) setHsva(c)
  }, [value])

  useEffect(() => {
    if (!editingHex) setDraft(hex)
  }, [hex, editingHex])

  useEffect(() => () => clearTimeout(copyTimer.current), [])

  const update = (next: Hsva) => {
    if (disabled) return
    setHsva(next)
    const out = hsvaToHex(alpha ? next : { ...next, a: 1 })
    if (out === lastHex.current) return
    lastHex.current = out
    onValueChange(out)
  }

  const area = useDrag((x, y) => update({ ...hsva, s: x * 100, v: (1 - y) * 100 }))
  const hue = useDrag((x) => update({ ...hsva, h: x * 360 }))
  const opacity = useDrag((x) => update({ ...hsva, a: Math.round(x * 100) / 100 }))

  const onAreaKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const big = e.shiftKey ? 10 : 1
    const moves: Record<string, Partial<Hsva>> = {
      ArrowLeft: { s: hsva.s - big },
      ArrowRight: { s: hsva.s + big },
      ArrowUp: { v: hsva.v + big },
      ArrowDown: { v: hsva.v - big },
      PageUp: { v: hsva.v + 10 },
      PageDown: { v: hsva.v - 10 },
      Home: { s: 0 },
      End: { s: 100 },
    }
    const m = moves[e.key]
    if (!m) return
    e.preventDefault()
    update({ ...hsva, s: clamp(Math.round(m.s ?? hsva.s)), v: clamp(Math.round(m.v ?? hsva.v)) })
  }

  const onHueKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = stepFromKey(e)
    if (!step) return
    e.preventDefault()
    update({ ...hsva, h: step.to ? (step.to === 'min' ? 0 : 360) : clamp(Math.round(hsva.h) + (step.delta ?? 0), 0, 360) })
  }

  const onAlphaKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = stepFromKey(e)
    if (!step) return
    e.preventDefault()
    const pct = step.to ? (step.to === 'min' ? 0 : 100) : clamp(Math.round(hsva.a * 100) + (step.delta ?? 0))
    update({ ...hsva, a: pct / 100 })
  }

  const commitDraft = () => {
    setEditingHex(false)
    const c = hexToHsva(draft)
    if (c) update(alpha ? c : { ...c, a: 1 })
    else setDraft(hex)
  }

  const copy = async () => {
    let ok = true
    try {
      await navigator.clipboard.writeText(hex)
    } catch {
      ok = false
    }
    setCopied(ok ? 'copied' : 'failed')
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopied('idle'), 1600)
  }

  const pure = `hsl(${hsva.h} 100% 50%)`
  const [r, g, b] = hsvToRgb(color)
  const s = Math.round(hsva.s)
  const v = Math.round(hsva.v)
  const h = Math.round(hsva.h)
  const a = Math.round(color.a * 100)
  const slider = cx('relative h-6 cursor-pointer touch-none select-none rounded-full', focusRing)

  return (
    <div
      role="group"
      aria-labelledby={`${id}-label`}
      aria-disabled={disabled || undefined}
      className={cx('flex w-[min(288px,100%)] flex-col gap-3 rounded-xl border border-border bg-surface p-3 shadow-xs', disabled && 'pointer-events-none opacity-50', className)}
    >
      <div className="flex items-center justify-between gap-2">
        <span id={`${id}-label`} className="text-sm font-medium text-fg">
          {label}
        </span>
        <span className="font-mono text-xs text-fg-subtle tabular-nums">
          {alpha && color.a < 1 ? `rgba(${r}, ${g}, ${b}, ${color.a.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')})` : `rgb(${r}, ${g}, ${b})`}
        </span>
      </div>

      {/* Saturation (x) and brightness (y) */}
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label="Saturação e brilho"
        aria-roledescription="seletor bidimensional"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={s}
        aria-valuetext={`Saturação ${s}%, brilho ${v}%`}
        onKeyDown={onAreaKey}
        {...area}
        className={cx('relative h-36 cursor-crosshair touch-none rounded-lg select-none', focusRing)}
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), ${pure}` }}
      >
        <span className={thumb} style={{ left: `${hsva.s}%`, top: `${100 - hsva.v}%`, background: hsvaToHex({ ...hsva, a: 1 }) }} />
      </div>

      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {/* Hue */}
          <div
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label="Matiz"
            aria-valuemin={0}
            aria-valuemax={360}
            aria-valuenow={h}
            aria-valuetext={`${h} graus, ${hueName(h)}`}
            aria-orientation="horizontal"
            onKeyDown={onHueKey}
            {...hue}
            className={slider}
          >
            <span
              aria-hidden
              className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 rounded-full"
              style={{ background: 'linear-gradient(to right, #f00 0%, #ff0 16.7%, #0f0 33.3%, #0ff 50%, #00f 66.7%, #f0f 83.3%, #f00 100%)' }}
            />
            <span className={cx(thumb, 'top-1/2')} style={{ left: `${(hsva.h / 360) * 100}%`, background: pure }} />
          </div>

          {/* Transparency */}
          {alpha && (
            <div
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-label="Opacidade"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={a}
              aria-valuetext={`${a}% de opacidade`}
              aria-orientation="horizontal"
              onKeyDown={onAlphaKey}
              {...opacity}
              className={slider}
            >
              <span aria-hidden className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 overflow-hidden rounded-full" style={checker}>
                <span className="absolute inset-0" style={{ background: `linear-gradient(to right, rgb(${r} ${g} ${b} / 0), rgb(${r} ${g} ${b}))` }} />
              </span>
              <span className={cx(thumb, 'top-1/2')} style={{ left: `${color.a * 100}%`, background: `rgb(${r} ${g} ${b} / ${color.a})` }} />
            </div>
          )}
        </div>
        <span aria-hidden className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-border-strong" style={checker}>
          <span className="absolute inset-0" style={{ background: hex }} />
        </span>
      </div>

      <div className="flex items-end gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <label htmlFor={`${id}-hex`} className="text-xs font-medium text-fg-muted">
            Hex
          </label>
          <input
            id={`${id}-hex`}
            value={draft}
            disabled={disabled}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="characters"
            maxLength={alpha ? 9 : 7}
            aria-invalid={/[^#0-9A-F]/i.test(draft) || undefined}
            onFocus={(e) => {
              setEditingHex(true)
              e.currentTarget.select()
            }}
            onChange={(e) => {
              const text = e.target.value.toUpperCase()
              setDraft(text)
              // Apply as soon as the code is complete; shorter forms (#FFF) apply on Enter or on leaving.
              const digits = text.replace(/^#/, '')
              if (digits.length === 6 || (alpha && digits.length === 8)) {
                const c = hexToHsva(text)
                if (c) update(alpha ? c : { ...c, a: 1 })
              }
            }}
            onBlur={commitDraft}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitDraft()
              if (e.key === 'Escape') {
                setDraft(hex)
                setEditingHex(false)
              }
            }}
            className={cx(
              'h-control-md w-full min-w-0 rounded-md border border-border-strong bg-background px-2.5 font-mono text-sm text-fg uppercase tabular-nums pointer-coarse:text-base',
              'focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none aria-invalid:border-error',
            )}
          />
        </div>
        {copyable && (
          <button
            type="button"
            onClick={copy}
            disabled={disabled}
            className={cx(
              'inline-flex h-control-md shrink-0 items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 text-sm font-medium text-secondary-fg transition-colors hover:bg-secondary-hover',
              'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-4',
              copied === 'copied' && 'text-success',
              copied === 'failed' && 'text-error',
            )}
          >
            {copied === 'copied' ? <HugeiconsIcon icon={Tick02Icon} aria-hidden /> : copied === 'failed' ? <HugeiconsIcon icon={Cancel01Icon} aria-hidden /> : <HugeiconsIcon icon={Copy01Icon} aria-hidden />}
            {copied === 'copied' ? 'Copiado' : copied === 'failed' ? 'Falhou' : 'Copiar'}
          </button>
        )}
        <span className="sr-only" aria-live="polite">
          {copied === 'copied' ? `${hex} copiado para a área de transferência` : copied === 'failed' ? 'Não foi possível copiar. Selecione o código e copie manualmente.' : ''}
        </span>
      </div>

      {presets && presets.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span id={`${id}-presets`} className="text-xs font-medium text-fg-muted">
            Cores prontas
          </span>
          <div role="group" aria-labelledby={`${id}-presets`} className="flex flex-wrap gap-1.5">
            {presets.map((p) => {
              const item = typeof p === 'string' ? { value: p, label: p.toUpperCase() } : p
              const c = hexToHsva(item.value)
              if (!c) return null
              const itemHex = hsvaToHex(alpha ? c : { ...c, a: 1 })
              const current = itemHex === hex
              return (
                <Swatch
                  key={item.value}
                  label={`${item.label}${item.label.toUpperCase() === itemHex ? '' : ` (${itemHex})`}${current ? ', cor atual' : ''}`}
                  color={itemHex}
                  current={current}
                  ink={inkOn(c)}
                  disabled={disabled}
                  onClick={() => update(alpha ? c : { ...c, a: 1 })}
                />
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function Swatch({ label, color, current, ink, disabled, onClick }: { label: string; color: string; current: boolean; ink: string; disabled: boolean; onClick: () => void }): ReactNode {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cx(
        'relative grid size-7 place-items-center overflow-hidden rounded-md border border-fg/20 transition-transform duration-150 hover:scale-110',
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
        current && 'ring-2 ring-fg ring-offset-2 ring-offset-surface',
      )}
      style={checker}
    >
      <span aria-hidden className="absolute inset-0" style={{ background: color }} />
      {current && <HugeiconsIcon icon={Tick02Icon} aria-hidden strokeWidth={3} className={cx('relative size-3.5', ink)} />}
    </button>
  )
}
