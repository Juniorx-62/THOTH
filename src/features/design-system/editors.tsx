import { useEffect, useMemo, useState } from 'react'
import { colorTokenMeta, colorTokenNames, typeScale, type ColorTokenName, type ThemeName } from '@brand/tokens/source'
import { CopyButton, Select } from '~/components/ui'
import { contrastGrade, contrastRatio, normalizeHex } from '~/lib/color'
import { monoFonts, radiusKeys, sansFonts, shadowKeys, type TokenSet } from '~/data/models/token-set'
import { cn } from '~/lib/utils'

type Update = (updater: (s: TokenSet) => TokenSet) => void

interface EditorProps {
  set: TokenSet
  theme: ThemeName
  readOnly: boolean
  update: Update
}

/* ---------------------------------------------------------------- Colours */

function HexInput({ value, onCommit, disabled, label }: { value: string; onCommit: (hex: string) => void; disabled: boolean; label: string }) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  const invalid = normalizeHex(draft) === null
  return (
    <input
      value={draft}
      disabled={disabled}
      aria-label={`${label} hex value`}
      aria-invalid={invalid || undefined}
      onChange={(e) => {
        setDraft(e.target.value)
        const hex = normalizeHex(e.target.value)
        if (hex) onCommit(hex)
      }}
      onBlur={() => setDraft(value)}
      className="h-7 w-[5.5rem] rounded-md border border-border bg-surface px-2 font-mono text-xs text-fg uppercase focus-visible:border-primary focus-visible:outline-none disabled:opacity-60 aria-invalid:border-error"
    />
  )
}

const contrastPairs: Array<{ fg: ColorTokenName; bg: ColorTokenName; label: string }> = [
  { fg: 'fg', bg: 'background', label: 'Text on background' },
  { fg: 'fg-muted', bg: 'surface', label: 'Secondary text on surface' },
  { fg: 'fg-subtle', bg: 'surface', label: 'Tertiary text on surface' },
  { fg: 'primary-fg', bg: 'primary', label: 'Primary button label' },
  { fg: 'primary-emphasis', bg: 'background', label: 'Link on background' },
  { fg: 'accent-fg', bg: 'accent', label: 'Accent label' },
  { fg: 'error', bg: 'surface', label: 'Error text on surface' },
  { fg: 'success', bg: 'surface', label: 'Success text on surface' },
]

function GradeBadge({ ratio }: { ratio: number }) {
  const grade = contrastGrade(ratio)
  return (
    <span
      className={cn(
        'inline-flex h-5 w-16 items-center justify-center rounded-md font-mono text-2xs font-medium',
        grade === 'AAA' || grade === 'AA' ? 'bg-success/14 text-success' : grade === 'AA Large' ? 'bg-warning/14 text-warning' : 'bg-error/14 text-error',
      )}
    >
      {grade}
    </span>
  )
}

