import { cn } from '~/lib/utils'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { use, useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, ArrowRight02Icon, Cancel01Icon, CommandLineIcon, SlidersHorizontalIcon } from '@hugeicons/core-free-icons'
import type { ComponentDefinition } from '~/catalog/types'
import { loadComponent } from '~/catalog/lazy-pieces'
import { neighbours } from '~/catalog/neighbours'
import { catalogIndex, findComponentMeta } from '~/catalog/catalog-index'
import { findComponentCategory } from '~/catalog/categories'
import { techName } from '~/catalog/define'
import { ItemPager, RelatedItems, relatedActionClass } from '~/components/app/ItemPager'
import { Page, SectionHeader } from '~/components/app/PageHeader'
import { Badge, Tooltip } from '~/components/ui'
import { recordView } from '~/data/stores/history'
import { PieceActions } from '~/features/library/PieceActions'
import { RelatedIdeas } from '~/features/ideas/RelatedIdeas'
import { ExportDetails } from '~/features/export/ExportDetails'
import { ExportPanel } from '~/features/export/ExportPanel'
import { useExportState } from '~/features/export/use-export'
import { ComponentStage, PropsPanel, PropsTable, ReferenceLink, VariantStrip } from '~/features/library/ComponentParts'
import { PieceStatusBadge } from '~/features/library/PieceStatusBadge'
import { PieceTutorial } from '~/features/library/PieceTutorial'
import { useComponentProps } from '~/features/library/use-component-props'
import { componentHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/components/$componentId')({
  loader: ({ params }) => {
    const def = findComponentMeta(params.componentId)
    if (!def) throw notFound()
    return { id: def.id, crumb: def.name }
  },
  head: ({ loaderData }) => componentHead(loaderData?.id),
  staticData: { trail: [{ label: 'Componentes', to: '/components' }] },
  component: ComponentDetail,
})

