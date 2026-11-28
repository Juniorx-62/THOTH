/**
 * The order in which the catalogue is read (ADR 0024): categories in the order of
 * their list, and inside each one the ids of its `order` list. Pure on purpose, so
 * a test can run it without loading the registries.
 */
export interface OrderedCategory {
  id: string
  /** Ids of the pieces in the order they are shown. The ones missing here come after, in registry order. */
  order?: readonly string[]
}

const LAST = Number.MAX_SAFE_INTEGER

/**
 * Sorts `items` by category (the position in `categories`) and, inside a category, by
 * its `order`. Stable: pieces that no list names keep the order of the registry, after
 * the ones that are named; a category that is not in the list goes to the end.
 */
export function sortByCategories<T extends { id: string; category: string }>(items: readonly T[], categories: readonly OrderedCategory[]): T[] {
  const categoryRank = new Map(categories.map((c, i) => [c.id, i]))
  const pieceRank = new Map(categories.flatMap((c) => (c.order ?? []).map((id, i) => [`${c.id}/${id}`, i] as const)))
  const rankOf = (item: T) => [categoryRank.get(item.category) ?? LAST, pieceRank.get(`${item.category}/${item.id}`) ?? LAST] as const
  return [...items].sort((a, b) => {
    const [ca, pa] = rankOf(a)
    const [cb, pb] = rankOf(b)
    return ca === cb ? (pa === pb ? 0 : pa < pb ? -1 : 1) : ca < cb ? -1 : 1
  })
}