export function ColorsEditor({ set, theme, readOnly, update }: EditorProps) {
  const scale = set.colors[theme]
  const groups = useMemo(() => {
    const g = new Map<string, ColorTokenName[]>()
    for (const n of colorTokenNames) {
      const k = colorTokenMeta[n].group
      g.set(k, [...(g.get(k) ?? []), n])
    }
    return [...g.entries()]
  }, [])

  const setColor = (name: ColorTokenName, hex: string) =>
    update((s) => ({ ...s, colors: { ...s.colors, [theme]: { ...s.colors[theme], [name]: hex } } }))

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="contrast-h">
        <h3 id="contrast-h" className="inscription mb-3 text-fg-subtle">
          Contrast · WCAG 2.2
        </h3>
        <div className="overflow-hidden rounded-xl border border-border">
          {contrastPairs.map((p) => {
            const ratio = contrastRatio(scale[p.fg], scale[p.bg])
            return (
              <div key={p.label} className="flex items-center gap-3 border-b border-border px-3 py-2 last:border-0">
                <span
                  className="grid h-7 w-10 shrink-0 place-items-center rounded-md border border-border text-xs font-semibold"
                  style={{ background: scale[p.bg], color: scale[p.fg] }}
                  aria-hidden
                >
                  Aa
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-fg-muted">{p.label}</span>
                <span className="font-mono text-xs text-fg tabular-nums">{ratio.toFixed(2)}:1</span>
                <GradeBadge ratio={ratio} />
              </div>
            )
          })}
        </div>
      </section>

      {groups.map(([group, names]) => (
        <section key={group} aria-label={group}>
          <h3 className="inscription mb-3 text-fg-subtle">{group}</h3>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
            {names.map((name) => (
              <div key={name} className="flex items-center gap-3 rounded-lg px-1 py-1 hover:bg-muted/40">
                <label className="relative size-8 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border-strong shadow-xs">
                  <span className="absolute inset-0" style={{ background: scale[name] }} />
                  <input
                    type="color"
                    value={scale[name].slice(0, 7)}
                    disabled={readOnly}
                    aria-label={`${colorTokenMeta[name].label} colour`}
                    onChange={(e) => setColor(name, e.target.value.toUpperCase())}
                    className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
                  />
                </label>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm text-fg">{colorTokenMeta[name].label}</span>
                  <code className="truncate font-mono text-2xs text-fg-subtle">--color-{name}</code>
                </div>
                <HexInput value={scale[name]} disabled={readOnly} label={colorTokenMeta[name].label} onCommit={(hex) => setColor(name, hex)} />
                <CopyButton size="sm" value={scale[name]} label={`Copy ${name} value`} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------- Typography */

function NumberCell({ value, onChange, step, min, max, disabled, label, suffix }: { value: number; onChange: (n: number) => void; step: number; min: number; max: number; disabled: boolean; label: string; suffix: string }) {
  return (
    <label className="flex items-center gap-1 rounded-md border border-border bg-surface pr-1.5 focus-within:border-primary">
      <span className="sr-only">{label}</span>
      <input
        type="number"
        value={value}
        step={step}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(e) => {
          const n = Number(e.target.value)
          if (!Number.isNaN(n)) onChange(n)
        }}
        className="h-7 w-14 bg-transparent px-1.5 text-right font-mono text-xs text-fg tabular-nums outline-none disabled:opacity-60"
      />
      <span className="font-mono text-3xs text-fg-subtle">{suffix}</span>
    </label>
  )
}

export function TypographyEditor({ set, readOnly, update }: EditorProps) {
  const sansId = sansFonts.find((f) => f.stack === set.typography.sans)?.id ?? 'geist'
  const monoId = monoFonts.find((f) => f.stack === set.typography.mono)?.id ?? 'geist-mono'
  const steps = Object.keys(typeScale)

  const setStep = (k: string, field: 'size' | 'lineHeight' | 'tracking', v: number) =>
    update((s) => ({ ...s, typography: { ...s.typography, scale: { ...s.typography.scale, [k]: { ...s.typography.scale[k], [field]: v } } } }))

  return (
    <div className="flex flex-col gap-8">
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm text-fg">Sans — UI, headings, body</span>
          <Select
            aria-label="Sans font"
            disabled={readOnly}
            options={sansFonts.map((f) => ({ value: f.id, label: f.label }))}
            value={sansId}
            onValueChange={(id) => update((s) => ({ ...s, typography: { ...s.typography, sans: sansFonts.find((f) => f.id === id)!.stack } }))}
          />
          <p className="text-2xl font-semibold tracking-tight text-fg" style={{ fontFamily: set.typography.sans }}>
            Thoth weighs the heart
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm text-fg">Mono — code, data, inscriptions</span>
          <Select
            aria-label="Mono font"
            disabled={readOnly}
            options={monoFonts.map((f) => ({ value: f.id, label: f.label }))}
            value={monoId}
            onValueChange={(id) => update((s) => ({ ...s, typography: { ...s.typography, mono: monoFonts.find((f) => f.id === id)!.stack } }))}
          />
          <p className="text-lg text-fg" style={{ fontFamily: set.typography.mono }}>
            const cubit = 28 // digits
          </p>
        </div>
      </section>

      <section aria-label="Type scale" className="flex flex-col gap-2">
        <h3 className="inscription mb-1 text-fg-subtle">Scale</h3>
        {steps.map((k) => {
          const v = set.typography.scale[k]
          return (
            <div key={k} className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-3">
              <div className="flex flex-wrap items-center gap-2">
                <code className="w-20 font-mono text-xs text-fg">text-{k}</code>
                <span className="mr-auto truncate text-xs text-fg-subtle">{typeScale[k].usage}</span>
                <NumberCell label={`${k} size`} value={v.size} step={0.5} min={8} max={96} suffix="px" disabled={readOnly} onChange={(n) => setStep(k, 'size', n)} />
                <NumberCell label={`${k} line height`} value={v.lineHeight} step={1} min={8} max={120} suffix="lh" disabled={readOnly} onChange={(n) => setStep(k, 'lineHeight', n)} />
                <NumberCell label={`${k} tracking`} value={v.tracking} step={0.001} min={-0.1} max={0.2} suffix="em" disabled={readOnly} onChange={(n) => setStep(k, 'tracking', n)} />
              </div>
              <p
                className="truncate text-fg"
                style={{ fontFamily: set.typography.sans, fontSize: v.size, lineHeight: `${v.lineHeight}px`, letterSpacing: `${v.tracking}em` }}
              >
                Frontend design laboratory
              </p>
            </div>
          )
        })}
      </section>
    </div>
  )
}

/* ---------------------------------------------------------------- Spacing */

export function SpacingEditor({ set, readOnly, update }: EditorProps) {
  const unit = set.spacing.unit
  const steps = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24]
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <label htmlFor="space-unit" className="text-sm text-fg">
            Base unit
          </label>
          <code className="font-mono text-xs text-fg-muted">--spacing: {unit}px</code>
        </div>
        <input
          id="space-unit"
          type="range"
          min={2}
          max={8}
          step={0.5}
          value={unit}
          disabled={readOnly}
          onChange={(e) => update((s) => ({ ...s, spacing: { unit: Number(e.target.value) } }))}
          className="accent-primary"
        />
        <p className="text-xs text-fg-subtle">Every spacing utility is a multiple of this unit: p-4 = 4 × {unit}px = {4 * unit}px. The preview reflows live.</p>
      </section>
      <section aria-label="Spacing scale" className="flex flex-col gap-1">
        <h3 className="inscription mb-2 text-fg-subtle">Scale</h3>
        {steps.map((n) => (
          <div key={n} className="flex items-center gap-3 py-1">
            <code className="w-10 shrink-0 font-mono text-xs text-fg">{n}</code>
            <span className="w-14 shrink-0 font-mono text-xs text-fg-subtle tabular-nums">{+(n * unit).toFixed(1)}px</span>
            <span className="h-3 rounded-sm bg-primary/50" style={{ width: n * unit }} />
            <CopyButton size="sm" className="ml-auto" value={`calc(var(--spacing) * ${n})`} label={`Copy spacing ${n}`} />
          </div>
        ))}
      </section>
      <section aria-label="Padding, margin and gap" className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Padding · p-4', node: <div className="rounded-md bg-primary/20 p-4"><div className="h-6 rounded bg-surface-elevated" /></div> },
          { label: 'Gap · gap-3', node: <div className="flex gap-3">{[0, 1, 2].map((i) => <div key={i} className="h-10 flex-1 rounded bg-primary/30" />)}</div> },
          { label: 'Stack · space-y-2', node: <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="h-3 rounded bg-primary/30" />)}</div> },
        ].map((d) => (
          <div key={d.label} className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-3" style={{ ['--spacing' as string]: `${unit}px` }}>
            <span className="text-xs text-fg-subtle">{d.label}</span>
            {d.node}
          </div>
        ))}
      </section>
    </div>
  )
}

