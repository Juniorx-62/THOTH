import { useId } from 'react'
import type { Control } from '~/catalog/types'
import { Input, Select, Switch, Tabs } from '~/components/ui'
import { cn } from '~/lib/utils'

interface ControlFieldProps {
  name: string
  control: Control
  value: unknown
  onChange: (value: unknown) => void
}

/** Renders one schema-driven control (Playground props, Animation Lab params). */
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

  const label = (
    <div className="flex items-baseline justify-between gap-2">
      <label htmlFor={id} className="text-sm text-fg">
        {control.label}
      </label>
      <code className="font-mono text-2xs text-fg-subtle">{name}</code>
    </div>
  )

  return (
    <div className="flex flex-col gap-1.5">
      {label}
      {control.type === 'select' && (
        <Select id={id} size="sm" options={control.options} value={String(value)} onValueChange={onChange} aria-label={control.label} />
      )}
      {control.type === 'segmented' && (
        <Tabs
          aria-label={control.label}
          variant="segmented"
          size="sm"
          fullWidth
          items={control.options.map((o) => ({ id: o.value, label: o.label }))}
          value={String(value)}
          onValueChange={onChange}
        />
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
            className="h-1.5 min-w-0 flex-1 cursor-pointer accent-primary"
          />
          <span className="w-16 shrink-0 text-right font-mono text-xs text-fg-muted tabular-nums">
            {Number(value)}
            {/* Unidades com letras levam espaço ("300 ms"); símbolos ficam colados ("50%", "45°"). */}
            {control.unit ? (/^[a-z]/i.test(control.unit) ? ` ${control.unit}` : control.unit) : ''}
          </span>
        </div>
      )}
      {control.type === 'color' && (
        <div role="radiogroup" aria-label={control.label} className="flex flex-wrap gap-1.5">
          {control.options.map((o) => {
            const selected = value === o.value
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={o.label}
                title={o.label}
                onClick={() => onChange(o.value)}
                className={cn(
                  'grid size-7 place-items-center rounded-full border transition-[box-shadow] focus-visible:outline-2 focus-visible:outline-ring',
                  selected ? 'border-fg ring-2 ring-fg/15' : 'border-border-strong',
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
