import { Fragment, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from 'react'
import { defaultStringifySearch, useRouterState } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUp01Icon, Cancel01Icon, FilterHorizontalIcon, Search01Icon, StarIcon } from '@hugeicons/core-free-icons'
import { useShell } from '~/components/app/shell-context'
import { Button, Drawer, EmptyState, Input, Tooltip } from '~/components/ui'
import { cn, pluralize } from '~/lib/utils'
import type { BrowseFacet, BrowseNoun, BrowseOption, BrowseParams, BrowseState } from './use-browse'

/*
 * The filtering interface shared by the list pages. Same anatomy everywhere:
 *
 *   search · favourites · (page controls) ·· Filtros (phones)
 *   ┌ facets ┐  12 de 82 componentes · [Campos ×] · Limpar filtros
 *   │ …      │  ┌ result ┐ ┌ result ┐ ┌ result ┐
 *
 * From xl up the facets sit in a column beside the results; below it, the
 * main facet is a row of chips and every facet lives in a sheet ("Filtros").
 * Results that leave the list are kept, hidden: bringing them back costs
 * almost nothing, so filters can be switched back and forth without
 * rebuilding live previews.
 */

/** Cards that render their preview at once, so the first screen is complete. The rest wait until scrolled near. */
export const EAGER_PREVIEWS = 6

const ROW =
  'flex h-8 w-full min-w-0 items-center gap-2 rounded-md px-2.5 text-left text-sm whitespace-nowrap outline-offset-[-2px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-ring'

interface BrowseProps<T> {
  browse: BrowseState<T>
  /**
   * One result. `index` is its place in the results (-1 while hidden): pass
   * `index < EAGER_PREVIEWS` to previews. `hidden` goes on the item's root
   * element: a filtered-out result stays mounted, out of sight.
   */
  renderItem: (item: T, index: number, hidden: boolean) => ReactNode
  layout?: 'grid' | 'list'
  /** Accessible name of the search field: "Buscar componentes". */
  searchLabel: string
  /** Shown while the items load (user data). */
  loading?: boolean
  skeleton?: ReactNode
  /** Controls beside the search from sm up (order, view). */
  toolbarEnd?: ReactNode
  /** The same controls inside the filter sheet on phones. */
  sheetEnd?: ReactNode
  /** What to try when a search finds nothing. */
  searchTip?: string
}

/** "todos os componentes" / "todas as animações", "um componente" / "uma animação". */
function words(noun: BrowseNoun) {
  const f = !!noun.feminine
  return { ...noun, all: f ? 'todas' : 'todos', the: f ? 'as' : 'os', a: f ? 'uma' : 'um', none: f ? 'Nenhuma' : 'Nenhum', it: f ? 'la' : 'lo', starred: f ? 'favoritas' : 'favoritos' }
}