/* ------------------------------------------------------------- Appearance */

export function AppearanceEditor({ set, theme, readOnly, update }: EditorProps) {
  return (
    <div className="flex flex-col gap-8">
      <section aria-label="Border radius" className="flex flex-col gap-3">
        <h3 className="inscription text-fg-subtle">Border radius</h3>
        {radiusKeys.map((k) => (
          <div key={k} className="flex items-center gap-3">
            <span className="size-10 shrink-0 border-2 border-primary-emphasis bg-primary/10" style={{ borderRadius: set.radius[k] }} aria-hidden />
            <code className="w-24 font-mono text-xs text-fg">rounded-{k}</code>
            <input
              type="range"
              min={0}
              max={32}
              value={set.radius[k]}
              disabled={readOnly}
              aria-label={`Radius ${k}`}
              onChange={(e) => update((s) => ({ ...s, radius: { ...s.radius, [k]: Number(e.target.value) } }))}
              className="min-w-0 flex-1 accent-primary"
            />
            <span className="w-10 text-right font-mono text-xs text-fg-muted tabular-nums">{set.radius[k]}px</span>
          </div>
        ))}
      </section>

      <section aria-label="Shadows and elevation" className="flex flex-col gap-3">
        <h3 className="inscription text-fg-subtle">Shadows · {theme}</h3>
        {shadowKeys.map((k) => (
          <div key={k} className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-lg border border-border bg-surface-elevated" style={{ boxShadow: set.shadows[theme][k] }} aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <code className="font-mono text-xs text-fg">shadow-{k}</code>
              <input
                value={set.shadows[theme][k]}
                disabled={readOnly}
                aria-label={`Shadow ${k}`}
                onChange={(e) => update((s) => ({ ...s, shadows: { ...s.shadows, [theme]: { ...s.shadows[theme], [k]: e.target.value } } }))}
                className="h-7 w-full rounded-md border border-border bg-surface px-2 font-mono text-2xs text-fg-muted focus-visible:border-primary focus-visible:outline-none disabled:opacity-60"
              />
            </div>
          </div>
        ))}
      </section>

      <section aria-label="Borders and opacity" className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-3">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-fg">Hairline border</span>
            <code className="font-mono text-xs text-fg-muted">{set.borders.hairline}px</code>
          </div>
          <input
            type="range"
            min={0.5}
            max={3}
            step={0.5}
            value={set.borders.hairline}
            disabled={readOnly}
            aria-label="Hairline border width"
            onChange={(e) => update((s) => ({ ...s, borders: { hairline: Number(e.target.value) } }))}
            className="accent-primary"
          />
          <div className="h-10 rounded-md bg-background" style={{ border: `${set.borders.hairline}px solid ${set.colors[theme].border}` }} />
        </div>
        <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-3">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-fg">Disabled opacity</span>
            <code className="font-mono text-xs text-fg-muted">{set.opacity.disabled}</code>
          </div>
          <input
            type="range"
            min={0.2}
            max={0.8}
            step={0.02}
            value={set.opacity.disabled}
            disabled={readOnly}
            aria-label="Disabled opacity"
            onChange={(e) => update((s) => ({ ...s, opacity: { disabled: Number(e.target.value) } }))}
            className="accent-primary"
          />
          <div className="flex h-10 items-center justify-center rounded-md bg-primary text-sm text-primary-fg" style={{ opacity: set.opacity.disabled }}>
            Disabled button
          </div>
        </div>
      </section>

      <section aria-label="Surfaces and backgrounds" className="flex flex-col gap-3">
        <h3 className="inscription text-fg-subtle">Elevation · surfaces</h3>
        <div className="grid grid-cols-2 gap-2 rounded-xl p-3 sm:grid-cols-4" style={{ background: set.colors[theme].background }}>
          {(['background', 'surface', 'surface-elevated', 'surface-overlay'] as const).map((s, i) => (
            <div
              key={s}
              className="flex h-20 flex-col justify-end rounded-lg p-2"
              style={{
                background: set.colors[theme][s],
                border: `1px solid ${set.colors[theme].border}`,
                boxShadow: i === 0 ? 'none' : set.shadows[theme][(['xs', 'sm', 'lg'] as const)[i - 1]],
              }}
            >
              <span className="font-mono text-3xs" style={{ color: set.colors[theme]['fg-muted'] }}>
                {i} · {s}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
