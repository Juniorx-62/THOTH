import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Add01Icon,
  Cancel01Icon,
  Delete02Icon,
  GridViewIcon,
  Idea01Icon,
  LeftToRightListBulletIcon,
  LinkSquare02Icon,
  MoreHorizontalIcon,
  PencilEdit01Icon,
  Search01Icon,
  StarIcon,
} from '@hugeicons/core-free-icons'
import { findReferenceCategory, referenceCategories } from '~/catalog/categories'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Badge, Button, Drawer, DropdownMenu, EmptyState, Input, Select, Skeleton, Tooltip, useToast } from '~/components/ui'
import { isFavorite, toggleFavorite, useFavorites } from '~/data/stores/favorites'
import { recordView } from '~/data/stores/history'
import { deleteReference, restoreReference, useReferences } from '~/data/stores/references'
import type { Reference } from '~/data/types'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { ReferenceCover } from '~/features/inspiration/ReferenceCover'
import { ReferenceForm } from '~/features/inspiration/ReferenceForm'
import { useHotkeys } from '~/lib/hotkeys'
import { searchItems } from '~/lib/search'
import { cn, copyText, formatDate, hostname } from '~/lib/utils'
import { privateHead } from '~/features/seo/page-heads'

interface InspirationSearch {
  ref?: string
  new?: number
}

export const Route = createFileRoute('/inspiration')({
  validateSearch: (s: Record<string, unknown>): InspirationSearch => ({
    ref: typeof s.ref === 'string' ? s.ref : undefined,
    new: s.new ? 1 : undefined,
  }),
  head: () => privateHead('Inspirações', '/inspiration', 'Guarde sites, capturas de tela e anotações que inspiram você e consulte enquanto cria. As referências ficam salvas neste navegador.'),
  staticData: { crumb: 'Inspirações', trail: [{ label: 'Ferramentas' }] },
  component: InspirationBoard,
})

type Sort = 'recent' | 'name'

/** Tags shown before “Mostrar mais N” — keeps the filter row to one line on desktop. */
const TAG_LIMIT = 10