export function Browse<T>({ browse, renderItem, layout = 'grid', searchLabel, loading, skeleton, toolbarEnd, sheetEnd, searchTip }: BrowseProps<T>) {
  const { config } = browse
  const { one, many, the, all, starred } = words(config.noun)
  const primary = config.facets[0]
  const [sheetOpen, setSheetOpen] = useState(false)
  const toolbarRef = useRef<HTMLDivElement>(null)
  const resultsRef = useRef<HTMLElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const headingId = useId()
  const stuck = useStuck(toolbarRef)
  const hrefFor = useHrefFor(browse.params)

  // After a change made here, bring the start of the results back into view if the
  // list had been scrolled past it (the toolbar stays on screen, the results did not).
  useEffect(() => {
    if (!browse.takeUserChange()) return
    const results = resultsRef.current
    const bar = toolbarRef.current
    if (!results || !bar) return
    const below = bar.getBoundingClientRect().bottom + 8
    const top = results.getBoundingClientRect().top
    if (top < below) window.scrollBy({ top: top - below })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [browse.results])

  const scope = primary ? primary.options.find((o) => o.id === browse.selection[primary.param]?.[0]) : undefined
  const described = config.facets
    .filter((f) => f.select === 'single')
    .map((f) => f.options.find((o) => o.id === browse.selection[f.param]?.[0])?.description)
    .filter(Boolean)
  const activeCount = browse.active.length
  const total = config.items.length
  const shown = browse.results.length
  const summary = browse.filtered ? `${shown} de ${pluralize(total, one, many)}` : pluralize(total, one, many)

  const focusSearch = () => inputRef.current?.focus({ preventScroll: true })

  return (
    <div className="grid grid-cols-1 gap-x-8 xl:grid-cols-[14rem_minmax(0,1fr)]">
      <BackToTop />
      {/* Toolbar first in reading order: the search is what most people reach for. */}
      <div
        ref={toolbarRef}
        data-stuck={stuck || undefined}
        className="sticky top-(--layout-header) z-20 -mx-4 flex items-center gap-2 border-b border-transparent bg-background px-4 py-3 transition-[border-color] duration-200 data-stuck:border-border sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 xl:col-start-2 xl:row-start-1 xl:mx-0 xl:px-0"
      >
        <Input
          ref={inputRef}
          className="min-w-0 flex-1"
          value={browse.query}
          onChange={(e) => browse.setQuery(e.target.value)}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') browse.flushQuery()
            else if (e.key === 'Escape' && browse.query) {
              e.preventDefault()
              e.stopPropagation()
              browse.clearQuery()
            }
          }}
          placeholder={scope ? (scope.name.length > 14 ? 'Buscar nesta categoria…' : `Buscar em ${scope.name}…`) : `Buscar ${many}…`}
          aria-label={searchLabel}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
          trailing={
            browse.query ? (
              <button
                type="button"
                aria-label="Limpar a busca"
                onClick={() => {
                  browse.clearQuery()
                  focusSearch()
                }}
                className="grid size-6 place-items-center rounded text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
              >
                <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" />
              </button>
            ) : undefined
          }
        />
        {config.favorites && (
          <Tooltip content={browse.favOnly ? `Mostrar ${all}` : `Mostrar só ${the} ${many} ${starred}`}>
            <Button
              variant={browse.favOnly ? 'secondary' : 'ghost'}
              aria-pressed={browse.favOnly}
              onClick={() => browse.setFavOnly(!browse.favOnly)}
              className="max-sm:px-2"
              leftIcon={<HugeiconsIcon icon={StarIcon} aria-hidden className={cn('transition-colors', browse.favOnly && 'fill-accent text-accent')} />}
            >
              <span className="max-sm:sr-only">Favoritos</span>
              {browse.favoritesReady && !loading && <span className="font-mono text-2xs text-fg-subtle tabular-nums">{browse.favCount}</span>}
            </Button>
          </Tooltip>
        )}
        {toolbarEnd && <div className="hidden items-center gap-2 sm:flex">{toolbarEnd}</div>}
        <Button
          variant="secondary"
          className="xl:hidden"
          aria-haspopup="dialog"
          aria-expanded={sheetOpen}
          onClick={() => setSheetOpen(true)}
          leftIcon={<HugeiconsIcon icon={FilterHorizontalIcon} aria-hidden />}
        >
          <span className="max-sm:sr-only">Filtros</span>
          {activeCount > 0 && (
            <span className="grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 font-mono text-3xs text-primary-fg tabular-nums">
              <span className="sr-only">, ativos: </span>
              {activeCount}
            </span>
          )}
        </Button>
      </div>

      {/* Scrolls on its own when taller than the window, with no bar: the edge that still has
          options past it fades out. At either end the wheel goes on to the page. */}
      <aside
        aria-label="Filtros"
        className="hidden xl:sticky xl:top-[calc(var(--layout-header)+0.75rem)] xl:col-start-1 xl:row-span-2 xl:row-start-1 xl:-mx-1 xl:block xl:max-h-[calc(100dvh-var(--layout-header)-1.5rem)] xl:self-start xl:overflow-y-auto xl:px-1 xl:pt-3 xl:pb-4 xl:scrollbar-none xl:scroll-fade-y"
      >
        <FacetPanel browse={browse} hrefFor={hrefFor} loading={loading} heading="h2" />
      </aside>

      <section ref={resultsRef} aria-labelledby={headingId} className="min-w-0 xl:col-start-2 xl:row-start-2">
        <h2 id={headingId} className="sr-only">
          Resultados
        </h2>
        {primary && <PrimaryChips facet={primary} browse={browse} hrefFor={hrefFor} loading={loading} />}
        <Summary browse={browse} text={loading ? 'Carregando…' : summary} loading={loading} onCleared={focusSearch} />
        {described.length > 0 && <p className="-mt-1 mb-4 max-w-2xl text-sm text-fg-muted">{described.join(' ')}</p>}

        {loading ? (
          <div className="@container">{skeleton}</div>
        ) : (
          <>
            <div className="@container">
              <ResultList browse={browse} layout={layout} renderItem={renderItem} />
            </div>
            {shown === 0 && <NoResults browse={browse} scope={scope} searchTip={searchTip} onCleared={focusSearch} />}
          </>
        )}
      </section>

      <Drawer
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        side="bottom"
        title="Filtros"
        footer={
          <>
            {browse.filtered && (
              <Button variant="ghost" className="mr-auto" onClick={browse.clearAll}>
                Limpar filtros
              </Button>
            )}
            <Button onClick={() => setSheetOpen(false)}>{shown === 0 ? 'Fechar' : `Mostrar ${pluralize(shown, one, many)}`}</Button>
          </>
        }
      >
        <div className="flex flex-col gap-6 px-4 py-4">
          <FacetPanel browse={browse} hrefFor={hrefFor} loading={loading} heading="h3" />
          {sheetEnd}
        </div>
      </Drawer>
    </div>
  )
}