/** Só o módulo desta peça é baixado (e não o catálogo inteiro): a página espera por ele aqui. */
function ComponentDetail() {
  const { id } = Route.useLoaderData()
  const def = use(loadComponent(id))
  if (!def) throw notFound()
  return <ComponentDetailBody def={def} />
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ComponentDetailBody({ def }: { def: ComponentDefinition<any> }) {
  const state = useComponentProps(def)
  const wide = def.layout === 'fill'
  const category = findComponentCategory(def.category)
  // O índice leve tem a mesma ordem do catálogo: os vizinhos e os irmãos não precisam das peças.
  const { prev, next } = neighbours(catalogIndex.components, def.id)
  const siblings = catalogIndex.components.filter((c) => c.category === def.category)
  const categoryName = (id: string) => findComponentCategory(id)?.name
  const [tuning, setTuning] = useState(false)
  const tuningButton = useRef<HTMLButtonElement>(null)
  /** Closing from inside the panel (X, Esc) hands the focus back to "Ajustes", or it would fall to the page. */
  const closeTuning = () => {
    setTuning(false)
    tuningButton.current?.focus()
  }
  const stageArea = useRef<HTMLDivElement>(null)
  // A click elsewhere on the page closes the panel. Not on the preview: the panel is there to tune while
  // watching, and some pieces answer the pointer (hover, click, drag) right under it.
  useEffect(() => {
    if (!tuning) return
    const away = (e: PointerEvent) => {
      const target = e.target as Element
      // A list opened from the panel (Select) is drawn outside it, at the end of the page: still part of the panel.
      if (stageArea.current?.contains(target) || target.closest?.('[role="listbox"]')) return
      setTuning(false)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [tuning])
  const hasControls = Object.values(def.controls).some(Boolean)
  const exp = useExportState({ kind: 'component', id: def.id }, { props: state.props, defaultTech: 'react' })

  useEffect(() => recordView('component', def.id), [def.id])

  return (
    <Page>
      <header className="flex flex-col gap-4 pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-2xl min-w-0 flex-col gap-2">
            <Link
              to="/components"
              search={{ category: def.category }}
              className="inline-flex min-h-6 w-fit items-center gap-1.5 text-sm text-fg-subtle hover:text-fg"
            >
              {category && <HugeiconsIcon icon={category.icon} className="size-3" aria-hidden />}
              {category?.name}
            </Link>
            {/* The Portuguese name, then the usual English one: both find the piece in the search. */}
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <h1 className="text-2xl font-semibold tracking-tight text-fg">{def.name}</h1>
              {def.term && (
                <span lang="en" translate="no" className="text-base text-fg-subtle">
                  {def.term}
                </span>
              )}
            </div>
            <p className="text-base text-pretty text-fg-muted">{def.description}</p>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <PieceStatusBadge id={def.id} />
              <Tooltip content="Nome no código">
                <span className="inline-flex">
                  <Badge mono tone="outline">{`<${techName(def)} />`}</Badge>
                </span>
              </Tooltip>
              {/* Search words: useful on a wide screen, noise above the preview on a phone. */}
              {def.tags.slice(0, 6).map((t) => (
                <Badge key={t} tone="outline" className="max-sm:hidden">
                  {t}
                </Badge>
              ))}
            </div>
          </div>
          <PieceActions
            kind="componente"
            favoriteKind="component"
            id={def.id}
            name={def.name}
            exp={exp}
            what="este componente"
            test={{ to: '/playground/$componentId', params: { componentId: def.id }, hint: 'Abre a Área de testes: mude as propriedades e veja o código acompanhar.' }}
            bench
            compare
          />
        </div>
      </header>

      {/* Preview and code share one row: the code panel stretches to the
          stage height so both columns start and end on the same lines. */}
      {/* Desktop: stage | code, variants below both. Mobile: stage → variants → code,
          so variant chips stay next to the preview they change. */}
      {/* Wide components (tables, charts, banners) need the full width to show their
          desktop form, so they stack: stage → variants → code at every size. */}
      {/* Section heading for screen readers: the demo's own headings (h3) come right after it. */}
      <h2 className="sr-only">Demonstração e código</h2>
      <div className={cn('grid min-w-0 gap-x-6 gap-y-4', !wide && 'xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]')}>
        <div ref={stageArea} className="relative order-1 min-w-0">
          <ComponentStage
            def={def}
            props={state.props}
            revision={state.revision}
            extraTools={
              hasControls ? (
                <button
                  ref={tuningButton}
                  type="button"
                  aria-pressed={tuning}
                  aria-controls="ajustes-ao-vivo"
                  onClick={() => setTuning((v) => !v)}
                  className={cn(
                    'inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                    tuning ? 'border-primary/60 bg-primary/12 text-primary-emphasis' : 'border-border bg-surface text-fg-muted hover:text-fg',
                  )}
                >
                  <HugeiconsIcon icon={SlidersHorizontalIcon} className="size-3.5" aria-hidden />
                  Ajustes{state.changedCount > 0 ? ` (${state.changedCount})` : ''}
                </button>
              ) : null
            }
          />
          {tuning && (
            <section
              id="ajustes-ao-vivo"
              aria-label={`Ajustes ao vivo de ${def.name}`}
              onKeyDown={(e) => e.key === 'Escape' && closeTuning()}
              className="page-enter absolute top-12 right-2 z-20 flex max-h-[min(28rem,70%)] w-[min(20rem,calc(100%-1rem))] max-sm:max-h-[min(26rem,60dvh)] flex-col overflow-hidden rounded-xl border border-border-strong bg-surface shadow-lg"
            >
              <button
                type="button"
                onClick={closeTuning}
                aria-label="Fechar ajustes"
                className="absolute top-2.5 right-2 z-10 grid size-6 pointer-coarse:top-0.5 pointer-coarse:right-0.5 pointer-coarse:size-11 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
              >
                <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />
              </button>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <PropsPanel controls={def.controls} props={state.props} onChange={state.setProp} onReset={state.reset} changedCount={state.changedCount} />
              </div>
            </section>
          )}
        </div>
        {/* On xl the panel is absolutely filled, so only the stage sets the row height. */}
        <div className={cn('relative order-3 min-w-0', !wide && 'xl:order-2')}>
          <ExportPanel
            state={exp}
            className={wide ? undefined : 'xl:absolute xl:inset-0'}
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
        </div>
        <VariantStrip def={def} active={state.activeVariant} onApply={state.applyVariant} className={cn('order-2', !wide && 'xl:order-3 xl:col-span-2')} />
      </div>

      {/* The properties beside the notes: two short blocks, so neither column runs on alone.
          The notes follow the reader down a long table. */}
      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section aria-labelledby="props-h" className="min-w-0">
          <SectionHeader id="props-h" title="Propriedades" />
          <PropsTable def={def} />
        </section>
        <div className="flex min-w-0 flex-col gap-8 lg:sticky lg:top-[calc(var(--layout-header)+1.5rem)] lg:self-start">
          <section>
            <SectionHeader title="Referência" />
            <ReferenceLink def={def} />
          </section>
          {def.a11y && (
            <section id="teclado" className="scroll-mt-24">
              <SectionHeader title="Teclado e leitores de tela" />
              {/* The rules are there when wanted; closed, they don't push the tutorial down. */}
              <details id="teclado-regras" className="group">
                <summary className="inline-flex min-h-6 cursor-pointer list-none items-center gap-1.5 rounded-md text-sm font-medium text-primary-emphasis outline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                  <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3.5 transition-transform duration-200 group-open:rotate-90" />
                  <span className="group-open:hidden">Ver as {def.a11y.length} regras</span>
                  <span className="hidden group-open:inline">Esconder as regras</span>
                </summary>
                <ul className="mt-3 flex flex-col gap-2">
                  {def.a11y.map((note) => (
                    <li key={note} className="flex gap-2.5 text-sm text-fg-muted">
                      <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-primary-emphasis" />
                      {note}
                    </li>
                  ))}
                </ul>
              </details>
            </section>
          )}
        </div>
      </div>

      <div className="mt-12">
        <PieceTutorial def={def} props={state.props} exp={exp} />
      </div>

      {/* The longest part of the page takes the whole width and lays itself out in columns. */}
      <div className="mt-12">
        <ExportDetails state={exp} stepsHref="#passo-a-passo" />
      </div>

      <RelatedIdeas kind="component" id={def.id} />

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
