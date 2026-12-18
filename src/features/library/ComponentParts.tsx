import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { BoxIcon, LinkSquare02Icon, UndoIcon } from '@hugeicons/core-free-icons'
import type { ComponentDefinition, ControlSchema } from '~/catalog/types'
import { ControlField } from '~/components/preview/ControlField'
import { PreviewCanvas, PreviewToolbar, type PreviewTheme, type PreviewViewport } from '~/components/preview/PreviewCanvas'
import { Badge, Button } from '~/components/ui'
import { updateSettings, useSetting } from '~/data/stores/settings'
import { useResolvedTheme } from '~/components/app/preferences'
import type { InspectorController } from '~/features/inspector/controller'
import { InspectorOverlay } from '~/features/inspector/InspectorOverlay'
import { useInspecting } from '~/features/inspector/use-inspector'
import { VisionTools } from '~/features/inspector/VisionTools'
import { ViewportResizer, type FrameSize } from '~/features/inspector/ViewportResizer'
import { cn, isTypingTarget } from '~/lib/utils'
import { A11yReport } from './A11yReport'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDef = ComponentDefinition<any>

/** Preview canvas + toolbar for a component definition. */
export function ComponentStage({
  def,
  props,
  revision,
  minHeight = "clamp(240px, 30vw + 120px, 360px)",
  viewportControls = true,
  extraTools,
  vars,
  inspector,
  resizable,
  frameSize: frameSizeProp,
  onFrameSizeChange,
}: {
  def: AnyDef
  props: Record<string, unknown>
  revision: number
  minHeight?: number | string
  viewportControls?: boolean
  extraTools?: ReactNode
  vars?: Record<string, string>
  /** Turns on the Inspecionar tool (Área de testes): hover boxes and editing of any element. */
  inspector?: InspectorController
  /** Drag handles on the preview frame set a custom width and height. */
  resizable?: boolean
  /** Controlled custom size (the Área de testes keeps it in the URL). */
  frameSize?: FrameSize | null
  onFrameSizeChange?: (size: FrameSize | null) => void
}) {
  const appTheme = useResolvedTheme()
  const [theme, setTheme] = useState<PreviewTheme | null>(null)
  const [viewport, setViewport] = useState<PreviewViewport>('full')
  const [localFrame, setLocalFrame] = useState<FrameSize | null>(null)
  const frameSize = onFrameSizeChange ? (frameSizeProp ?? null) : localFrame
  const setFrameSize = onFrameSizeChange ?? setLocalFrame
  const previewBackground = useSetting('previewBackground')
  const previewOutline = useSetting('previewOutline')
  const previewRoot = useRef<HTMLDivElement>(null)
  const inspecting = useInspecting(inspector)
  const Preview = def.Preview

  const resetFrame = () => {
    setViewport('full')
    setFrameSize(null)
  }
  // "I" toggles the inspector while the preview area has focus.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!inspector || (e.key !== 'i' && e.key !== 'I')) return
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.defaultPrevented || isTypingTarget(e.target)) return
    e.preventDefault()
    inspector.toggle()
  }

  return (
    <div className="flex min-w-0 flex-col gap-3" onKeyDown={inspector ? onKeyDown : undefined}>
      <PreviewToolbar
        theme={theme ?? appTheme}
        onThemeChange={setTheme}
        background={previewBackground}
        onBackgroundChange={(b) => updateSettings({ previewBackground: b })}
        viewport={viewportControls ? viewport : undefined}
        onViewportChange={
          viewportControls
            ? (v) => {
                setViewport(v)
                if (resizable) setFrameSize(null)
              }
            : undefined
        }
        customSize={resizable ? frameSize : undefined}
        onCustomSizeReset={resizable ? resetFrame : undefined}
        outline={previewOutline}
        onOutlineChange={(on) => updateSettings({ previewOutline: on })}
        inspect={inspector ? inspecting : undefined}
        onInspectChange={inspector ? (on) => inspector.setEnabled(on) : undefined}
      >
        <VisionTools root={previewRoot} />
        {extraTools}
      </PreviewToolbar>
      <PreviewCanvas
        theme={theme ?? appTheme}
        background={previewBackground}
        viewport={viewport}
        layout={def.layout ?? 'center'}
        minHeight={minHeight}
        vars={vars}
        label={`Prévia: ${def.name}`}
        outline={previewOutline}
        frameSize={resizable ? frameSize : undefined}
        frameAddon={resizable ? <ViewportResizer size={frameSize} onChange={setFrameSize} onReset={resetFrame} /> : undefined}
        overlay={inspector ? <InspectorOverlay controller={inspector} root={previewRoot} /> : undefined}
      >
        <div ref={previewRoot} className="contents">
          <Preview key={revision} {...props} />
        </div>
      </PreviewCanvas>
      <A11yReport root={previewRoot} />
    </div>
  )
}

