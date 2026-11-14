import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useMemo, type ReactNode } from 'react'
import { Search, X } from 'lucide-react'
import { catalog } from '~/catalog'
import { componentCategories } from '~/catalog/categories'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Button, EmptyState, Input, Kbd, buttonClasses } from '~/components/ui'
import { ComponentCard } from '~/features/library/ComponentCard'
import { SourceFilter } from '~/features/sources/SourceParts'
import { countBySource, isSourceId, sourcesFor, type SourceId } from '~/catalog/sources'
import { searchItems } from '~/lib/search'
import { cn } from '~/lib/utils'

interface LibrarySearch {
  category?: string
  q?: string
  source?: SourceId
}

export const Route = createFileRoute('/components/')({
  validateSearch: (s: Record<string, unknown>): LibrarySearch => ({
    category: typeof s.category === 'string' ? s.category : undefined,
    q: typeof s.q === 'string' && s.q ? s.q : undefined,
    source: isSourceId(s.source) ? s.source : undefined,
  }),
  head: () => ({ meta: [{ title: 'Components · THOTH' }] }),
  staticData: { crumb: 'Components', trail: [{ label: 'Library' }] },
  component: LibraryPage,
})

function LibraryPage() {
  const { category, q = '', source } = Route.useSearch()
  const navigate = useNavigate({ from: '/components/' })
  const setSearch = (patch: LibrarySearch) => navigate({ search: (s) => ({ ...s, ...patch }), replace: true })

  const sourceCounts = useMemo(() => countBySource(catalog.components.map((c) => sourcesFor('component', c.id))), [])

  const results = useMemo(() => {
    const scoped = catalog.components.filter(
      (c) => (!category || c.category === category) && (!source || sourcesFor('component', c.id).has(source)),
    )
    return searchItems(scoped, q, (c) => [
      { value: c.name, weight: 4 },
      { value: c.tags, weight: 2.5 },
      { value: componentCategories.find((x) => x.id === c.category)?.name ?? '', weight: 2 },
      { value: c.description, weight: 1 },
    ])
  }, [category, q, source])

  const counts = useMemo(() => {
    const m = new Map<string, number>()
    for (const c of catalog.components) m.set(c.category, (m.get(c.category) ?? 0) + 1)
    return m
  }, [])

  const activeCategory = componentCategories.find((c) => c.id === category)

  return (
    <Page>
      <PageHeader
        eyebrow="Library"
        title="Components"
        description="Working components with live previews, variants, configurable props and their real source code."
        actions={
          <Link to="/playground/$componentId" params={{ componentId: results[0]?.id ?? 'button' }} className={buttonClasses('secondary', 'md')}>
            Open Playground
          </Link>
        }
      />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <nav aria-label="Categories" className="lg:sticky lg:top-[calc(var(--layout-header)+1.5rem)] lg:w-52 lg:shrink-0">
          <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 scrollbar-none lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
            <li>
              <CategoryButton label="All components" count={catalog.components.length} active={!category} onClick={() => setSearch({ category: undefined })} />
            </li>
            {componentCategories.map((c) => (
              <li key={c.id}>
                <CategoryButton
                  label={c.name}
                  icon={<c.icon className="size-3.5" aria-hidden />}
                  count={counts.get(c.id) ?? 0}
                  active={category === c.id}
                  onClick={() => setSearch({ category: c.id })}
                />
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Input
              className="min-w-0 flex-1 sm:max-w-sm"
              value={q}
              onChange={(e) => setSearch({ q: e.target.value || undefined })}
              placeholder={activeCategory ? `Search in ${activeCategory.name}…` : 'Filter by name, tag or description…'}
              aria-label="Filter components"
              leading={<Search />}
              trailing={
                q ? (
                  <button
                    type="button"
                    aria-label="Clear filter"
                    onClick={() => setSearch({ q: undefined })}
                    className="grid size-6 place-items-center rounded text-fg-subtle hover:bg-muted hover:text-fg"
                  >
                    <X className="size-3.5" />
                  </button>
                ) : undefined
              }
            />
            <span className="text-sm text-fg-subtle tabular-nums" aria-live="polite">
              {results.length} {results.length === 1 ? 'component' : 'components'}
              {activeCategory && <> in {activeCategory.name}</>}
            </span>
            <span className="ml-auto hidden items-center gap-1.5 text-xs text-fg-subtle md:flex">
              Search everything <Kbd keys="mod+k" />
            </span>
          </div>

          <SourceFilter value={source} onChange={(s) => setSearch({ source: s })} counts={sourceCounts} />

          {activeCategory && <p className="-mt-1 text-sm text-fg-muted">{activeCategory.description}</p>}

          {results.length === 0 ? (
            <EmptyState
              variant="dashed"
              icon={<Search />}
              title={q ? `No components match “${q}”` : 'No components in this category yet'}
              description={q ? 'Try a tag like “keyboard” or “form”, or clear the category filter.' : 'Add one in src/catalog/components — see docs/ADDING_CONTENT.md.'}
              actions={
                <Button variant="secondary" onClick={() => setSearch({ q: undefined, category: undefined, source: undefined })}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((def) => (
                <ComponentCard key={def.id} def={def} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Page>
  )
}

function CategoryButton({
  label,
  icon,
  count,
  active,
  onClick,
}: {
  label: string
  icon?: ReactNode
  count: number
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'flex h-8 w-full shrink-0 items-center gap-2 rounded-md px-2.5 text-left text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring',
        active ? 'bg-muted text-fg' : 'text-fg-muted hover:bg-muted/60 hover:text-fg',
        count === 0 && !active && 'opacity-50',
      )}
    >
      {icon && <span className={active ? 'text-fg' : 'text-fg-subtle'}>{icon}</span>}
      <span className="flex-1">{label}</span>
      <span className="font-mono text-2xs text-fg-subtle tabular-nums">{count}</span>
    </button>
  )
}
