import { createFileRoute, Link, notFound, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { File02Icon, Link02Icon, PanelBottomIcon, PanelRightIcon, SourceCodeIcon } from '@hugeicons/core-free-icons'
import { getComponent } from '~/catalog/components-catalog'
import { catalogIndex, findComponentMeta } from '~/catalog/catalog-index'
import { componentCategories } from '~/catalog/categories'
import { Select, TabPanel, Tabs, Tooltip, useToast } from '~/components/ui'
import { recordView } from '~/data/stores/history'
import { useSnippets } from '~/data/stores/snippets'
import { sameProps, TestAreaModes } from '~/features/code-playground/TestAreaModes'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
// Direct imports (not the feature index): the route definition stays light and
// the panel code loads with the page chunk.
import { InspectorPanel, useInspectorEscape } from '~/features/inspector/InspectorPanel'
import { InspectorSheet } from '~/features/inspector/InspectorSheet'
import { useInspecting, useInspectorController } from '~/features/inspector/use-inspector'
import { parseFrameSize, type FrameSize } from '~/features/inspector/ViewportResizer'
import { ExportPanel } from '~/features/export/ExportPanel'
import { useExportState } from '~/features/export/use-export'
import { CopyPrompt } from '~/features/library/CopyPrompt'
import { ComponentStage, PropsPanel, VariantStrip } from '~/features/library/ComponentParts'
import { changedProps, useComponentProps } from '~/features/library/use-component-props'
import { useElementWidth } from '~/lib/use-element-width'
import { cn, copyText } from '~/lib/utils'
import { playgroundHead } from '~/features/seo/page-heads'

interface PlaygroundSearch {
  /** Props that differ from the defaults: the link reopens this exact configuration. */
  props?: Record<string, unknown>
  /** Preview size set by dragging the frame's handles (px). */
  w?: number
  h?: number
}

export const Route = createFileRoute('/playground/$componentId')({
  validateSearch: (s: Record<string, unknown>): PlaygroundSearch => {
    const frame = parseFrameSize(s.w, s.h)
    return {
      props: s.props && typeof s.props === 'object' && !Array.isArray(s.props) ? (s.props as Record<string, unknown>) : undefined,
      w: frame?.width,
      h: frame?.height,
    }
  },
  loader: ({ params }) => {
    const def = findComponentMeta(params.componentId)
    if (!def) throw notFound()
    return { id: def.id, crumb: def.name }
  },
  head: ({ loaderData }) => playgroundHead(loaderData?.id),
  staticData: { trail: [{ label: 'Área de testes', to: '/playground' }] },
  component: Playground,
})

const componentOptions = catalogIndex.components.map((c) => ({
  value: c.id,
  label: c.name,
  description: componentCategories.find((x) => x.id === c.category)?.name,
}))

function Playground() {
  const { id } = Route.useLoaderData()
  const def = getComponent(id)!
  const navigate = useNavigate()
  const search = Route.useSearch()
  const { toast } = useToast()
  const state = useComponentProps(def, search.props)
  const exp = useExportState({ kind: 'component', id: def.id }, { props: state.props, defaultTech: 'react' })
  const [side, setSide] = useState<'props' | 'element' | 'code'>('props')
  const [codeDock, setCodeDock] = useState<'side' | 'bottom'>('bottom')
  const [frame, setFrame] = useState<FrameSize | null>(() => parseFrameSize(search.w, search.h))
  const inspector = useInspectorController()
  const inspecting = useInspecting(inspector)
  // Esc lives at page level: it must work whichever side tab is open.
  useInspectorEscape(inspector)
  // Two columns only when the content area itself is wide enough (Tailwind @4xl
  // = 56rem). Keyed to the container, not the viewport, so an expanded sidebar
  // at 1024–1279px no longer squeezes the preview and code into ~420px.
  const root = useRef<HTMLDivElement>(null)
  const twoColumns = useElementWidth(root) >= 896
  // The editor already holds this component with these props: its tab reopens that project, edits included.
  const { data: snippets } = useSnippets()
  const changed = changedProps(def, state.props)
  const origin = snippets.draft?.origin
  const resume = origin?.kind === 'component' && origin.id === def.id && sameProps(origin.props, changed)

  useEffect(() => recordView('component', def.id), [def.id])

  // Keep the URL in step with the props and the preview size, so the address can be saved or shared.
  useEffect(() => {
    const next = changedProps(def, state.props)
    const w = frame?.width
    const h = frame?.height
    if (JSON.stringify(next) === JSON.stringify(search.props) && w === search.w && h === search.h) return
    const t = setTimeout(
      () => navigate({ to: '/playground/$componentId', params: { componentId: def.id }, search: { props: next, w, h }, replace: true }),
      250,
    )
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.props, def, frame])

  // Inspector edits live in the preview's DOM only: undo them before React
  // renders the component with other props, and when the component changes.
  const discardInspectorEdits = () => {
    if (inspector.undoAll())
      toast({ title: 'Alterações do inspetor desfeitas', description: 'Elas valem só até você mudar as propriedades ou trocar de componente.', variant: 'info' })
  }
  useEffect(() => {
    inspector.undoAll()
    inspector.select(null)
  }, [def.id, inspector])
  const setProp = (key: string, value: unknown) => {
    discardInspectorEdits()
    state.setProp(key, value)
  }

  // Inspecting opens the Elemento tab; turning it off goes back to Propriedades.
  useEffect(() => {
    setSide((s) => (inspecting ? 'element' : s === 'element' ? 'props' : s))
  }, [inspecting])
  const elementTab = inspecting && twoColumns
  const codeBelow = codeDock === 'bottom' && twoColumns
  const panel = side === 'element' && elementTab ? 'element' : side === 'code' && !codeBelow ? 'code' : 'props'
  // The tab bar hides when Ajustes is the only tab left (code below, not inspecting): no tab, no tab panel.
  const tabsShown = !(codeDock === 'bottom' && !elementTab && twoColumns)

  const copyLink = async () => {
    try {
      await copyText(window.location.href)
      toast({ title: 'Link copiado', description: 'Ele abre a Área de testes com estas mesmas propriedades.', variant: 'success' })
    } catch {
      toast({ title: 'Não foi possível copiar', description: 'Copie o endereço direto da barra do navegador.', variant: 'error' })
    }
  }

  return (
    <div ref={root} className="@container flex min-h-[calc(100dvh-var(--layout-header))] flex-col">
      {/* The tool bar names the component visually; screen readers still need a page title. */}
      <h1 className="sr-only">Área de testes: {def.name}</h1>
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3 sm:px-6">
        <TestAreaModes active="props" target={{ id: def.id, props: changed }} resume={resume} />
        <div className="min-w-0 flex-1 sm:w-64 sm:flex-none">
          <Select
            aria-label="Componente"
            options={componentOptions}
            value={def.id}
            onValueChange={(v) => {
              discardInspectorEdits()
              navigate({ to: '/playground/$componentId', params: { componentId: v }, search: { w: frame?.width, h: frame?.height } })
            }}
          />
        </div>
        <p className="hidden min-w-0 flex-1 truncate text-sm text-fg-muted md:block">{def.description}</p>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <CopyPrompt size="sm" getText={() => exp.markdown(undefined, 'short')} target={exp.tech} what="um resumo deste componente (sem o código), com as propriedades escolhidas aqui" />
          <FavoriteButton kind="component" id={def.id} name={def.name} hotkey />
          <Tooltip content="Copiar o link desta configuração">
            <button
              type="button"
              onClick={copyLink}
              aria-label="Copiar o link com estas propriedades"
              className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              <HugeiconsIcon icon={Link02Icon} className="size-4" aria-hidden />
            </button>
          </Tooltip>
          <Tooltip content="Página do componente">
            <Link
              to="/components/$componentId"
              params={{ componentId: def.id }}
              aria-label="Abrir a página do componente"
              className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              <HugeiconsIcon icon={File02Icon} className="size-4" aria-hidden />
            </Link>
          </Tooltip>
          <Tooltip content={codeDock === 'bottom' ? 'Mostrar o código ao lado das propriedades' : 'Mostrar o código abaixo da prévia'}>
            <button
              type="button"
              onClick={() => setCodeDock((d) => (d === 'bottom' ? 'side' : 'bottom'))}
              aria-label="Mudar a posição do código"
              className="hidden size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring @4xl:grid"
            >
              {codeDock === 'bottom' ? <HugeiconsIcon icon={PanelRightIcon} className="size-4" aria-hidden /> : <HugeiconsIcon icon={PanelBottomIcon} className="size-4" aria-hidden />}
            </button>
          </Tooltip>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] @4xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-6">
          <p className="text-sm text-fg-muted">
            Mude as propriedades e veja na hora. <strong className="font-medium text-fg">Inspecionar</strong> mede e ajusta qualquer pedaço da prévia.
          </p>
          <ComponentStage
            def={def}
            props={state.props}
            revision={state.revision}
            minHeight="clamp(260px, 30vw + 140px, 420px)"
            inspector={inspector}
            resizable
            frameSize={frame}
            onFrameSizeChange={setFrame}
          />
          <VariantStrip
            def={def}
            active={state.activeVariant}
            onApply={(name) => {
              discardInspectorEdits()
              state.applyVariant(name)
            }}
          />
          {codeDock === 'bottom' && (
            <div className="hidden @4xl:block">
              <ExportPanel state={exp} maxHeight="420px" detailsHref={`/components/${def.id}#usar-fora`} />
            </div>
          )}
        </div>

        <aside aria-label="Controles da Área de testes" className="flex min-w-0 flex-col border-t border-border bg-background-subtle @4xl:sticky @4xl:top-(--layout-header) @4xl:h-[calc(100dvh-var(--layout-header))] @4xl:border-t-0 @4xl:border-l">
          <div className={cn('border-b border-border px-3 py-2', codeDock === 'bottom' && !elementTab && '@4xl:hidden')}>
            <Tabs
              aria-label="Painel"
              idBase="painel-testes"
              variant="segmented"
              size="sm"
              fullWidth
              value={panel}
              onValueChange={(v) => setSide(v as 'props' | 'element' | 'code')}
              items={[
                { id: 'props', label: 'Ajustes' },
                ...(elementTab ? [{ id: 'element', label: 'Elemento' }] : []),
                ...(codeBelow ? [] : [{ id: 'code', label: 'Código gerado', icon: <HugeiconsIcon icon={SourceCodeIcon} aria-hidden /> }]),
              ]}
            />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <PanelBody tabbed={tabsShown} tab={panel}>
            {panel === 'element' ? (
              <InspectorPanel controller={inspector} componentName={def.name} />
            ) : panel === 'props' ? (
              <PropsPanel
                hideTitle
                controls={def.controls}
                props={state.props}
                onChange={setProp}
                onReset={() => {
                  discardInspectorEdits()
                  state.reset()
                }}
                changedCount={state.changedCount}
              />
            ) : (
              <div className="p-3">
                <ExportPanel state={exp} maxHeight="none" detailsHref={`/components/${def.id}#usar-fora`} />
              </div>
            )}
            </PanelBody>
          </div>
        </aside>
      </div>
      {/* Narrow screens: the Elemento panel is a bottom sheet over the page. */}
      {!twoColumns && <InspectorSheet controller={inspector} componentName={def.name} />}
    </div>
  )
}

/** The side panel's content: a tab panel tied to its tab while the tab bar shows, plain otherwise. */
function PanelBody({ tabbed, tab, children }: { tabbed: boolean; tab: string; children: ReactNode }) {
  return tabbed ? (
    <TabPanel idBase="painel-testes" tabId={tab} active className="focus-visible:-outline-offset-2">
      {children}
    </TabPanel>
  ) : (
    <>{children}</>
  )
}