/** Variant / state chips. */
export function VariantStrip({
  def,
  active,
  onApply,
  className,
}: {
  def: AnyDef
  active: string | null
  onApply: (name: string) => void
  className?: string
}) {
  const groups = [
    { label: 'Variações', items: def.variants },
    ...(def.states?.length ? [{ label: 'Estados', items: def.states }] : []),
  ]
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {groups.map((g) => (
        <div key={g.label} className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
          <span className="inscription w-20 shrink-0 text-fg-subtle">{g.label}</span>
          <div className="flex flex-wrap gap-1.5">
          {g.items.map((v) => (
            <button
              key={v.name}
              type="button"
              aria-pressed={active === v.name}
              onClick={() => onApply(v.name)}
              className={cn(
                'h-7 pointer-coarse:h-11 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                active === v.name
                  ? 'border-primary/60 bg-primary/12 text-primary-emphasis'
                  : 'border-border bg-surface text-fg-muted hover:border-border-strong hover:text-fg',
              )}
            >
              {v.name}
            </button>
          ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/** Schema-driven controls. */
export function PropsPanel({
  controls,
  props,
  onChange,
  onReset,
  changedCount,
  className,
  hideTitle = false,
}: {
  controls: ControlSchema<Record<string, unknown>>
  props: Record<string, unknown>
  onChange: (key: string, value: unknown) => void
  onReset: () => void
  changedCount: number
  className?: string
  /** A tab above already names the panel (Área de testes): the heading stays for screen readers only. */
  hideTitle?: boolean
}) {
  const root = useRef<HTMLDivElement>(null)
  return (
    // tabIndex -1: "Voltar ao padrão" goes away with the changes, so the focus moves here instead of falling to the page.
    <div ref={root} tabIndex={-1} className={cn('flex flex-col outline-none', className)}>
      {/* The right padding leaves room for the floating panel's close button; the Área de testes has none. */}
      {/* With the title hidden and nothing to undo, the bar would be an empty strip: only the heading stays, for screen readers. */}
      <div
        className={
          hideTitle && changedCount === 0
            ? 'sr-only'
            : cn('flex min-h-12 flex-wrap items-center gap-x-2 gap-y-1 border-b border-border py-2 pl-4', hideTitle ? 'pr-4' : 'pr-12')
        }
      >
        <h2 className={cn('text-sm font-medium text-fg', hideTitle && 'sr-only')}>Propriedades</h2>
        {/* Só aparece quando há o que desfazer: um botão apagado o tempo todo era ruído. */}
        {changedCount > 0 && (
          <>
            <Badge tone="primary">{changedCount} {changedCount === 1 ? 'alterada' : 'alteradas'}</Badge>
            <Button variant="link" size="sm" leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden />}
              onClick={() => {
                onReset()
                root.current?.focus({ preventScroll: true })
              }}
            >
              Voltar ao padrão
            </Button>
          </>
        )}
      </div>
      <div className="flex flex-col gap-4 p-4">
        {Object.entries(controls).map(([key, control]) =>
          control ? <ControlField key={key} name={key} control={control} value={props[key]} onChange={(v) => onChange(key, v)} /> : null,
        )}
      </div>
    </div>
  )
}

/** Props reference generated from the control schema. */
export function PropsTable({ def }: { def: AnyDef }) {
  const rows = Object.entries(def.controls as ControlSchema<Record<string, unknown>>).filter(([, c]) => !!c)
  const typeOf = (key: string): string => {
    const c = def.controls[key]
    if (!c) return 'unknown'
    if (c.type === 'boolean') return 'boolean'
    if (c.type === 'number') return 'number'
    if (c.type === 'text') return 'string'
    return c.options.map((o) => `'${o.value}'`).join(' | ')
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-background-subtle">
          <tr className="border-b border-border text-left">
            {['Propriedade', 'Tipo', 'Padrão'].map((h) => (
              <th key={h} scope="col" className="inscription px-3 py-2 font-medium text-fg-subtle">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([key, c]) => (
            <tr key={key} className="border-b border-border last:border-0">
              <td className="px-3 py-2 align-top">
                <div className="font-mono text-xs text-fg">{key}</div>
                <div className="text-xs text-fg-subtle">{c?.label}</div>
              </td>
              <td className="max-w-72 px-3 py-2 align-top font-mono text-xs break-words text-(color:--syntax-string)">{typeOf(key)}</td>
              <td className="px-3 py-2 align-top font-mono text-xs text-fg-muted">{JSON.stringify(def.defaultProps[key])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function ReferenceLink({ def }: { def: AnyDef }) {
  return (
    <a
      href={def.reference.url}
      target="_blank"
      rel="noreferrer"
      className="group flex items-center gap-3 rounded-xl border border-border bg-surface px-3 py-2.5 transition-colors hover:border-border-strong"
    >
      <HugeiconsIcon icon={BoxIcon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
      <span className="min-w-0 flex-1 truncate text-sm text-fg">{def.reference.label}</span>
      <HugeiconsIcon icon={LinkSquare02Icon} className="size-3.5 shrink-0 text-fg-subtle group-hover:text-fg" aria-hidden />
    </a>
  )
}