/* ---------------------------------------------------------------- links */

/** URL of the list with a change applied, for real links (open in a new tab, copy the address). */
function useHrefFor(params: BrowseParams) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  return (patch: BrowseParams) => pathname + defaultStringifySearch({ ...params, ...patch })
}

type HrefFor = ReturnType<typeof useHrefFor>

/** A plain click filters in place; Ctrl, Cmd, Shift or the middle button open the link as usual. */
function onPlainClick(run: () => void) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    run()
  }
}

/* --------------------------------------------------------------- facets */

type Heading = 'h2' | 'h3'

function FacetPanel<T>({ browse, hrefFor, loading, heading }: { browse: BrowseState<T>; hrefFor: HrefFor; loading?: boolean; heading: Heading }) {
  return (
    <div className="flex flex-col gap-6">
      {browse.config.facets.map((facet) =>
        facet.select === 'single' ? (
          <SingleFacet key={facet.param} facet={facet} browse={browse} hrefFor={hrefFor} loading={loading} heading={heading} />
        ) : (
          <MultipleFacet key={facet.param} facet={facet} browse={browse} heading={heading} />
        ),
      )}
    </div>
  )
}

function SingleFacet<T>({ facet, browse, hrefFor, loading, heading: H }: { facet: BrowseFacet<T>; browse: BrowseState<T>; hrefFor: HrefFor; loading?: boolean; heading: Heading }) {
  const id = useId()
  const listRef = useRef<HTMLUListElement>(null)
  const selected = browse.selection[facet.param]?.[0]
  const counts = browse.counts[facet.param]
  // The main facet always marks where you are; the others only once something is picked,
  // so a column of facets shows one highlighted "Todos", not one per group.
  const main = browse.config.facets[0] === facet
  useKeepCurrentInView(listRef, selected)
  const row = (option: BrowseOption | null) => {
    const current = option ? selected === option.id : !selected
    const marked = current && (main || !!option)
    const count = option ? (counts?.by.get(option.id) ?? 0) : (counts?.all ?? 0)
    return (
      <a
        href={hrefFor(browse.facetPatch(facet.param, option?.id))}
        onClick={onPlainClick(() => browse.select(facet.param, option?.id))}
        aria-current={current ? 'true' : undefined}
        className={cn(
          ROW,
          marked ? 'bg-muted text-fg' : current ? 'text-fg hover:bg-muted/60' : 'text-fg-muted hover:bg-muted/60 hover:text-fg',
          !current && !loading && count === 0 && 'opacity-50',
        )}
      >
        {option?.icon && <HugeiconsIcon icon={option.icon} aria-hidden className={cn('size-3.5 shrink-0', current ? 'text-fg' : 'text-fg-subtle')} />}
        <span className="min-w-0 flex-1 truncate">{option ? option.name : (facet.allLabel ?? 'Todos')}</span>
        {!loading && <span className={cn('font-mono text-2xs tabular-nums', current ? 'text-fg-muted' : 'text-fg-subtle')}>{count}</span>}
      </a>
    )
  }
  return (
    <section aria-labelledby={id}>
      <H id={id} className="inscription mb-1.5 px-2.5 text-fg-subtle">
        {facet.label}
      </H>
      <ul ref={listRef} className="flex flex-col gap-px">
        <li>{row(null)}</li>
        {facet.options.map((o) => (
          <li key={o.id}>{row(o)}</li>
        ))}
      </ul>
    </section>
  )
}

