import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { catalog } from '~/catalog'
import { componentCategories } from '~/catalog/categories'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Button, EmptyState, Input, Kbd, buttonClasses } from '~/components/ui'
import { ComponentCard } from '~/features/library/ComponentCard'
import { searchItems } from '~/lib/search'
import { cn } from '~/lib/utils'
import { componentsHead } from '~/features/seo/page-heads'

interface LibrarySearch {
  category?: string
  q?: string
}

export const Route = createFileRoute('/components/')({
  validateSearch: (s: Record<string, unknown>): LibrarySearch => ({
    category: typeof s.category === 'string' ? s.category : undefined,
    q: typeof s.q === 'string' && s.q ? s.q : undefined,
  }),
  head: () => componentsHead(),
  staticData: { crumb: 'Componentes', trail: [{ label: 'Biblioteca' }] },
  component: LibraryPage,
})

function LibraryPage() {
  const { category, q = '' } = Route.useSearch()
  const navigate = useNavigate({ from: '/components/' })
  const setSearch = (patch: LibrarySearch) => navigate({ search: (s) => ({ ...s, ...patch }), replace: true })

  const results = useMemo(() => {
    const scoped = category ? catalog.components.filter((c) => c.category === category) : catalog.components
    return searchItems(scoped, q, (c) => [
      { value: c.name, weight: 4 },
      { value: c.tags, weight: 2.5 },
      { value: componentCategories.find((x) => x.id === c.category)?.name ?? '', weight: 2 },
      { value: c.description, weight: 1 },
    ])
  }, [category, q])

  const counts = useMemo(() => {
    const m = new Map<string, number>()
    for (const c of catalog.components) m.set(c.category, (m.get(c.category) ?? 0) + 1)
    return m
  }, [])

  const activeCategory = componentCategories.find((c) => c.id === category)

  // The category list scrolls on its own (sideways on phones, inside the sticky
  // column on desktop): keep the selected one in view, e.g. after a deep link.
  // Only those scrollers move, never the page, so restored scroll stays put.
  const navRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const nav = navRef.current
    const active = nav?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!nav || !active) return
    for (const box of [active.closest('ul'), nav]) {
      if (!box) continue
      const b = box.getBoundingClientRect()
      const r = active.getBoundingClientRect()
      if (box.scrollHeight > box.clientHeight && (r.top < b.top || r.bottom > b.bottom)) box.scrollTop += r.top - b.top - (b.height - r.height) / 2
      if (box.scrollWidth > box.clientWidth && (r.left < b.left || r.right > b.right)) box.scrollLeft += r.left - b.left - (b.width - r.width) / 2
    }
  }, [category])

  return (
    <Page>
      <PageHeader
        eyebrow="Biblioteca"
        title="Componentes"
        description="Peças prontas de interface, como botões, campos, tabelas e janelas, feitas em React (uma ferramenta muito usada para montar telas na web). Abra uma para ver a prévia ao vivo, testar as variações e copiar o código-fonte."
        actions={
          <Link to="/playground/$componentId" params={{ componentId: results[0]?.id ?? 'button' }} className={buttonClasses('secondary', 'md')}>
            Abrir a Área de testes
          </Link>
        }
      />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* 28 entries are taller than a laptop screen: on desktop the sticky column
            scrolls on its own, so the last categories stay reachable mid-page. */}
        <nav
          ref={navRef}
          aria-label="Categorias"
          className="lg:sticky lg:top-[calc(var(--layout-header)+1.5rem)] lg:-m-1 lg:max-h-[calc(100dvh-var(--layout-header)-2.5rem)] lg:w-54 lg:shrink-0 lg:overflow-y-auto lg:overscroll-contain lg:p-1 lg:[scrollbar-width:thin]"
        >
          <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 scrollbar-none lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
            <li>
              <CategoryButton label="Todos" count={catalog.components.length} active={!category} onClick={() => setSearch({ category: undefined })} />
            </li>
            {componentCategories.map((c) => (
              <li key={c.id}>
                <CategoryButton
                  label={c.name}
                  icon={<HugeiconsIcon icon={c.icon} className="size-3.5" aria-hidden />}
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
              placeholder={activeCategory ? `Buscar em ${activeCategory.name}…` : 'Buscar por nome, etiqueta ou descrição…'}
              aria-label="Buscar componentes"
              leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
              trailing={
                q ? (
                  <button
                    type="button"
                    aria-label="Limpar busca"
                    onClick={() => setSearch({ q: undefined })}
                    className="grid size-6 place-items-center rounded text-fg-subtle hover:bg-muted hover:text-fg"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" />
                  </button>
                ) : undefined
              }
            />
            <span className="text-sm text-fg-subtle tabular-nums" aria-live="polite">
              {results.length} {results.length === 1 ? 'componente' : 'componentes'}
              {activeCategory && <> em {activeCategory.name}</>}
            </span>
            <span className="ml-auto hidden items-center gap-1.5 text-xs text-fg-subtle md:flex">
              Buscar em todo o THOTH <Kbd keys="mod+k" />
            </span>
          </div>

          {activeCategory && <p className="-mt-1 text-sm text-fg-muted">{activeCategory.description}</p>}

          {results.length === 0 ? (
            <EmptyState
              variant="dashed"
              icon={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
              title={q ? `Nenhum componente encontrado para “${q}”` : 'Ainda não há componentes nesta categoria'}
              description={
                q
                  ? 'Tente outra palavra, como “tabela” ou “formulário”, ou limpe o filtro de categoria.'
                  : 'Adicione um em src/catalog/components (veja docs/ADDING_CONTENT.md).'
              }
              actions={
                <Button variant="secondary" onClick={() => setSearch({ q: undefined, category: undefined })}>
                  Limpar filtros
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
