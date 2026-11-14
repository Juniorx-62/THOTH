import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useMemo } from 'react'
import { catalog } from '~/catalog'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { useResolvedTheme } from '~/components/app/preferences'
import { Badge } from '~/components/ui'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { LayoutFrame } from '~/features/layouts/LayoutFrame'
import { SourceFilter } from '~/features/sources/SourceParts'
import { countBySource, isSourceId, sourcesFor, type SourceId } from '~/catalog/sources'

export const Route = createFileRoute('/layouts/')({
  validateSearch: (s: Record<string, unknown>): { source?: SourceId } => ({ source: isSourceId(s.source) ? s.source : undefined }),
  head: () => ({ meta: [{ title: 'Layout Gallery · THOTH' }] }),
  staticData: { crumb: 'Layouts', trail: [{ label: 'Library' }] },
  component: LayoutGallery,
})

function LayoutGallery() {
  const theme = useResolvedTheme()
  const { source } = Route.useSearch()
  const navigate = useNavigate({ from: '/layouts/' })
  const list = useMemo(() => catalog.layouts.filter((l) => !source || sourcesFor('layout', l.id).has(source)), [source])
  const sourceCounts = useMemo(() => countBySource(catalog.layouts.map((l) => sourcesFor('layout', l.id))), [])
  return (
    <Page>
      <PageHeader
        eyebrow="Library"
        title="Layout Gallery"
        description="Page structures for SaaS and admin products. Each one is a working React screen that adapts to desktop, tablet and mobile widths."
      />
      <SourceFilter className="mb-6" value={source} onChange={(v) => navigate({ search: { source: v }, replace: true })} counts={sourceCounts} />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {list.map((l) => (
          <article
            key={l.id}
            className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring"
          >
            <div className="border-b border-border bg-construction p-4">
              <LayoutFrame Component={l.Component} theme={theme} height={640} interactive={false} className="pointer-events-none" />
            </div>
            <div className="flex items-start gap-2 p-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-medium text-fg">
                    <Link to="/layouts/$layoutId" params={{ layoutId: l.id }} className="outline-none after:absolute after:inset-0">
                      {l.name}
                    </Link>
                  </h2>
                  <Badge tone="outline">{l.category}</Badge>
                </div>
                <p className="line-clamp-2 text-sm text-fg-muted">{l.description}</p>
                <p className="mt-1 font-mono text-2xs text-fg-subtle">{l.grid}</p>
              </div>
              <div className="relative z-10">
                <FavoriteButton kind="layout" id={l.id} name={l.name} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </Page>
  )
}
