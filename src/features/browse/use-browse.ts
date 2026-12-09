import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import type { IconSvgElement } from '@hugeicons/react'
import { useFavorites } from '~/data/stores/favorites'
import type { ItemKind } from '~/data/types'
import { scoreMatch, type SearchField } from '~/lib/search'

/*
 * One way to filter every list of THOTH (Componentes, Orthos UI, Animações,
 * Inspirações): search, facets, favourites and an optional order, all kept in
 * the URL, so a filtered list can be shared, reloaded and reached again with
 * Voltar. Each page only describes its items; the behaviour is the same.
 */

export interface BrowseOption {
  id: string
  name: string
  icon?: IconSvgElement
  /** One sentence shown above the results while the option is selected. */
  description?: string
}

export interface BrowseFacet<T> {
  /** Search param that holds the selection: `category`, `group`, `engine`, `tag`. */
  param: string
  /** Heading of the group in the filter panel. */
  label: string
  options: readonly BrowseOption[]
  /** The option id(s) an item belongs to. */
  of: (item: T) => string | readonly string[]
  /**
   * `single`: one option or none, listed as links (categories).
   * `multiple`: several at once, each one narrows the list, shown as chips (tags).
   */
  select: 'single' | 'multiple'
  /** The "no filter" row of a single facet: "Todos", "Todas". */
  allLabel?: string
  /** Chips shown before "Mostrar todas" in a multiple facet. */
  limit?: number
  /**
   * Params cleared when this facet changes to `id`: filters that only exist for some of its options
   * (Componentes: the categories belong to React, the groups to HTML).
   */
  resets?: (id: string | undefined) => readonly string[]
}

export interface BrowseNoun {
  /** "componente", "animação". */
  one: string
  /** "componentes", "animações". */
  many: string
  /** Feminine nouns take "uma", "todas", "nenhuma". */
  feminine?: boolean
}

export interface BrowseSort<T> {
  id: string
  label: string
  compare: (a: T, b: T) => number
}

export interface BrowseConfig<T> {
  items: readonly T[]
  key: (item: T) => string
  /** The first facet is the main one: the list beside the results, and the row of chips on phones. */
  facets: readonly BrowseFacet<T>[]
  /** Fields the search reads, with weights (see `scoreMatch`). */
  fields: (item: T) => SearchField[]
  /** What the list holds, for the texts around it. */
  noun: BrowseNoun
  /**
   * Favourites of this kind can be shown alone. Um mapa (tipo → prefixo) serve às listas que misturam
   * tipos: o `key` do item leva o prefixo, para ids iguais de tipos diferentes não se confundirem.
   */
  favorites?: ItemKind | Partial<Record<ItemKind, string>>
  /** Orders offered for the list; the first is the default. While searching, the best matches come first. */
  sorts?: readonly BrowseSort<T>[]
  /**
   * Params the page knows but does not apply right now (a filter of another technology). When the URL
   * has one, `message` says why it was ignored, like an unknown option.
   */
  ignored?: ReadonlyArray<{ param: string; message: string }>
}

/** URL state of a list: `q`, `fav`, `sort` and one param per facet. */
export type BrowseParams = Record<string, string | number | undefined>

export type BrowseSearch<K extends string> = { q?: string; fav?: 1; sort?: string } & { [P in K]?: string }

/** `validateSearch` of a list page: the params it knows, as plain strings (`fav` as 1). */
export function parseBrowseParams<const K extends string>(raw: Record<string, unknown>, facetParams: readonly K[]): BrowseSearch<K> {
  // Never trimmed: the search box writes what is typed, trailing space included.
  const text = (v: unknown) => (typeof v === 'string' && v ? v : typeof v === 'number' ? String(v) : undefined)
  const out: Record<string, unknown> = {
    q: text(raw.q),
    fav: raw.fav === 1 || raw.fav === '1' || raw.fav === true ? 1 : undefined,
    sort: text(raw.sort),
  }
  for (const p of facetParams) out[p] = text(raw[p])
  return out as BrowseSearch<K>
}

export interface ActiveFilter {
  id: string
  /** What the chip reads: "Campos", "tema escuro", "Favoritos". */
  label: string
  /** The group it belongs to, for screen readers: "Categoria". */
  group: string
  remove: () => void
}

interface FilterState {
  q: string
  selection: Record<string, string[]>
  favOnly: boolean
  favIds: ReadonlySet<string> | null
  sortId: string | undefined
}

export interface FacetCounts {
  /** Items the facet would show with no option chosen (single) or as it is (multiple). */
  all: number
  by: ReadonlyMap<string, number>
}

/** How long typing waits before the URL follows. Results follow at once. */
const QUERY_DELAY = 250

