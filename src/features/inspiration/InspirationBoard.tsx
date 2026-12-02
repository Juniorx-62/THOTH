import { defaultStringifySearch, getRouteApi } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon, GridViewIcon, Idea01Icon, LeftToRightListBulletIcon } from '@hugeicons/core-free-icons'
import { findReferenceCategory, referenceCategories } from '~/catalog/categories'
import { SegmentedControl } from '~/catalog/components/segmented/SegmentedControl'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Button, EmptyState, Kbd, Select, Skeleton, Tooltip, useToast } from '~/components/ui'
import { isFavorite, toggleFavorite, useFavorites } from '~/data/stores/favorites'
import { recordView } from '~/data/stores/history'
import { deleteReference, restoreReference, useReferences } from '~/data/stores/references'
import { updateSettings, useSetting, useSettingsStatus } from '~/data/stores/settings'
import type { Reference } from '~/data/types'
import { Browse } from '~/features/browse/Browse'
import { useBrowse, type BrowseConfig, type BrowseSort } from '~/features/browse/use-browse'
import { useHotkeys } from '~/lib/hotkeys'
import { copyText, hostname } from '~/lib/utils'
import { DropOverlay, useQuickAdd } from './QuickAdd'
import { ReferenceCard, ReferenceRow, type ReferenceActions } from './ReferenceCard'
import { ReferenceDrawer } from './ReferenceDrawer'
import { ReferenceForm, type ReferenceDraft } from './ReferenceForm'

const route = getRouteApi('/inspiration')

const sorts: BrowseSort<Reference>[] = [
  { id: 'recent', label: 'Mais recentes', compare: (a, b) => b.createdAt.localeCompare(a.createdAt) },
  { id: 'name', label: 'Nome (A a Z)', compare: (a, b) => a.title.localeCompare(b.title, 'pt-BR') },
]

const NO_REFERENCES: Reference[] = []

const VIEW_OPTIONS = [
  { value: 'grid' as const, label: 'Grade', icon: <HugeiconsIcon icon={GridViewIcon} aria-hidden /> },
  { value: 'list' as const, label: 'Lista', icon: <HugeiconsIcon icon={LeftToRightListBulletIcon} aria-hidden /> },
]

/**
 * Inspirações: the visitor's own board of references. Filtered like every
 * list of THOTH (src/features/browse), with what only this list has: tags,
 * order, grid or list, quick add by paste or drop, and the side panel that
 * steps through the board as filtered.
 */