function MultipleFacet<T>({ facet, browse, heading: H }: { facet: BrowseFacet<T>; browse: BrowseState<T>; heading: Heading }) {
  const id = useId()
  const [all, setAll] = useState(false)
  const chosen = browse.selection[facet.param] ?? []
  const counts = browse.counts[facet.param]
  // Options that would leave nothing are not offered; chosen ones always stay.
  const offered = facet.options.filter((o) => chosen.includes(o.id) || (counts?.by.get(o.id) ?? 0) > 0)
  const limit = facet.limit ?? Infinity
  const visible = all ? offered : offered.filter((o, i) => i < limit || chosen.includes(o.id))
  if (offered.length === 0) return null
  return (
    <section aria-labelledby={id}>
      <H id={id} className="inscription mb-2 px-2.5 text-fg-subtle xl:px-1">
        {facet.label}
      </H>
      <div className="flex flex-wrap gap-1.5 px-1 xl:px-0">
        {visible.map((o) => {
          const on = chosen.includes(o.id)
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              onClick={() => browse.toggle(facet.param, o.id)}
              className={cn(
                'inline-flex h-7 max-w-full items-center gap-1.5 rounded-full border px-2.5 text-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-ring',
                on ? 'border-primary/50 bg-primary/12 text-primary-emphasis' : 'border-border text-fg-muted hover:border-border-strong hover:text-fg',
              )}
            >
              <span className="truncate">{o.name}</span>
              <span className={cn('font-mono text-2xs tabular-nums', on ? 'text-primary-emphasis/80' : 'text-fg-subtle')}>{counts?.by.get(o.id) ?? 0}</span>
            </button>
          )
        })}
        {offered.length > limit && (all || offered.length > visible.length) && (
          <button
            type="button"
            aria-expanded={all}
            onClick={() => setAll((v) => !v)}
            className="inline-flex h-7 items-center rounded-full px-2 text-xs text-fg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
          >
            {all ? 'Mostrar menos' : `Mostrar todas (${offered.length})`}
          </button>
        )}
      </div>
    </section>
  )
}

/** The main facet as a row of chips, below xl. Every facet is also in the sheet. */
function PrimaryChips<T>({ facet, browse, hrefFor, loading }: { facet: BrowseFacet<T>; browse: BrowseState<T>; hrefFor: HrefFor; loading?: boolean }) {
  const navRef = useRef<HTMLElement>(null)
  const selected = browse.selection[facet.param]?.[0]
  const counts = browse.counts[facet.param]
  useKeepCurrentInView(navRef, selected)
  useDragScroll(navRef)
  if (facet.select !== 'single') return null
  const chip = (option: BrowseOption | null) => {
    const current = option ? selected === option.id : !selected
    const count = option ? (counts?.by.get(option.id) ?? 0) : (counts?.all ?? 0)
    return (
      <a
        href={hrefFor(browse.facetPatch(facet.param, option?.id))}
        onClick={onPlainClick(() => browse.select(facet.param, option?.id))}
        aria-current={current ? 'true' : undefined}
        className={cn(
          'flex h-8 shrink-0 items-center gap-2 rounded-md px-2.5 text-sm whitespace-nowrap outline-offset-[-2px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-ring',
          current ? 'bg-muted text-fg' : 'text-fg-muted hover:bg-muted/60 hover:text-fg',
          !current && !loading && count === 0 && 'opacity-50',
        )}
      >
        {option?.icon && <HugeiconsIcon icon={option.icon} aria-hidden className={cn('size-3.5', current ? 'text-fg' : 'text-fg-subtle')} />}
        {option ? option.name : (facet.allLabel ?? 'Todos')}
        {!loading && <span className={cn('font-mono text-2xs tabular-nums', current ? 'text-fg-muted' : 'text-fg-subtle')}>{count}</span>}
      </a>
    )
  }
  return (
    <nav ref={navRef} aria-label={facet.label} className="-mx-4 mb-3 overflow-x-auto scrollbar-none scroll-fade-x sm:-mx-6 lg:-mx-8 xl:hidden">
      {/* The visible edge that still has chips past it fades out; the end padding keeps the last chip clear of the fade. */}
      <ul className="flex w-max gap-1 px-4 pr-10 sm:px-6 sm:pr-12 lg:px-8 lg:pr-14">
        <li>{chip(null)}</li>
        {facet.options.map((o) => (
          <li key={o.id}>{chip(o)}</li>
        ))}
      </ul>
    </nav>
  )
}

