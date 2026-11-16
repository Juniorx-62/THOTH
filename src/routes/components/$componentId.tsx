import { cn } from '~/lib/utils'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useEffect } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft02Icon, ArrowRight02Icon, SlidersHorizontalIcon } from '@hugeicons/core-free-icons'
import { catalog, getComponent } from '~/catalog'
import { findComponentCategory } from '~/catalog/categories'
import { techName } from '~/catalog/define'
import { Page, SectionHeader } from '~/components/app/PageHeader'
import { Badge, buttonClasses } from '~/components/ui'
import { recordView } from '~/data/stores/history'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { ComponentCode, ComponentStage, DependencyList, PropsTable, ReferenceLink, VariantStrip } from '~/features/library/ComponentParts'
import { componentMarkdown } from '~/features/library/ai-prompt'
import { CopyForAi } from '~/features/library/CopyForAi'
import { useComponentProps } from '~/features/library/use-component-props'

export const Route = createFileRoute('/components/$componentId')({
  loader: ({ params }) => {
    const def = getComponent(params.componentId)
    if (!def) throw notFound()
    return { id: def.id, crumb: def.name }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.crumb ?? 'Componente'} · Componentes · THOTH` }] }),
  staticData: { trail: [{ label: 'Componentes', to: '/components' }] },
  component: ComponentDetail,
})

function ComponentDetail() {
  const { id } = Route.useLoaderData()
  const def = getComponent(id)!
  const state = useComponentProps(def)
  const wide = def.layout === 'fill'
  const category = findComponentCategory(def.category)
  const index = catalog.components.findIndex((c) => c.id === def.id)
  const prev = catalog.components[index - 1]
  const next = catalog.components[index + 1]

  useEffect(() => recordView('component', def.id), [def.id])

  return (
    <Page>
      <header className="flex flex-col gap-4 pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-2xl min-w-0 flex-col gap-2">
            <Link
              to="/components"
              search={{ category: def.category }}
              className="inscription inline-flex w-fit items-center gap-1.5 text-fg-subtle hover:text-fg"
            >
              {category && <HugeiconsIcon icon={category.icon} className="size-3" aria-hidden />}
              {category?.name}
            </Link>
            <h1 className="text-xl font-semibold tracking-tight text-fg">{def.name}</h1>
            <p className="text-sm text-fg-subtle">
              Nome no código: <code className="font-mono text-fg-muted">{techName(def)}</code>
            </p>
            <p className="text-base text-fg-muted">{def.description}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {def.tags.map((t) => (
                <Badge key={t} tone="outline">
                  {t}
                </Badge>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CopyForAi getText={() => componentMarkdown(def, state.props)} />
            <FavoriteButton kind="component" id={def.id} name={def.name} withLabel hotkey />
            <Link to="/playground/$componentId" params={{ componentId: def.id }} className={buttonClasses('primary', 'md')}>
              <HugeiconsIcon icon={SlidersHorizontalIcon} className="size-4" aria-hidden />
              Abrir na Área de testes
            </Link>
          </div>
        </div>
      </header>

      {/* Preview and code share one row: the code panel stretches to the
          stage height so both columns start and end on the same lines. */}
      {/* Desktop: stage | code, variants below both. Mobile: stage → variants → code,
          so variant chips stay next to the preview they change. */}
      {/* Wide components (tables, charts, banners) need the full width to show their
          desktop form, so they stack: stage → variants → code at every size. */}
      <div className={cn('grid min-w-0 gap-x-6 gap-y-4', !wide && 'xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]')}>
        <div className="order-1 min-w-0">
          <ComponentStage def={def} props={state.props} revision={state.revision} />
        </div>
        {/* On xl the panel is absolutely filled, so only the stage sets the row height. */}
        <div className={cn('relative order-3 min-w-0', !wide && 'xl:order-2')}>
          <ComponentCode def={def} props={state.props} maxHeight="min(560px, 70dvh)" className={wide ? undefined : 'xl:absolute xl:inset-0'} />
        </div>
        <VariantStrip def={def} active={state.activeVariant} onApply={state.applyVariant} className={cn('order-2', !wide && 'xl:order-3 xl:col-span-2')} />
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section aria-labelledby="props-h" className="min-w-0">
          <SectionHeader id="props-h" title="Propriedades" />
          <PropsTable def={def} />
          <p className="mt-2 text-xs text-fg-subtle">
            Estas são as propriedades que você pode mudar na prévia. A lista completa, com os tipos em TypeScript, está no código-fonte do componente.
          </p>
        </section>
        <div className="flex min-w-0 flex-col gap-8">
          <section>
            <SectionHeader title="Dependências (pacotes que o código usa)" />
            <DependencyList def={def} />
          </section>
          <section>
            <SectionHeader title="Referência" />
            <ReferenceLink def={def} />
          </section>
          {def.a11y && (
            <section>
              <SectionHeader title="Teclado e leitores de tela" />
              <ul className="flex flex-col gap-2">
                {def.a11y.map((note) => (
                  <li key={note} className="flex gap-2.5 text-sm text-fg-muted">
                    <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-primary-emphasis" />
                    {note}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <nav aria-label="Componentes vizinhos" className="mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
        {prev ? (
          <Link
            to="/components/$componentId"
            params={{ componentId: prev.id }}
            className="group flex flex-col gap-1 rounded-xl border border-border p-4 hover:border-border-strong"
          >
            <span className="inscription inline-flex items-center gap-1 text-fg-subtle">
              <HugeiconsIcon icon={ArrowLeft02Icon} className="size-3" aria-hidden /> Anterior
            </span>
            <span className="text-sm font-medium text-fg">{prev.name}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            to="/components/$componentId"
            params={{ componentId: next.id }}
            className="group flex flex-col items-end gap-1 rounded-xl border border-border p-4 text-right hover:border-border-strong"
          >
            <span className="inscription inline-flex items-center gap-1 text-fg-subtle">
              Próximo <HugeiconsIcon icon={ArrowRight02Icon} className="size-3" aria-hidden />
            </span>
            <span className="text-sm font-medium text-fg">{next.name}</span>
          </Link>
        )}
      </nav>
    </Page>
  )
}