export function InspirationBoard() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const { data, status } = useReferences()
  const { data: favs } = useFavorites()
  const view = useSetting('inspirationView')
  const settingsStatus = useSettingsStatus()
  const { toast } = useToast()
  const [editing, setEditing] = useState<Reference | null>(null)
  const [draft, setDraft] = useState<ReferenceDraft | null>(null)
  const [formOpen, setFormOpen] = useState(false)

  /* --------------------------------------------------------- filtering */

  // Until the saved references load, the store holds the starter ones: list nothing rather than the wrong board.
  const items = status === 'loading' ? NO_REFERENCES : data.items
  // Only the categories and tags in use: this list is the visitor's own.
  const categories = useMemo(() => referenceCategories.filter((c) => items.some((r) => r.category === c.id)), [items])
  const tags = useMemo(() => {
    const counts = new Map<string, number>()
    for (const r of items) for (const t of r.tags) counts.set(t, (counts.get(t) ?? 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR')).map(([t]) => ({ id: t, name: t }))
  }, [items])
  const sources = useMemo(
    () => [
      { id: 'thoth', name: 'Seleção do THOTH', description: 'Referências de exemplo que já vêm com o THOTH. Dá para removê-las em Configurações.' },
      { id: 'mine', name: 'Minhas', description: 'As referências que você salvou.' },
    ],
    [],
  )
  const config = useMemo<BrowseConfig<Reference>>(
    () => ({
      items,
      key: (r) => r.id,
      noun: { one: 'referência', many: 'referências', feminine: true },
      favorites: 'reference',
      sorts,
      facets: [
        { param: 'category', label: 'Categoria', allLabel: 'Todas', select: 'single', options: categories, of: (r) => r.category },
        // As de exemplo (seeded) são uma seleção do THOTH; as da pessoa são as que ela salvou.
        { param: 'source', label: 'Origem', allLabel: 'Todas', select: 'single', options: sources, of: (r) => (r.seeded ? 'thoth' : 'mine') },
        { param: 'tag', label: 'Etiquetas', select: 'multiple', limit: 12, options: tags, of: (r) => r.tags },
      ],
      fields: (r) => [
        { value: r.title, weight: 4 },
        { value: r.tags, weight: 2.5 },
        { value: hostname(r.url), weight: 2 },
        { value: findReferenceCategory(r.category)?.name ?? '', weight: 1.5 },
        { value: `${r.description} ${r.notes}`, weight: 1 },
      ],
    }),
    [items, categories, tags, sources],
  )
  const browse = useBrowse(config, search, (patch, { replace }) =>
    navigate({ search: (s) => ({ ...s, ...(patch as Partial<typeof s>) }), replace, resetScroll: false }),
  )

  /* ------------------------------------------------- the open reference */

  const selected = (search.ref && data.items.find((r) => r.id === search.ref)) || null
  const at = selected ? browse.results.findIndex((r) => r.id === selected.id) : -1
  const step = (offset: number) => {
    const next = browse.results[at + offset]
    if (next) navigate({ search: (s) => ({ ...s, ref: next.id }), replace: true, resetScroll: false })
  }
  const close = () => navigate({ search: (s) => ({ ...s, ref: undefined }), replace: true, resetScroll: false })

  /* ----------------------------------------------------------- adding */

  const openNew = (from: ReferenceDraft | null = null) => {
    setEditing(null)
    setDraft(from)
    setFormOpen(true)
  }
  useHotkeys({ n: () => openNew() }, { enabled: !selected && !formOpen })
  const dragging = useQuickAdd((d) => openNew(d), status !== 'loading' && !formOpen)

  // ?new=1 from the command palette
  useEffect(() => {
    if (!search.new) return
    openNew()
    navigate({ search: (s) => ({ ...s, new: undefined }), replace: true, resetScroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.new])

  /* ----------------------------------------------------------- actions */

  const remove = async (ref: Reference) => {
    const wasFav = isFavorite(favs, 'reference', ref.id)
    // Undo is offered for link-only references; uploaded screenshots are freed immediately.
    const snapshot = { ...ref }
    if (search.ref === ref.id) close()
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

  // One object for the whole life of the page, so memoized cards never re-render because of it.
  const latest = useRef({ items: data.items, remove, browse, navigate, toast })
  latest.current = { items: data.items, remove, browse, navigate, toast }
  const actions = useMemo<ReferenceActions>(() => {
    const find = (id: string) => latest.current.items.find((r) => r.id === id)
    return {
      open: (id) => {
        latest.current.navigate({ search: (s) => ({ ...s, ref: id }), resetScroll: false })
        recordView('reference', id)
      },
      edit: (id) => {
        const r = find(id)
        if (!r) return
        setEditing(r)
        setDraft(null)
        setFormOpen(true)
      },
      remove: (id) => {
        const r = find(id)
        if (r) void latest.current.remove(r)
      },
      copyLink: (id) => {
        const r = find(id)
        if (r) void copyText(r.url).then(() => latest.current.toast({ title: 'Link copiado', duration: 2000 }))
      },
      toggleTag: (tag) => latest.current.browse.toggle('tag', tag),
    }
  }, [])

  /** From the panel: show the board filtered by the tag, with the panel closed. */
  const filterByTag = (tag: string) =>
    navigate({ search: (s) => ({ ...s, ref: undefined, tag: [...new Set([...(s.tag ? s.tag.split(',') : []), tag])].join(',') }), resetScroll: false })

  const hrefOf = (id: string) => '/inspiration' + defaultStringifySearch({ ...search, ref: id, new: undefined })
  const activeTags = search.tag ?? ''
  const loading = status === 'loading' || settingsStatus === 'loading'

  const sortControl = (
    <Select
      aria-label="Ordenar"
      className="w-44"
      disabled={browse.searching}
      value={browse.searching ? 'relevance' : (browse.sortId ?? 'recent')}
      onValueChange={browse.setSort}
      options={browse.searching ? [{ value: 'relevance', label: 'Mais relevantes' }] : sorts.map((s) => ({ value: s.id, label: s.label }))}
    />
  )
  const viewControl = (
    <SegmentedControl
      label="Visualização"
      iconOnly
      className="shrink-0"
      options={VIEW_OPTIONS}
      value={view}
      onValueChange={(v) => updateSettings({ inspirationView: v })}
    />
  )

  return (
    <Page>
      <PageHeader
        title="Inspirações"
        description={
          <>
            Guarde sites, capturas de tela e anotações que inspiram você, para consultar enquanto cria.{' '}
            {/* Pasting with the keyboard and dragging files: not on touch screens. */}
            <span className="pointer-coarse:hidden">
              Para salvar rápido, copie um link ou uma imagem e cole aqui com <Kbd keys="mod+v" className="align-[-2px]" />, ou arraste para a página.
            </span>
          </>
        }
        actions={
          <Tooltip content="Adicionar uma referência" shortcut="N">
            <Button leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />} onClick={() => openNew()} aria-keyshortcuts="n">
              Adicionar referência
            </Button>
          </Tooltip>
        }
      />

      {!loading && data.items.length === 0 ? (
        <EmptyState
          variant="dashed"
          icon={<HugeiconsIcon icon={Idea01Icon} aria-hidden />}
          title="Você ainda não salvou nenhuma referência"
          description="Guarde sites, capturas e padrões para rever enquanto cria. Cole um link ou uma imagem aqui."
          actions={
            <Button leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />} onClick={() => openNew()}>
              Salvar a primeira referência
            </Button>
          }
        />
      ) : (
        <Browse
          browse={browse}
          layout={view === 'list' ? 'list' : 'grid'}
          searchLabel="Buscar referências"
          searchTip="Tente o nome do site, uma etiqueta ou uma palavra das suas anotações."
          loading={loading}
          skeleton={<BoardSkeleton />}
          toolbarEnd={
            <>
              {sortControl}
              {viewControl}
            </>
          }
          sheetEnd={
            <div className="flex flex-col gap-4 border-t border-border pt-5 sm:hidden">
              <div className="flex items-center justify-between gap-3">
                <span className="inscription text-fg-subtle">Ordenar</span>
                {sortControl}
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="inscription text-fg-subtle">Visualização</span>
                {viewControl}
              </div>
            </div>
          }
          renderItem={(r, _i, hidden) =>
            view === 'list' ? (
              <ReferenceRow reference={r} href={hrefOf(r.id)} actions={actions} activeTags={activeTags} hidden={hidden} />
            ) : (
              <ReferenceCard reference={r} href={hrefOf(r.id)} actions={actions} activeTags={activeTags} hidden={hidden} />
            )
          }
        />
      )}

      <ReferenceDrawer
        reference={selected}
        position={at >= 0 ? `${at + 1} de ${browse.results.length}` : undefined}
        onClose={close}
        onPrevious={at > 0 ? () => step(-1) : undefined}
        onNext={at >= 0 && at < browse.results.length - 1 ? () => step(1) : undefined}
        actions={actions}
        onTag={filterByTag}
      />

      <ReferenceForm open={formOpen} onOpenChange={setFormOpen} reference={editing} draft={draft} />
      <DropOverlay active={dragging} />
    </Page>
  )
}

function BoardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2 @3xl:grid-cols-3" role="status" aria-label="Carregando as referências">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-border bg-surface">
          <Skeleton className="aspect-[16/10] rounded-none" />
          <div className="flex flex-col gap-2 p-4">
            <Skeleton shape="text" width="60%" />
            <Skeleton shape="text" width="35%" />
            <Skeleton shape="text" width="90%" />
          </div>
        </div>
      ))}
    </div>
  )
}