/* -------------------------------------------------------------- summary */

function Summary<T>({ browse, text, loading, onCleared }: { browse: BrowseState<T>; text: string; loading?: boolean; onCleared: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  // Removing a chip takes its button away: keep the keyboard in the row.
  const removeAt = (index: number) => {
    browse.active[index]?.remove()
    requestAnimationFrame(() => {
      const chips = ref.current?.querySelectorAll<HTMLElement>('[data-chip]')
      const next = chips?.[Math.min(index, chips.length - 1)]
      if (next) next.focus()
      else onCleared()
    })
  }
  return (
    <div ref={ref} className="mb-4 flex min-h-7 flex-wrap items-center gap-x-2 gap-y-1.5">
      <p className="mr-1 text-sm text-fg-muted tabular-nums" aria-live="polite">
        {text}
      </p>
      {browse.active.map((filter, i) => (
        <button
          key={filter.id}
          type="button"
          data-chip
          onClick={() => removeAt(i)}
          aria-label={`Remover o filtro ${filter.group}: ${filter.label}`}
          className="group/chip inline-flex h-7 max-w-full items-center gap-1 rounded-full border border-border-strong bg-surface pr-1.5 pl-2.5 text-xs text-fg transition-colors duration-150 hover:border-fg-subtle focus-visible:outline-2 focus-visible:outline-ring"
        >
          {filter.id === 'fav' && <HugeiconsIcon icon={StarIcon} aria-hidden className="size-3 fill-accent text-accent" />}
          <span className="truncate">{filter.label}</span>
          <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3 shrink-0 text-fg-subtle group-hover/chip:text-fg" />
        </button>
      ))}
      {browse.filtered && (
        <button
          type="button"
          onClick={() => {
            browse.clearAll()
            onCleared()
          }}
          className="inline-flex h-7 items-center rounded-md px-1.5 text-xs text-fg-subtle underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          Limpar filtros
        </button>
      )}
      {!loading && <UnknownNote unknown={browse.unknown} ignored={browse.ignored} />}
    </div>
  )
}

/** A link that names an option the list does not have: say so, instead of an empty list. */
function UnknownNote({ unknown, ignored }: { unknown: ReadonlyArray<{ id: string; facet: string }>; ignored: readonly string[] }) {
  if (unknown.length === 0 && ignored.length === 0) return null
  const byFacet = new Map<string, string[]>()
  for (const u of unknown) byFacet.set(u.facet, [...(byFacet.get(u.facet) ?? []), `“${u.id}”`])
  return (
    <p className="w-full text-xs text-fg-subtle">
      {[...byFacet].map(([facet, ids]) => {
        const many = ids.length > 1
        const names = many ? `${ids.slice(0, -1).join(', ')} e ${ids[ids.length - 1]}` : ids[0]
        return `${names} não ${many ? 'existem' : 'existe'} em ${facet}: ${many ? 'esses filtros foram ignorados' : 'esse filtro foi ignorado'}. `
      })}
      {ignored.map((m) => `${m} `)}
    </p>
  )
}

/* -------------------------------------------------------------- results */

const GRID = 'grid grid-cols-1 gap-4 @lg:grid-cols-2 @3xl:grid-cols-3'
// Rows are divided only between visible ones: kept, hidden rows sit after them.
const LIST = 'flex flex-col overflow-hidden rounded-xl border border-border bg-surface [&>:not([hidden])~:not([hidden])]:border-t [&>:not([hidden])~:not([hidden])]:border-border'

/**
 * The results, plus every result shown before and filtered out since, kept
 * mounted with the `hidden` attribute (display: none, out of the
 * accessibility tree). A filter that brings it back only shows it again: no
 * live preview is rebuilt or measured. (Not <Activity>: around server-rendered
 * items it makes each one a separate hydration boundary, and updates during
 * hydration loop.)
 */
function ResultList<T>({
  browse,
  layout,
  renderItem,
}: {
  browse: BrowseState<T>
  layout: 'grid' | 'list'
  renderItem: (item: T, index: number, hidden: boolean) => ReactNode
}) {
  const { items, key } = browse.config
  const { results } = browse
  const visible = useMemo(() => new Set(results.map(key)), [results, key])
  const [seen, setSeen] = useState<ReadonlySet<string>>(visible)
  let known = seen
  if (results.some((item) => !seen.has(key(item)))) {
    known = new Set([...seen, ...visible])
    setSeen(known)
  }
  // One array: React matches children by key within it, so a result that is
  // filtered out and back keeps its instance instead of being rebuilt.
  const kept = [...results, ...items.filter((item) => known.has(key(item)) && !visible.has(key(item)))]
  const List = layout === 'list' ? 'ul' : 'div'
  return (
    // Hidden, not removed, when nothing matches: the kept results stay mounted behind the empty state.
    <List className={cn(layout === 'list' ? LIST : GRID, results.length === 0 && 'hidden')} aria-busy={browse.pending || undefined}>
      {kept.map((item, i) => (
        <Fragment key={key(item)}>{renderItem(item, i < results.length ? i : -1, i >= results.length)}</Fragment>
      ))}
    </List>
  )
}

function NoResults<T>({ browse, scope, searchTip, onCleared }: { browse: BrowseState<T>; scope?: BrowseOption; searchTip?: string; onCleared: () => void }) {
  const { setPaletteOpen } = useShell()
  const { one, many, a, it, all, the, none } = words(browse.config.noun)
  const q = browse.query.trim()
  const facetsOn = browse.active.some((a) => a.id !== 'fav')
  const icon = <HugeiconsIcon icon={browse.favOnly ? StarIcon : Search01Icon} aria-hidden />

  if (browse.favOnly && !q && !facetsOn) {
    if (!browse.favoritesReady) return null
    return (
      <EmptyState
        variant="dashed"
        icon={icon}
        title={`Você ainda não marcou ${many} com estrela`}
        description={`Toque na estrela de ${a} ${one} para guardá-${it} aqui. Os favoritos ficam salvos neste navegador.`}
        actions={
          <Button variant="secondary" onClick={() => browse.setFavOnly(false)}>
            Ver {all} {the} {many}
          </Button>
        }
      />
    )
  }

  if (q && facetsOn && browse.matchesWithoutFacets > 0) {
    return (
      <EmptyState
        variant="dashed"
        icon={icon}
        title={`Nada encontrado para “${q}”${scope ? ` em ${scope.name}` : ' com esses filtros'}`}
        description={`A busca encontra ${pluralize(browse.matchesWithoutFacets, one, many)} sem os filtros.`}
        actions={
          <Button variant="secondary" onClick={browse.clearFacets}>
            Ver {browse.matchesWithoutFacets === 1 ? 'o resultado' : `os ${browse.matchesWithoutFacets} resultados`}
          </Button>
        }
      />
    )
  }

  if (q) {
    return (
      <EmptyState
        variant="dashed"
        icon={icon}
        title={`Nada encontrado para “${q}”`}
        description={searchTip ?? 'Tente outra palavra ou confira a grafia.'}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                browse.clearAll()
                onCleared()
              }}
            >
              Limpar a busca
            </Button>
            <Button variant="ghost" onClick={() => setPaletteOpen(true)}>
              Buscar em todo o THOTH
            </Button>
          </>
        }
      />
    )
  }

  return (
    <EmptyState
      variant="dashed"
      icon={icon}
      title={`${none} ${one} com esses filtros`}
      description="Tire um dos filtros para ver mais resultados."
      actions={
        <Button
          variant="secondary"
          onClick={() => {
            browse.clearAll()
            onCleared()
          }}
        >
          Limpar filtros
        </Button>
      }
    />
  )
}

