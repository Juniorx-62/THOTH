import { createFileRoute, Link, notFound, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { Code2, FileText, Link2, PanelBottom, PanelRight } from 'lucide-react'
import { catalog, getComponent } from '~/catalog'
import { componentCategories } from '~/catalog/categories'
import { Select, Tabs, Tooltip, useToast } from '~/components/ui'
import { recordView } from '~/data/stores/history'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { ComponentCode, ComponentStage, PropsPanel, VariantStrip } from '~/features/library/ComponentParts'
import { changedProps, useComponentProps } from '~/features/library/use-component-props'
import { useElementWidth } from '~/lib/use-element-width'
import { cn, copyText } from '~/lib/utils'

interface PlaygroundSearch {
  /** Props that differ from the defaults: the link reopens this exact configuration. */
  props?: Record<string, unknown>
}

export const Route = createFileRoute('/playground/$componentId')({
  validateSearch: (s: Record<string, unknown>): PlaygroundSearch => ({
    props: s.props && typeof s.props === 'object' && !Array.isArray(s.props) ? (s.props as Record<string, unknown>) : undefined,
  }),
  loader: ({ params }) => {
    const def = getComponent(params.componentId)
    if (!def) throw notFound()
    return { id: def.id, crumb: def.name }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.crumb ?? 'Componente'} · Área de testes · THOTH` }] }),
  staticData: { trail: [{ label: 'Área de testes', to: '/playground' }] },
  component: Playground,
})

const componentOptions = catalog.components.map((c) => ({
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
  const [side, setSide] = useState<'props' | 'code'>('props')
  const [codeDock, setCodeDock] = useState<'side' | 'bottom'>('bottom')
  // Two columns only when the content area itself is wide enough (Tailwind @4xl
  // = 56rem). Keyed to the container, not the viewport, so an expanded sidebar
  // at 1024–1279px no longer squeezes the preview and code into ~420px.
  const root = useRef<HTMLDivElement>(null)
  const twoColumns = useElementWidth(root) >= 896

  useEffect(() => recordView('component', def.id), [def.id])

  // Keep the URL in step with the props, so the address can be saved or shared.
  useEffect(() => {
    const next = changedProps(def, state.props)
    if (JSON.stringify(next) === JSON.stringify(search.props)) return
    const t = setTimeout(
      () => navigate({ to: '/playground/$componentId', params: { componentId: def.id }, search: { props: next }, replace: true }),
      250,
    )
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.props, def])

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
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1 sm:w-64 sm:flex-none">
          <Select
            aria-label="Componente"
            options={componentOptions}
            value={def.id}
            onValueChange={(v) => navigate({ to: '/playground/$componentId', params: { componentId: v } })}
          />
        </div>
        <p className="hidden min-w-0 flex-1 truncate text-sm text-fg-muted md:block">{def.description}</p>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <FavoriteButton kind="component" id={def.id} name={def.name} hotkey />
          <Tooltip content="Copiar o link desta configuração">
            <button
              type="button"
              onClick={copyLink}
              aria-label="Copiar o link com estas propriedades"
              className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Link2 className="size-4" aria-hidden />
            </button>
          </Tooltip>
          <Tooltip content="Página do componente">
            <Link
              to="/components/$componentId"
              params={{ componentId: def.id }}
              aria-label="Abrir a página do componente"
              className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg"
            >
              <FileText className="size-4" aria-hidden />
            </Link>
          </Tooltip>
          <Tooltip content={codeDock === 'bottom' ? 'Mostrar o código ao lado das propriedades' : 'Mostrar o código abaixo da prévia'}>
            <button
              type="button"
              onClick={() => setCodeDock((d) => (d === 'bottom' ? 'side' : 'bottom'))}
              aria-label="Mudar a posição do código"
              className="hidden size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg @4xl:grid"
            >
              {codeDock === 'bottom' ? <PanelRight className="size-4" aria-hidden /> : <PanelBottom className="size-4" aria-hidden />}
            </button>
          </Tooltip>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] @4xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-6">
          <p className="text-sm text-fg-muted">
            <strong className="font-medium text-fg">Área de testes:</strong> mude as propriedades e veja o resultado na hora, aqui na prévia. O código é atualizado junto, pronto para copiar.
          </p>
          <ComponentStage def={def} props={state.props} revision={state.revision} minHeight="clamp(260px, 30vw + 140px, 420px)" />
          <VariantStrip def={def} active={state.activeVariant} onApply={state.applyVariant} />
          {codeDock === 'bottom' && (
            <div className="hidden @4xl:block">
              <ComponentCode def={def} props={state.props} maxHeight="420px" />
            </div>
          )}
        </div>

        <aside aria-label="Controles da Área de testes" className="flex min-w-0 flex-col border-t border-border bg-background-subtle @4xl:sticky @4xl:top-(--layout-header) @4xl:h-[calc(100dvh-var(--layout-header))] @4xl:border-t-0 @4xl:border-l">
          <div className={cn('border-b border-border px-3 py-2', codeDock === 'bottom' && '@4xl:hidden')}>
            <Tabs
              aria-label="Painel"
              variant="segmented"
              size="sm"
              fullWidth
              value={side}
              onValueChange={(v) => setSide(v as 'props' | 'code')}
              items={[
                { id: 'props', label: 'Propriedades' },
                { id: 'code', label: 'Código', icon: <Code2 /> },
              ]}
            />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {side === 'props' || (codeDock === 'bottom' && twoColumns) ? (
              <PropsPanel
                controls={def.controls}
                props={state.props}
                onChange={state.setProp}
                onReset={state.reset}
                changedCount={state.changedCount}
              />
            ) : (
              <div className="p-3">
                <ComponentCode def={def} props={state.props} maxHeight="none" />
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
