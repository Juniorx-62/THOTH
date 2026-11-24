/** Title of the tab on a page that does not exist (the status stays 404; only the tab text changes). */
export const NOT_FOUND_TITLE = 'Página não encontrada · THOTH'  // same as SITE_NAME (site.ts reads import.meta.env, which node:test cannot load)

/** True when the router is showing "not found" for this page, whichever route holds the boundary (an unknown URL marks the root match with `_notFound` while its status stays 'success'). */
type RouteMatchState = { status?: string; _notFound?: boolean }
const isNotFoundMatch = (m: RouteMatchState | undefined) => !!m && (m.status === 'notFound' || m._notFound === true)

export function isNotFoundPage(ctx: { match?: RouteMatchState; matches?: RouteMatchState[] }) {
  return isNotFoundMatch(ctx.match) || !!ctx.matches?.some(isNotFoundMatch)
}

/** Title for the root `head()`: the not-found title on missing pages, the site-wide one elsewhere. */
export const rootTitle = (ctx: Parameters<typeof isNotFoundPage>[0], fallback: string) => (isNotFoundPage(ctx) ? NOT_FOUND_TITLE : fallback)
