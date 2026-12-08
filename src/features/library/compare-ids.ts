/**
 * The `ids` of /compare (component ids separated by commas): which ones go side by side, which ones the
 * catalogue does not have, and which ones are past the limit. Both of the latter are left out and named,
 * so an old or mistyped link explains itself instead of silently showing less.
 */
export interface CompareIds {
  /** Valid, without repeats, at most `max`. */
  list: string[]
  /** Not a component of the catalogue. */
  unknown: string[]
  /** Valid, but past the limit. */
  extra: string[]
}

export function parseCompareIds(raw: string | undefined, exists: (id: string) => boolean, max: number): CompareIds {
  const ids = [...new Set((raw ?? '').split(',').map((id) => id.trim()).filter(Boolean))]
  const valid = ids.filter(exists)
  return { list: valid.slice(0, max), unknown: ids.filter((id) => !exists(id)), extra: valid.slice(max) }
}

/** "“a”", "“a” e “b”", "“a”, “b” e “c”". */
export const quotedList = (ids: readonly string[]) => {
  const q = ids.map((id) => `“${id}”`)
  return q.length > 1 ? `${q.slice(0, -1).join(', ')} e ${q[q.length - 1]}` : (q[0] ?? '')
}
