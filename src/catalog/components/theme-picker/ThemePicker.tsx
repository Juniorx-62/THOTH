import { useId, useState, type CSSProperties, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Tick02Icon } from '@hugeicons/core-free-icons'
import { chosenValue, resolveLayers, schemeVariables, type BaseTheme, type SchemeColors, type SchemeLayer } from './scheme'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type { SchemeColors } from './scheme'

export interface ThemeChoice<V extends string = string> {
  value: V
  /** Name of the theme or scheme, also its accessible name. */
  label: string
  description?: ReactNode
  /**
   * Which THOTH theme paints the miniature, through `data-theme`: “dark”
   * (default), “light”, or “system” (both, cut along a diagonal).
   */
  theme?: BaseTheme | 'system'
  /** An example scheme: colours that replace the ones of `theme` in the miniature. */
  colors?: Partial<SchemeColors>
  disabled?: boolean
}

export interface ThemePickerProps<V extends string = string> {
  /** What is being chosen, e.g. "Aparência do painel". Always the accessible name of the group. */
  label: string
  options: ThemeChoice<V>[]
  /** The chosen option (controlled). */
  value?: V
  /** The option chosen at the start (uncontrolled). The first one when omitted. */
  defaultValue?: V
  onValueChange?: (value: V) => void
  /** “grid” wraps the cards over as many rows as needed; “reel” keeps one row you scroll sideways. */
  layout?: 'grid' | 'reel'
  /** Hide the visible legend (it stays the group's accessible name). */
  hideLabel?: boolean
  disabled?: boolean
  /** Sends the chosen value with a form. */
  name?: string
  className?: string
}

/** A small dashboard (sidebar, card, button) drawn with the colours of one layer. No text, so it scales to any card. */
function Mini({ layer }: { layer: SchemeLayer }) {
  return (
    <span data-theme={layer.theme} style={schemeVariables(layer.colors) as CSSProperties} className="flex size-full flex-col bg-(--tp-bg)">
      <span className="flex h-4 shrink-0 items-center gap-1.5 bg-(--tp-side) px-2 shadow-[0_1px_0_0_var(--tp-line)]">
        <span className="size-2 rounded-xs bg-(--tp-select)" />
        <span className="h-1 w-8 rounded-full bg-(--tp-text)" />
      </span>
      <span className="flex min-h-0 flex-1">
        <span className="flex w-1/4 shrink-0 flex-col gap-1.5 bg-(--tp-side) p-1.5 shadow-[1px_0_0_0_var(--tp-line)]">
          <span className="h-1.5 rounded-full bg-(--tp-select)" />
          <span className="h-1.5 w-4/5 rounded-full bg-(--tp-muted) opacity-60" />
          <span className="h-1.5 w-3/5 rounded-full bg-(--tp-muted) opacity-60" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-2 p-2">
          <span className="h-1.5 w-1/2 shrink-0 rounded-full bg-(--tp-text)" />
          <span className="flex min-h-0 flex-1 flex-col justify-between gap-1 rounded-xs bg-(--tp-card) p-1.5 ring-1 ring-(--tp-line)">
            <span className="flex flex-col gap-1">
              <span className="h-1 w-full rounded-full bg-(--tp-muted) opacity-60" />
              <span className="h-1 w-3/4 rounded-full bg-(--tp-muted) opacity-60" />
            </span>
            <span className="h-2.5 w-2/5 rounded-xs bg-(--tp-accent)" />
          </span>
        </span>
      </span>
    </span>
  )
}

/**
 * Choose a theme or colour scheme by looking at it: each option is a live
 * miniature of a dashboard painted with the real tokens of that theme (set
 * with `data-theme`) or with the colours of an example scheme. Real radio
 * inputs, so arrow keys change the choice, Tab enters and leaves the group
 * and screen readers say which one is selected.
 */
export function ThemePicker<V extends string = string>({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  layout = 'grid',
  hideLabel,
  disabled,
  name,
  className,
}: ThemePickerProps<V>) {
  const id = useId()
  const [inner, setInner] = useState<V | undefined>(defaultValue)
  const current = chosenValue(options, value ?? inner)
  const choose = (v: V) => {
    if (value === undefined) setInner(v)
    onValueChange?.(v)
  }

  return (
    <fieldset disabled={disabled} className={cx('min-w-0', className)}>
      <legend className={cx('mb-2 text-sm font-medium text-fg', hideLabel && 'sr-only')}>{label}</legend>
      <div
        className={cx(
          layout === 'reel'
            ? '-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-1 px-1 py-1.5'
            : 'grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3',
        )}
      >
        {options.map((o) => {
          const checked = o.value === current
          const off = disabled || o.disabled
          const labelId = `${id}-${o.value}-label`
          const descId = `${id}-${o.value}-desc`
          const layers = resolveLayers(o.theme, o.colors)
          return (
            <label
              key={o.value}
              className={cx(
                'relative flex min-w-0 cursor-pointer flex-col gap-2 rounded-xl border p-2 transition-colors',
                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                layout === 'reel' && 'w-40 shrink-0 snap-start',
                checked ? 'border-accent bg-accent/10 shadow-[0_0_0_1px_var(--color-accent)]' : 'border-border bg-surface hover:border-border-strong',
                off && 'cursor-not-allowed opacity-55 hover:border-border',
              )}
            >
              <input
                type="radio"
                name={name ?? id}
                value={o.value}
                checked={checked}
                disabled={off}
                onChange={() => choose(o.value)}
                aria-labelledby={labelId}
                aria-describedby={o.description ? descId : undefined}
                className="sr-only"
              />
              <span aria-hidden className="relative block aspect-4/3 overflow-hidden rounded-lg ring-1 ring-border">
                {layers.length === 1 ? (
                  <Mini layer={layers[0]} />
                ) : (
                  <>
                    <span className="absolute inset-0">
                      <Mini layer={layers[0]} />
                    </span>
                    <span className="absolute inset-0 [clip-path:polygon(100%_0,100%_100%,0_100%)]">
                      <Mini layer={layers[1]} />
                    </span>
                  </>
                )}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5 px-1 pb-1">
                <span className="flex items-center justify-between gap-2 text-sm font-medium text-fg">
                  <span id={labelId} className="min-w-0 break-words">
                    {o.label}
                  </span>
                  <span
                    aria-hidden
                    className={cx('grid size-4 shrink-0 place-items-center rounded-full border', checked ? 'border-accent bg-accent text-accent-fg' : 'border-border-strong')}
                  >
                    {checked && <HugeiconsIcon icon={Tick02Icon} className="size-3" />}
                  </span>
                </span>
                {o.description && (
                  <span id={descId} className="text-xs text-fg-muted">
                    {o.description}
                  </span>
                )}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
