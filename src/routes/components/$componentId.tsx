import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useEffect } from 'react'
import { ArrowLeft, ArrowRight, SlidersHorizontal } from 'lucide-react'
import { catalog, getComponent } from '~/catalog'
import { findComponentCategory } from '~/catalog/categories'
import { Page, SectionHeader } from '~/components/app/PageHeader'
import { Badge, buttonClasses } from '~/components/ui'
import { recordView } from '~/data/stores/history'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { ComponentCode, ComponentStage, DependencyList, PropsTable, ReferenceLink, VariantStrip } from '~/features/library/ComponentParts'
import { useComponentProps } from '~/features/library/use-component-props'

export const Route = createFileRoute('/components/$componentId')({
  loader: ({ params }) => {
    const def = getComponent(params.componentId)
    if (!def) throw notFound()
    return { id: def.id, crumb: def.name }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.crumb ?? 'Component'} · THOTH` }] }),
  staticData: { trail: [{ label: 'Components', to: '/components' }] },
  component: ComponentDetail,
})

function ComponentDetail() {
  const { id } = Route.useLoaderData()
  const def = getComponent(id)!
  const state = useComponentProps(def)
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
              {category && <category.icon className="size-3" aria-hidden />}
              {category?.name}
            </Link>
            <h1 className="text-xl font-semibold tracking-tight text-fg">{def.name}</h1>
            <p className="text-base text-fg-muted">{def.description}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {def.tags.map((t) => (
                <Badge key={t} tone="outline">
                  {t}
                </Badge>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <FavoriteButton kind="component" id={def.id} name={def.name} withLabel hotkey />
            <Link to="/playground/$componentId" params={{ componentId: def.id }} className={buttonClasses('primary', 'md')}>
              <SlidersHorizontal className="size-4" aria-hidden />
              Playground
            </Link>
          </div>
        </div>
      </header>

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <ComponentStage def={def} props={state.props} revision={state.revision} />
          <VariantStrip def={def} active={state.activeVariant} onApply={state.applyVariant} />
        </div>
        <div className="min-w-0 xl:sticky xl:top-[calc(var(--layout-header)+1rem)] xl:self-start">
          <ComponentCode def={def} props={state.props} maxHeight="min(560px, 70dvh)" />
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section aria-labelledby="props-h" className="min-w-0">
          <SectionHeader label="Reference" title="Configurable props" />
          <span id="props-h" className="sr-only">Configurable props</span>
          <PropsTable def={def} />
          <p className="mt-2 text-xs text-fg-subtle">
            Demo props drive the preview; see the source tab for the component’s full TypeScript API.
          </p>
        </section>
        <div className="flex min-w-0 flex-col gap-8">
          <section>
            <SectionHeader label="Install" title="Dependencies" />
            <DependencyList def={def} />
          </section>
          <section>
            <SectionHeader label="Origin" title="Reference" />
            <ReferenceLink def={def} />
          </section>
          {def.a11y && (
            <section>
              <SectionHeader label="Accessibility" title="Keyboard & screen readers" />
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

      <nav aria-label="Adjacent components" className="mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
        {prev ? (
          <Link
            to="/components/$componentId"
            params={{ componentId: prev.id }}
            className="group flex flex-col gap-1 rounded-xl border border-border p-4 hover:border-border-strong"
          >
            <span className="inscription inline-flex items-center gap-1 text-fg-subtle">
              <ArrowLeft className="size-3" aria-hidden /> Previous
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
              Next <ArrowRight className="size-3" aria-hidden />
            </span>
            <span className="text-sm font-medium text-fg">{next.name}</span>
          </Link>
        )}
      </nav>
    </Page>
  )
}