/* ---------------------------------------------------------------- hooks */

/** True while the sticky toolbar is pinned under the header (it gets a hairline then). */
/** Botão fixo para voltar ao topo de listas longas (no celular, as galerias passam de 40 telas). */
function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 1200)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  if (!show) return null
  return (
    <button
      type="button"
      aria-label="Voltar ao topo"
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
      className="fixed right-4 bottom-4 z-30 grid size-11 place-items-center rounded-full border border-border-strong bg-surface-elevated text-fg shadow-lg hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
    >
      <HugeiconsIcon icon={ArrowUp01Icon} className="size-5" aria-hidden />
    </button>
  )
}

function useStuck(ref: RefObject<HTMLElement | null>) {
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--layout-header')) || 52
    const io = new IntersectionObserver(
      ([entry]) => setStuck(entry.intersectionRatio < 1 && entry.boundingClientRect.top <= header + 1),
      { threshold: [1], rootMargin: `-${header + 1}px 0px 0px 0px` },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return stuck
}

/**
 * Scrolls a list that scrolls on its own (the column on desktop, the row of
 * chips on phones) so the current option is visible, e.g. after a deep link.
 * Only the list moves, never the page.
 */
function useKeepCurrentInView(ref: RefObject<HTMLElement | null>, current: string | undefined) {
  useEffect(() => {
    const root = ref.current
    const active = root?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!root || !active) return
    for (let box: HTMLElement | null = active.parentElement; box && box !== document.body; box = box.parentElement) {
      const scrollsX = box.scrollWidth > box.clientWidth + 1 && getComputedStyle(box).overflowX !== 'visible'
      const scrollsY = box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY)
      if (!scrollsX && !scrollsY) continue
      const b = box.getBoundingClientRect()
      const r = active.getBoundingClientRect()
      if (scrollsY && (r.top < b.top || r.bottom > b.bottom)) box.scrollTop += r.top - b.top - (b.height - r.height) / 2
      if (scrollsX && (r.left < b.left || r.right > b.right)) box.scrollLeft += r.left - b.left - (b.width - r.width) / 2
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current])
}

