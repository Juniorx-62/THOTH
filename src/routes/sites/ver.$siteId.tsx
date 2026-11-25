import { createFileRoute, Link, notFound, useNavigate } from '@tanstack/react-router'
import { useMemo } from 'react'
import { getSite, pageSections } from '~/catalog/sites'
import { WithStudioBackground } from '~/features/studio/apply'
import { SiteComposition } from '~/features/layouts/SiteComposition'
import { pageHead } from '~/lib/seo'
import { SITE_NAME } from '~/lib/site'

/**
 * The site on its own, full window and without the app around it (no sidebar,
 * no header), to open in a new tab and judge it the way a visitor would. Not
 * in the sitemap and marked noindex. `?pagina=` picks the page.
 */
export const Route = createFileRoute('/sites/ver/$siteId')({
  validateSearch: (s: Record<string, unknown>): { pagina?: string; fundo?: string } => ({ pagina: typeof s.pagina === 'string' ? s.pagina : undefined, fundo: s.fundo === 'estudio' ? 'estudio' : undefined }),
  loader: ({ params }) => {
    const def = getSite(params.siteId)
    if (!def) throw notFound()
    return { id: def.id }
  },
  head: ({ params }) =>
    pageHead({ title: `${getSite(params.siteId)?.name ?? 'Modelo de site'}: prévia · ${SITE_NAME}`, description: 'Prévia em tela cheia de um modelo de site.', path: `/sites/ver/${params.siteId}`, noindex: true }),
  component: SitePreview,
})

function SitePreview() {
  const { id } = Route.useLoaderData()
  const { pagina, fundo } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const site = getSite(id)!
  const current = pagina && site.pages.includes(pagina) ? pagina : site.pages[0]!
  const composed = useMemo(() => ({ sections: pageSections(site, current), Component: site.Component }), [site, current])

  return (
    <div className="min-h-dvh bg-background font-sans text-fg">
      <WithStudioBackground enabled={fundo === 'estudio'}>
        <SiteComposition site={composed} />
      </WithStudioBackground>
      {/* The only thing that is not the site: a small control to go back and to change page. */}
      <div className="fixed right-3 bottom-3 z-50 flex items-center gap-2 rounded-full border border-border-strong bg-surface/95 px-2 py-1.5 text-xs shadow-lg backdrop-blur">
        <Link to="/sites/$siteId" params={{ siteId: id }} className="rounded-full px-2 py-1 text-fg-muted outline-none hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
          ← THOTH
        </Link>
        {fundo === 'estudio' && (
          <Link to="/studio" className="rounded-full px-2 py-1 text-fg-muted outline-none hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
            Fundo do estúdio
          </Link>
        )}
        <label className="flex items-center gap-1.5 text-fg-muted">
          <span className="sr-only">Página do site</span>
          <select
            value={current}
            onChange={(e) => void navigate({ search: { pagina: e.target.value }, replace: true })}
            className="rounded-md border border-border bg-background px-1.5 py-1 text-fg outline-none focus-visible:outline-2 focus-visible:outline-ring"
          >
            {site.pages.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}
