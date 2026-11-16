import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { BoxIcon, CommandLineIcon, FileCodeIcon, LinkSquare02Icon, PackageIcon, PaintBoardIcon, UndoIcon } from '@hugeicons/core-free-icons'
import { useSources } from '~/catalog/sources'
import type { ComponentDefinition, ControlSchema } from '~/catalog/types'
import { CodePanel } from '~/components/code/CodePanel'
import { ControlField } from '~/components/preview/ControlField'
import { PreviewCanvas, PreviewToolbar, type PreviewTheme, type PreviewViewport } from '~/components/preview/PreviewCanvas'
import { Badge, Button, CopyButton, Skeleton, Tooltip } from '~/components/ui'
import { updateSettings, useSetting } from '~/data/stores/settings'
import { useResolvedTheme } from '~/components/app/preferences'
import type { InspectorController } from '~/features/inspector/controller'
import { InspectorOverlay } from '~/features/inspector/InspectorOverlay'
import { useInspecting } from '~/features/inspector/use-inspector'
import { ViewportResizer, type FrameSize } from '~/features/inspector/ViewportResizer'
import { detectDependencies } from '~/lib/code/dependencies'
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
                'h-7 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring',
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
}: {
  controls: ControlSchema<Record<string, unknown>>
  props: Record<string, unknown>
  onChange: (key: string, value: unknown) => void
  onReset: () => void
  changedCount: number
  className?: string
}) {
  return (
    <div className={cn('flex flex-col', className)}>
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-medium text-fg">Propriedades</h2>
          {changedCount > 0 && <Badge tone="primary">{changedCount} {changedCount === 1 ? 'alterada' : 'alteradas'}</Badge>}
        </div>
        <Button variant="ghost" size="sm" leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden />} onClick={onReset} disabled={changedCount === 0}>
          Voltar ao padrão
        </Button>
      </div>
      <div className="flex flex-col gap-4 p-4">
        {Object.entries(controls).map(([key, control]) =>
          control ? <ControlField key={key} name={key} control={control} value={props[key]} onChange={(v) => onChange(key, v)} /> : null,
        )}
      </div>
    </div>
  )
}

/** Usage + source tabs. */
export function ComponentCode({
  def,
  props,
  maxHeight,
  className,
}: {
  def: AnyDef
  props: Record<string, unknown>
  maxHeight?: string
  className?: string
}) {
  const usage = useMemo(() => def.usage(props), [def, props])
  // Source text loads on demand; the tabs exist from the start.
  const sources = useSources(def.files)
  const files = [
    { name: 'usage.tsx', label: 'Como usar', code: usage },
    ...(sources ?? def.files.map((f) => ({ name: f.name, source: '// Carregando o código…' }))).map((f) => ({ name: f.name, code: f.source })),
  ]
  return (
    <CodePanel
      key={def.id}
      className={className}
      files={files}
      maxHeight={maxHeight}
      ariaLabel={`Código: ${def.name}`}
      actions={
        <Tooltip content="Abrir no editor de código">
          <Link
            to="/code"
            search={{ component: def.id }}
            aria-label="Abrir no editor de código"
            className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
          >
            <HugeiconsIcon icon={CommandLineIcon} className="size-3.5" aria-hidden />
          </Link>
        </Tooltip>
      }
    />
  )
}

/** Dependencies derived from the real source files. */
export function DependencyList({ def }: { def: AnyDef }) {
  const sources = useSources(def.files)
  const deps = useMemo(() => {
    const all = (sources ?? []).flatMap((f) => detectDependencies(f.source))
    const map = new Map<string, (typeof all)[number]>()
    for (const d of all) {
      const existing = map.get(d.name)
      map.set(d.name, existing ? { ...existing, imported: [...new Set([...existing.imported, ...d.imported])] } : d)
    }
    return [...map.values()]
  }, [sources])
  const packages = deps.filter((d) => d.kind === 'package')
  const local = deps.filter((d) => d.kind === 'local')
  const install = `bun add ${packages.filter((p) => !['react', 'react-dom'].includes(p.name)).map((p) => p.name).join(' ')}`.trim()

  if (!sources)
    return (
      <div className="flex flex-col gap-2" role="status" aria-label="Carregando as dependências">
        <Skeleton height={44} />
        <Skeleton height={44} />
      </div>
    )

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-surface">
        {packages.map((d) => (
          <li key={d.name} className="flex items-start gap-3 px-3 py-2.5">
            <HugeiconsIcon icon={PackageIcon} className="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex items-baseline gap-2">
                <a
                  href={`https://www.npmjs.com/package/${d.name}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-sm text-fg hover:text-primary-emphasis hover:underline"
                >
                  {d.name}
                </a>
                {d.version && <span className="font-mono text-xs text-fg-subtle">{d.version}</span>}
              </div>
              {d.imported.length > 0 && <span className="truncate font-mono text-xs text-fg-subtle">{d.imported.join(', ')}</span>}
            </div>
          </li>
        ))}
        {local.map((d) => (
          <li key={d.name} className="flex items-center gap-3 px-3 py-2.5">
            <HugeiconsIcon icon={FileCodeIcon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
            <span className="font-mono text-sm text-fg-muted">{d.name}</span>
            <Badge className="ml-auto">incluído</Badge>
          </li>
        ))}
        <li className="flex items-start gap-3 px-3 py-2.5">
          <HugeiconsIcon icon={PaintBoardIcon} className="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden />
          <div className="flex flex-col gap-0.5">
            <span className="text-sm text-fg">Tokens de design do THOTH (cores, fontes e espaçamentos)</span>
            <span className="text-xs text-fg-subtle">
              Tailwind CSS 4 + <code className="font-mono">brand/tokens/tailwind.css</code> (exporte o arquivo no{' '}
              <Link to="/design-system" className="text-primary-emphasis hover:underline">
                Sistema de design
              </Link>
              )
            </span>
          </div>
        </li>
      </ul>
      {install !== 'bun add' && (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-background-subtle py-1 pr-1 pl-3">
          <code className="min-w-0 flex-1 truncate font-mono text-xs text-fg-muted">{install}</code>
          <CopyButton size="sm" value={install} label="Copiar o comando de instalação" />
        </div>
      )}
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