/**
 * Lets a mouse drag a sideways row, the way a finger already does. A press that
 * moves past a few pixels scrolls and swallows the click that follows, so a drag
 * never opens the chip it started on; a press that stays put is a plain click.
 */
function useDragScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const row = ref.current
    if (!row) return
    let startX = 0
    let startLeft = 0
    let pressed = false
    let dragged = false

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || row.scrollWidth <= row.clientWidth) return
      pressed = true
      dragged = false
      startX = e.clientX
      startLeft = row.scrollLeft
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
    }
    const onMove = (e: PointerEvent) => {
      if (!pressed) return
      const dx = e.clientX - startX
      if (!dragged && Math.abs(dx) < 5) return
      if (!dragged) {
        dragged = true
        row.style.cursor = 'grabbing'
        row.style.userSelect = 'none'
      }
      row.scrollLeft = startLeft - dx
    }
    const onUp = () => {
      pressed = false
      // The click (if any) lands before this runs; a drag released outside the row must not eat the next one.
      if (dragged) setTimeout(() => (dragged = false))
      row.style.cursor = ''
      row.style.userSelect = ''
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    const onClick = (e: globalThis.MouseEvent) => {
      if (!dragged) return
      dragged = false
      e.preventDefault()
      e.stopPropagation()
    }
    // Links are draggable by default: the browser's own drag would steal the gesture.
    const onDragStart = (e: DragEvent) => e.preventDefault()

    row.addEventListener('pointerdown', onDown)
    row.addEventListener('click', onClick, true)
    row.addEventListener('dragstart', onDragStart)
    return () => {
      onUp()
      row.removeEventListener('pointerdown', onDown)
      row.removeEventListener('click', onClick, true)
      row.removeEventListener('dragstart', onDragStart)
    }
  }, [ref])
}
