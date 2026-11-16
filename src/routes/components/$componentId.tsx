import { cn } from '~/lib/utils'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useEffect } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, SlidersHorizontalIcon } from '@hugeicons/core-free-icons'
import { catalog, componentsInCategory, getComponent, neighbours } from '~/catalog'
import { findComponentCategory } from '~/catalog/categories'
import { techName } from '~/catalog/define'
import { ItemPager, RelatedItems, relatedActionClass } from '~/components/app/ItemPager'
import { Page, SectionHeader } from '~/components/app/PageHeader'
import { Badge, buttonClasses } from '~/components/ui'
import { recordView } from '~/data/stores/history'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { ComponentCode, ComponentStage, DependencyList, PropsTable, ReferenceLink, VariantStrip } from '~/features/library/ComponentParts'
import { componentMarkdown } from '~/features/library/ai-prompt'
import { CopyForAi } from '~/features/library/CopyForAi'
import { useComponentProps } from '~/features/library/use-component-props'
import { componentHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/components/$componentId')({
  loader: ({ params }) => {
    const def = getComponent(params.componentId)
    if (!def) throw notFound()
    return { id: def.id, crumb: def.name }
  },
  head: ({ loaderData }) => componentHead(loaderData?.id),
  staticData: { trail: [{ label: 'Componentes', to: '/components' }] },
  component: ComponentDetail,
})

function ComponentDetail() {
  const { id } = Route.useLoaderData()
  const def = getComponent(id)!
  const state = useComponentProps(def)
  const wide = def.layout === 'fill'
  const category = findComponentCategory(def.category)
  const { prev, next } = neighbours(catalog.components, def.id)
  const siblings = componentsInCategory(def.category)
  const categoryName = (id: string) => findComponentCategory(id)?.name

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

      {siblings.length > 1 && category && (
        <RelatedItems
          title={`Mais em ${category.name}`}
          items={siblings.filter((c) => c.id !== def.id).map((c) => ({ href: `/components/${c.id}`, name: c.name }))}
          action={
            <Link to="/components" search={{ category: def.category }} className={relatedActionClass}>
              Ver a categoria <HugeiconsIcon icon={ArrowRight02Icon} className="size-3.5" aria-hidden />
            </Link>
          }
        />
      )}

      <ItemPager
        label="Componentes vizinhos"
        context={category?.name}
        position={`${siblings.findIndex((c) => c.id === def.id) + 1} de ${siblings.length} em ${category?.name ?? 'esta categoria'}`}
        prev={prev && { href: `/components/${prev.id}`, name: prev.name, context: categoryName(prev.category) }}
        next={next && { href: `/components/${next.id}`, name: next.name, context: categoryName(next.category) }}
      />
    </Page>
  )
}
