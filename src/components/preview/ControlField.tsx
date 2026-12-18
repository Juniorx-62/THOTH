import { useId, type KeyboardEvent, type PointerEvent } from 'react'
import type { Control } from '~/catalog/types'
import { Input, SegmentedControl, Select, Switch } from '~/components/ui'
import { beginScrub } from './scrub'
import { ScrubInput } from './ScrubInput'
import { cn } from '~/lib/utils'

interface ControlFieldProps {
  name: string
  control: Control
  value: unknown
  onChange: (value: unknown) => void
}

/** Renders one schema-driven control (Playground props, Animation Lab params). */
/**
 * A segmented control only while its options fit side by side in the narrowest panel (about 280 px):
 * more than four options, or long labels, become a list ("Só ícone pequeno" used to be cut off on a phone).
 */
const crowded = (options: { label: string }[]) => options.length > 4 || options.reduce((n, o) => n + o.label.length, 0) > 30

export function ControlField({ name, control, value, onChange }: ControlFieldProps) {
  const id = useId()

  if (control.type === 'boolean') {
    return (
      <div className="flex items-center justify-between gap-3 py-1">
        <div className="flex min-w-0 flex-col">
          <span className="text-sm text-fg" id={`${id}-l`}>
            {control.label}
          </span>
          {control.description && <span className="text-xs text-fg-subtle">{control.description}</span>}
        </div>
        <Switch checked={Boolean(value)} onCheckedChange={onChange} size="sm" aria-label={control.label} />
      </div>
    )
  }

  // Numbers change by dragging the label sideways (Shift ×10, Alt ×0.1), like Figma.
  const number = control.type === 'number' ? control : null
  const step = number?.step ?? 1
  const sensitivity = number ? Math.min(8, Math.max(1, 240 / Math.max(1, (number.max - number.min) / step))) : 2
  const scrubLabel = (e: PointerEvent<HTMLLabelElement>) => {
    if (!number || (e.pointerType === 'mouse' && e.button !== 0)) return
    beginScrub(e.nativeEvent, e.currentTarget, { value: () => Number(value), onChange, step, min: number.min, max: number.max, sensitivity })
  }

  // A choice made of buttons (segmented, colours) has no single field to point a <label> at: the group carries
  // the name itself, so the visible title is plain text there.
  const segmented = control.type === 'segmented' && !crowded(control.options)
  const group = segmented || control.type === 'color'
  const label = (
    <div className="flex items-baseline justify-between gap-2">
      {group ? (
        <span className="text-sm text-fg">{control.label}</span>
      ) : (
        <label
          htmlFor={id}
          onPointerDown={number ? scrubLabel : undefined}
          title={number ? 'Arraste para os lados para mudar o valor' : undefined}
          className={cn('text-sm text-fg', number && 'cursor-ew-resize touch-pan-y select-none')}
        >
          {control.label}
        </label>
      )}
      <code className="font-mono text-2xs text-fg-subtle">{name}</code>
    </div>
  )

  // Colours are a radio group: one tab stop, the arrows move and choose (as in SegmentedControl).
  const colorKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (control.type !== 'color') return
    const values = control.options.map((o) => o.value)
    const at = Math.max(0, values.indexOf(String(value)))
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowDown' ? at + 1
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? at - 1
      : e.key === 'Home' ? 0
      : e.key === 'End' ? values.length - 1
      : null
    if (next === null) return
    e.preventDefault()
    const v = values[(next + values.length) % values.length]
    onChange(v)
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${CSS.escape(v)}"]`)?.focus()
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label}
      {(control.type === 'select' || (control.type === 'segmented' && crowded(control.options))) && (
        <Select id={id} size="sm" options={control.options} value={String(value)} onValueChange={onChange} aria-label={control.label} />
      )}
      {segmented && (
        // A radio group, not tabs: choosing a value shows no panel, and "aba 1 de 4" told screen readers otherwise.
        <SegmentedControl label={control.label} size="sm" fullWidth options={control.options} value={String(value)} onValueChange={onChange} />
      )}
      {control.type === 'text' && (
        <Input id={id} inputSize="sm" value={String(value ?? '')} placeholder={control.placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
      {control.type === 'number' && (
        <div className="flex items-center gap-3">
          <input
            id={id}
            type="range"
            min={control.min}
            max={control.max}
            step={control.step ?? 1}
            value={Number(value)}
            onChange={(e) => onChange(Number(e.target.value))}
            className="h-6 min-w-0 flex-1 cursor-pointer accent-primary"
          />
          <ScrubInput
            value={Number(value)}
            unit={control.unit}
            suffix={control.unit}
            min={control.min}
            max={control.max}
            step={step}
            sensitivity={sensitivity}
            comma
            onChange={onChange}
            aria-label={`${control.label}: valor exato`}
            title="Digite o valor, arraste para os lados ou use as setas ↑ ↓"
            className={control.unit ? 'w-20 shrink-0' : 'w-16 shrink-0'}
          />
        </div>
      )}
      {control.type === 'color' && (
        <div role="radiogroup" aria-label={control.label} onKeyDown={colorKeys} className="flex flex-wrap gap-2 p-0.5">
          {control.options.map((o, i) => {
            const selected = value === o.value
            // With no colour chosen yet, the first one takes the tab stop.
            const tabStop = selected || (i === 0 && !control.options.some((c) => c.value === value))
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                data-value={o.value}
                aria-checked={selected}
                aria-label={o.label}
                title={o.label}
                tabIndex={tabStop ? 0 : -1}
                onClick={() => onChange(o.value)}
                className={cn(
                  // The chosen colour gets a solid ring in the text colour, set apart from the swatch; the focus
                  // ring (yellow) sits further out, so a focused swatch never reads as a second chosen one.
                  'grid size-7 pointer-coarse:size-11 place-items-center rounded-full border transition-[box-shadow] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
                  selected ? 'border-transparent ring-2 ring-fg ring-offset-2 ring-offset-surface' : 'border-border-strong hover:border-fg-muted',
                )}
              >
                <span className="size-4 rounded-full" style={{ background: `var(--color-${o.value}, ${o.value})` }} />
              </button>
            )
          })}
        </div>
      )}
      {control.description && <span className="text-xs text-fg-subtle">{control.description}</span>}
    </div>
  )
}