function InspirationBoard() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/inspiration' })
  const { data, status } = useReferences()
  const { data: favs } = useFavorites()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | null>('all')
  const [tags, setTags] = useState<string[]>([])
  const [onlyFavs, setOnlyFavs] = useState(false)
  const [sort, setSort] = useState<Sort>('recent')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [showAllTags, setShowAllTags] = useState(false)
  const [editing, setEditing] = useState<Reference | null>(null)
  const [formOpen, setFormOpen] = useState(false)

  const openNew = () => {
    setEditing(null)
    setFormOpen(true)
  }
  useHotkeys({ n: openNew })

  // ?new=1 from the command palette
  useEffect(() => {
    if (!search.new) return
    openNew()
    navigate({ search: (s) => ({ ...s, new: undefined }), replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.new])

  const allTags = useMemo(() => {
    const counts = new Map<string, number>()
    for (const r of data.items) for (const t of r.tags) counts.set(t, (counts.get(t) ?? 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t)
  }, [data.items])

  const results = useMemo(() => {
    let list = data.items.filter(
      (r) =>
        (category === 'all' || r.category === category) &&
        tags.every((t) => r.tags.includes(t)) &&
        (!onlyFavs || isFavorite(favs, 'reference', r.id)),
    )
    list = searchItems(list, query, (r) => [
      { value: r.title, weight: 4 },
      { value: r.tags, weight: 2.5 },
      { value: hostname(r.url), weight: 2 },
      { value: findReferenceCategory(r.category)?.name ?? '', weight: 1.5 },
      { value: `${r.description} ${r.notes}`, weight: 1 },
    ])
    if (!query.trim()) list = [...list].sort((a, b) => (sort === 'name' ? a.title.localeCompare(b.title) : b.createdAt.localeCompare(a.createdAt)))
    return list
  }, [data.items, category, tags, onlyFavs, favs, query, sort])

  const selected = data.items.find((r) => r.id === search.ref) ?? null
  const filtersActive = query || category !== 'all' || tags.length || onlyFavs

  const remove = async (ref: Reference) => {
    const wasFav = isFavorite(favs, 'reference', ref.id)
    // Undo is offered for link-only references; uploaded screenshots are freed immediately.
    const snapshot = { ...ref }
    navigate({ search: {}, replace: true })
    await deleteReference(ref.id)
    toast({
      title: 'Referência excluída',
      description: ref.title,
      action:
        snapshot.image?.kind === 'asset'
          ? undefined
          : {
              label: 'Desfazer',
              onClick: () => {
                restoreReference(snapshot)
                if (wasFav) toggleFavorite('reference', snapshot.id)
              },
            },
    })
  }

  const menuFor = (r: Reference) => [
    { label: 'Abrir o site', icon: <HugeiconsIcon icon={LinkSquare02Icon} aria-hidden />, onSelect: () => window.open(r.url, '_blank', 'noopener,noreferrer') },
    { label: 'Copiar o link', icon: <HugeiconsIcon icon={LinkSquare02Icon} aria-hidden />, onSelect: () => void copyText(r.url).then(() => toast({ title: 'Link copiado', duration: 2000 })) },
    { label: 'Editar', icon: <HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />, onSelect: () => (setEditing(r), setFormOpen(true)) },
    { type: 'separator' as const },
    { label: 'Excluir', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, onSelect: () => void remove(r) },
  ]

  return (
    <Page>
      <PageHeader
        eyebrow="Ferramentas"
        title="Inspirações"
        description="Guarde aqui sites, capturas de tela e anotações que inspiram você, para consultar enquanto cria. Filtre por categoria ou etiqueta e marque com estrela as referências que mais usa."
        actions={
          <Tooltip content="Adicionar uma referência" shortcut="N">
            <Button leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />} onClick={openNew} aria-keyshortcuts="n">
              Adicionar referência
            </Button>
          </Tooltip>
        }
      />

      <div className="mb-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            className="w-full sm:w-auto sm:max-w-sm sm:flex-1"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, etiqueta, site ou anotação…"
            aria-label="Buscar referências"
            leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
          />
          <div className="min-w-0 flex-1 sm:w-44 sm:flex-none">
            <Select
              aria-label="Categoria"
              value={category}
              onValueChange={setCategory}
              options={[{ value: 'all', label: 'Todas as categorias' }, ...referenceCategories.map((c) => ({ value: c.id, label: c.name }))]}
            />
          </div>
          <Button variant={onlyFavs ? 'secondary' : 'ghost'} aria-pressed={onlyFavs} leftIcon={<HugeiconsIcon icon={StarIcon} aria-hidden className={onlyFavs ? 'fill-accent text-accent' : ''} />} onClick={() => setOnlyFavs(!onlyFavs)}>
            Só favoritos
          </Button>
          <div className="flex w-full items-center justify-between gap-2 sm:ml-auto sm:w-auto sm:justify-start">
            <div className="w-36">
              <Select
                aria-label="Ordenar"
                value={sort}
                onValueChange={(v) => setSort(v as Sort)}
                options={[
                  { value: 'recent', label: 'Mais recentes' },
                  { value: 'name', label: 'Nome (A a Z)' },
                ]}
              />
            </div>
            <div role="group" aria-label="Visualização" className="flex h-control-md rounded-lg border border-border bg-background-subtle p-0.5">
              {(['grid', 'list'] as const).map((v) => (
                <button
                  key={v}
                  aria-label={v === 'grid' ? 'Ver em grade' : 'Ver em lista'}
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={cn('grid aspect-square h-full place-items-center rounded-md', view === v ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-border-strong' : 'text-fg-subtle hover:text-fg')}
                >
                  {v === 'grid' ? <HugeiconsIcon icon={GridViewIcon} aria-hidden className="size-3.5" /> : <HugeiconsIcon icon={LeftToRightListBulletIcon} aria-hidden className="size-3.5" />}
                </button>
              ))}
            </div>
          </div>
        </div>
        {allTags.length > 0 && (
          <div
            className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
            role="group"
            aria-label="Filtrar por etiqueta"
          >
            {(showAllTags ? allTags : allTags.slice(0, TAG_LIMIT)).map((t) => {
              const on = tags.includes(t)
              return (
                <button
                  key={t}
                  aria-pressed={on}
                  onClick={() => setTags((cur) => (on ? cur.filter((x) => x !== t) : [...cur, t]))}
                  className={cn(
                    'h-6 shrink-0 rounded-full border px-2.5 text-xs whitespace-nowrap transition-colors',
                    on ? 'border-primary/60 bg-primary/12 text-primary-emphasis' : 'border-border text-fg-muted hover:border-border-strong hover:text-fg',
                  )}
                >
                  {t}
                </button>
              )
            })}
            {allTags.length > TAG_LIMIT && (
              <button
                onClick={() => setShowAllTags((v) => !v)}
                aria-expanded={showAllTags}
                className="h-6 shrink-0 rounded-full px-2 text-xs whitespace-nowrap text-fg-subtle hover:text-fg"
              >
                {showAllTags ? 'Mostrar menos' : `Mostrar mais ${allTags.length - TAG_LIMIT}`}
              </button>
            )}
            {filtersActive ? (
              <button
                onClick={() => {
                  setQuery('')
                  setCategory('all')
                  setTags([])
                  setOnlyFavs(false)
                }}
                className="inline-flex h-6 shrink-0 items-center gap-1 px-2 text-xs whitespace-nowrap text-fg-subtle hover:text-fg"
              >
                <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3" /> Limpar filtros
              </button>
            ) : null}
          </div>
        )}
      </div>

      {status === 'loading' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Carregando as referências">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-border bg-surface">
              <Skeleton className="h-40 rounded-none" />
              <div className="flex flex-col gap-2 p-4">
                <Skeleton shape="text" width="60%" />
                <Skeleton shape="text" width="35%" />
              </div>
            </div>
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <EmptyState
          variant="dashed"
          icon={<HugeiconsIcon icon={Idea01Icon} aria-hidden />}
          title="Você ainda não salvou nenhuma referência"
          description="Guarde sites, capturas de tela e padrões que você quer rever enquanto cria. Eles ficam salvos neste navegador."
          actions={
            <Button leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />} onClick={openNew}>
              Salvar a primeira referência
            </Button>
          }
        />
      ) : results.length === 0 ? (
        <EmptyState icon={<HugeiconsIcon icon={Search01Icon} aria-hidden />} title="Nenhuma referência com esses filtros" description="Tente outra etiqueta ou limpe os filtros." />
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((r) => (
            <article
              key={r.id}
              className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong has-[a.card-link:focus-visible]:outline-2 has-[a.card-link:focus-visible]:outline-ring"
            >
              <ReferenceCover reference={r} className="h-40 w-full border-b border-border" />
              <div className="flex flex-1 flex-col gap-2 p-4">
                <div className="flex items-start gap-2">
                  <div className="flex min-w-0 flex-1 flex-col">
                    <h2 className="truncate text-sm font-medium text-fg">
                      <a
                        href={`?ref=${r.id}`}
                        onClick={(e) => {
                          e.preventDefault()
                          navigate({ search: { ref: r.id } })
                          recordView('reference', r.id)
                        }}
                        className="card-link outline-none after:absolute after:inset-0"
                      >
                        {r.title}
                      </a>
                    </h2>
                    {/* The typographic cover already shows the host; repeat it only under screenshots. */}
                    {r.image && <span className="truncate font-mono text-xs text-fg-subtle">{hostname(r.url)}</span>}
                  </div>
                  <div className="relative z-10 flex items-center">
                    <FavoriteButton kind="reference" id={r.id} name={r.title} />
                    <DropdownMenu items={menuFor(r)} align="end">
                      <Button variant="ghost" size="icon-sm" aria-label={`Ações para ${r.title}`}>
                        <HugeiconsIcon icon={MoreHorizontalIcon} aria-hidden />
                      </Button>
                    </DropdownMenu>
                  </div>
                </div>
                {r.description && <p className="line-clamp-2 text-sm text-fg-muted">{r.description}</p>}
                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
                  <Badge tone="outline">{findReferenceCategory(r.category)?.name ?? 'Outra'}</Badge>
                  {r.tags.slice(0, 3).map((t) => (
                    <Badge key={t}>{t}</Badge>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
          {results.map((r) => (
            <li key={r.id} className="relative flex items-center gap-4 px-3 py-2.5 hover:bg-muted/40">
              <ReferenceCover reference={r} className="h-12 w-20 shrink-0 rounded-md border border-border [&_span:first-child]:hidden" />
              <div className="flex min-w-0 flex-1 flex-col">
                <a
                  href={`?ref=${r.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    navigate({ search: { ref: r.id } })
                    recordView('reference', r.id)
                  }}
                  className="truncate text-sm font-medium text-fg hover:underline"
                >
                  {r.title}
                </a>
                <span className="truncate text-xs text-fg-subtle">
                  {hostname(r.url)} · {findReferenceCategory(r.category)?.name} · {formatDate(r.createdAt)}
                </span>
              </div>
              <div className="hidden gap-1 md:flex">
                {r.tags.slice(0, 3).map((t) => (
                  <Badge key={t}>{t}</Badge>
                ))}
              </div>
              <FavoriteButton kind="reference" id={r.id} name={r.title} />
              <DropdownMenu items={menuFor(r)} align="end">
                <Button variant="ghost" size="icon-sm" aria-label={`Ações para ${r.title}`}>
                  <HugeiconsIcon icon={MoreHorizontalIcon} aria-hidden />
                </Button>
              </DropdownMenu>
            </li>
          ))}
        </ul>
      )}

      <Drawer
        open={!!selected}
        onOpenChange={(o) => !o && navigate({ search: {}, replace: true })}
        title={selected?.title ?? 'Referência'}
        description={selected ? hostname(selected.url) : undefined}
        footer={
          selected && (
            <>
              <Button variant="destructive" leftIcon={<HugeiconsIcon icon={Delete02Icon} aria-hidden />} onClick={() => void remove(selected)} className="mr-auto">
                Excluir
              </Button>
              <Button variant="secondary" leftIcon={<HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />} onClick={() => (setEditing(selected), setFormOpen(true))}>
                Editar
              </Button>
              <a href={selected.url} target="_blank" rel="noreferrer noopener" className="inline-flex h-8 items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-fg hover:bg-primary-hover">
                Abrir o site <HugeiconsIcon icon={LinkSquare02Icon} aria-hidden className="size-3.5" />
              </a>
            </>
          )
        }
      >
        {selected && (
          <div className="flex flex-col gap-5 p-5">
            <ReferenceCover reference={selected} className="aspect-video w-full rounded-lg border border-border" />
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="outline">{findReferenceCategory(selected.category)?.name}</Badge>
              {selected.tags.map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
              <FavoriteButton kind="reference" id={selected.id} name={selected.title} className="ml-auto" />
            </div>
            {selected.description && (
              <section className="flex flex-col gap-1">
                <h3 className="inscription text-fg-subtle">Descrição</h3>
                <p className="text-sm text-fg">{selected.description}</p>
              </section>
            )}
            <section className="flex flex-col gap-1">
              <h3 className="inscription text-fg-subtle">Anotações</h3>
              <p className="text-sm whitespace-pre-wrap text-fg-muted">{selected.notes || 'Nenhuma anotação ainda.'}</p>
            </section>
            <p className="text-xs text-fg-subtle">
              Salva em {formatDate(selected.createdAt)}
              {selected.seeded && ' · referência de exemplo'}
            </p>
          </div>
        )}
      </Drawer>

      <ReferenceForm open={formOpen} onOpenChange={setFormOpen} reference={editing} />
    </Page>
  )
}