const has = (value: string | readonly string[], id: string) => (typeof value === 'string' ? value === id : value.includes(id))

function compute<T>(config: BrowseConfig<T>, s: FilterState) {
  const { items, key, facets, fields, sorts } = config
  const q = s.q.trim()
  let score: Map<string, number> | null = null
  if (q) {
    score = new Map()
    for (const item of items) {
      const v = scoreMatch(q, fields(item))
      if (v > 0) score.set(key(item), v)
    }
  }
  // The deferred state may still carry the previous facets (picking a library adds its categories): a facet
  // it has not seen yet selects nothing.
  const passes = (f: BrowseFacet<T>, item: T) => (s.selection[f.param] ?? []).every((id) => has(f.of(item), id))
  const matchesQuery = (item: T) => !score || score.has(key(item))

  // What the search and the favourites leave; the facets narrow it down.
  const base = items.filter((item) => matchesQuery(item) && (!s.favOnly || !!s.favIds?.has(key(item))))
  const results = base.filter((item) => facets.every((f) => passes(f, item)))
  if (score) {
    const sc = score
    results.sort((a, b) => sc.get(key(b))! - sc.get(key(a))!)
  } else if (sorts?.length) {
    results.sort((sorts.find((x) => x.id === s.sortId) ?? sorts[0]).compare)
  }

  // Each count says what clicking the option would show:
  // single, the other facets still apply; multiple, on top of what is chosen.
  const counts: Record<string, FacetCounts> = {}
  for (const f of facets) {
    // A facet that resets others (a library and its categories) counts without them: picking it drops them anyway.
    const dropped = new Set(f.resets?.(undefined) ?? [])
    const pool = f.select === 'single' ? base.filter((item) => facets.every((g) => g === f || dropped.has(g.param) || passes(g, item))) : results
    const by = new Map<string, number>()
    for (const item of pool) {
      const v = f.of(item)
      for (const id of typeof v === 'string' ? [v] : v) by.set(id, (by.get(id) ?? 0) + 1)
    }
    counts[f.param] = { all: pool.length, by }
  }

  const favCount = s.favIds
    ? items.filter((item) => s.favIds!.has(key(item)) && matchesQuery(item) && facets.every((f) => passes(f, item))).length
    : 0

  return { results, counts, favCount, matchesWithoutFacets: base.length }
}

/**
 * Writes a change to the URL. `replace` is true only for the search text while
 * typing: every filter, chip and order change is a step of its own, so the
 * browser's Voltar undoes it instead of leaving the list.
 */
export type SetBrowseParams = (patch: BrowseParams, options: { replace: boolean }) => void

export function useBrowse<T>(config: BrowseConfig<T>, params: BrowseParams, setParams: SetBrowseParams) {
  const { facets, favorites, sorts } = config
  const write = useRef(setParams)
  write.current = setParams
  /** Set by every user action, read once by the results to bring their start back into view. */
  const userChange = useRef(false)
  const patch = useCallback((p: BrowseParams) => {
    userChange.current = true
    write.current(p, { replace: false })
  }, [])

  /* ------------------------------------------------------------ search */

  const urlQ = typeof params.q === 'string' ? params.q : ''
  const [draft, setDraft] = useState(urlQ)
  /** Last query written to the URL (or read from it): tells our own writes from Voltar/Avançar. */
  const written = useRef(urlQ)
  useEffect(() => {
    if (urlQ === written.current) return
    written.current = urlQ
    setDraft(urlQ)
  }, [urlQ])
  // Not a user change of its own (the results already followed the typing), and
  // not a history step: Voltar should not replay a search letter by letter.
  const commitQuery = useCallback((q: string) => {
    written.current = q
    write.current({ q: q || undefined }, { replace: true })
  }, [])
  useEffect(() => {
    if (draft === written.current) return
    const timer = setTimeout(() => commitQuery(draft), QUERY_DELAY)
    return () => clearTimeout(timer)
  }, [draft, commitQuery])

  const setQuery = useCallback((q: string) => {
    userChange.current = true
    setDraft(q)
  }, [])

  /* ------------------------------------------------------------ facets */

  const selectionKey = facets.map((f) => `${f.param}=${params[f.param] ?? ''}`).join('&')
  const { selection, unknown } = useMemo(() => {
    const out: Record<string, string[]> = {}
    const missing: Array<{ id: string; facet: string }> = []
    for (const f of facets) {
      const raw = params[f.param]
      const ids = typeof raw === 'string' && raw ? (f.select === 'multiple' ? raw.split(',') : [raw]) : []
      // Only what the facet knows. An old link may name a category that is gone:
      // it is left out (the list shows everything) and reported, not shown empty.
      out[f.param] = []
      for (const id of new Set(ids)) {
        if (f.options.some((o) => o.id === id)) out[f.param].push(id)
        else missing.push({ id, facet: f.label })
      }
    }
    return { selection: out, unknown: missing }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facets, selectionKey])

  const ignored = (config.ignored ?? []).filter((p) => typeof params[p.param] === 'string' && params[p.param] !== '').map((p) => p.message)

  /* ------------------------------------------------- favourites, order */

  const favs = useFavorites()
  const favIds = useMemo(
    () => {
      if (!favorites) return null
      if (typeof favorites === 'string') return new Set(favs.data.items.filter((f) => f.kind === favorites).map((f) => f.id))
      return new Set(favs.data.items.flatMap((f) => (favorites[f.kind] !== undefined ? [`${favorites[f.kind]}${f.id}`] : [])))
    },
    [favs.data, favorites],
  )
  const favOnly = !!favorites && params.fav === 1
  const sortId = typeof params.sort === 'string' && sorts?.some((x) => x.id === params.sort) ? params.sort : undefined

  /* ------------------------------------------------------------ results */

  const state = useMemo<FilterState>(() => ({ q: draft, selection, favOnly, favIds, sortId }), [draft, selection, favOnly, favIds, sortId])
  // Typing and clicking answer at once; the list follows in a render that never blocks them.
  const deferred = useDeferredValue(state)
  const view = useMemo(() => compute(config, deferred), [config, deferred])

  /* ------------------------------------------------------------ actions */

  /** The URL change of choosing `id` in a single facet, with the params it clears (also the href of its links). */
  const facetPatch = useCallback(
    (param: string, id: string | undefined): BrowseParams => {
      const resets = facets.find((f) => f.param === param)?.resets?.(id) ?? []
      return { ...Object.fromEntries(resets.map((r) => [r, undefined])), [param]: id }
    },
    [facets],
  )
  const select = useCallback((param: string, id: string | undefined) => patch(facetPatch(param, id)), [patch, facetPatch])
  const toggle = useCallback(
    (param: string, id: string) => {
      const current = selection[param] ?? []
      const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
      patch({ [param]: next.join(',') || undefined })
    },
    [patch, selection],
  )
  const setFavOnly = useCallback((on: boolean) => patch({ fav: on ? 1 : undefined }), [patch])
  const setSort = useCallback((id: string) => patch({ sort: id === sorts?.[0]?.id ? undefined : id }), [patch, sorts])
  const facetReset = useMemo(() => Object.fromEntries(facets.map((f) => [f.param, undefined])) as BrowseParams, [facets])
  const clearFacets = useCallback(() => patch(facetReset), [patch, facetReset])
  const clearAll = useCallback(() => {
    setDraft('')
    written.current = ''
    patch({ ...facetReset, q: undefined, fav: undefined })
  }, [patch, facetReset])
  const clearQuery = useCallback(() => {
    userChange.current = true
    setDraft('')
    commitQuery('')
  }, [commitQuery])
  const flushQuery = useCallback(() => {
    if (draft !== written.current) commitQuery(draft)
  }, [draft, commitQuery])

  const active = useMemo(() => {
    const list: ActiveFilter[] = []
    for (const f of facets) {
      for (const id of selection[f.param]) {
        const option = f.options.find((o) => o.id === id)
        if (!option) continue
        list.push({
          id: `${f.param}:${id}`,
          label: option.name,
          group: f.label,
          remove: () => (f.select === 'single' ? select(f.param, undefined) : toggle(f.param, id)),
        })
      }
    }
    if (favOnly) list.push({ id: 'fav', label: 'Favoritos', group: 'Mostrar', remove: () => setFavOnly(false) })
    return list
  }, [facets, selection, favOnly, select, toggle, setFavOnly])

  const takeUserChange = useCallback(() => {
    const changed = userChange.current
    userChange.current = false
    return changed
  }, [])

  return {
    config,
    params,
    query: draft,
    setQuery,
    flushQuery,
    clearQuery,
    selection,
    /** Options named in the URL that the list does not have (a stale link). */
    unknown,
    /** Why each param of `config.ignored` present in the URL was left out. */
    ignored,
    facetPatch,
    select,
    toggle,
    favOnly,
    setFavOnly,
    favoritesReady: favs.status !== 'loading',
    sortId: sortId ?? sorts?.[0]?.id,
    setSort,
    /** Searching ranks by relevance, whatever the order chosen. */
    searching: draft.trim().length > 0,
    active,
    filtered: active.length > 0 || draft.trim().length > 0,
    clearFacets,
    clearAll,
    /** The list is catching up with the last change. */
    pending: state !== deferred,
    takeUserChange,
    ...view,
  }
}

export type BrowseState<T> = ReturnType<typeof useBrowse<T>>
