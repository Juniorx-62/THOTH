import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { siteSegments, siteTemplates } from '~/catalog/sites'
import { getLayout } from '~/catalog'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { LazyMount } from '~/components/preview/LazyMount'
import { Badge } from '~/components/ui'
import { LayoutFrame } from '~/features/layouts/LayoutFrame'
import { SiteComposition } from '~/features/layouts/SiteComposition'
import { sitesHead } from '~/features/seo/page-heads'
import { cn } from '~/lib/utils'

export const Route = createFileRoute('/sites/')({
  head: () => sitesHead(),
  staticData: { crumb: 'Modelos de site', trail: [{ label: 'Biblioteca' }] },
  component: SiteGallery,
})

const EAGER_CARDS = 0 // as miniaturas trazem o <h1> de cada site: montam após a hidratação, para o HTML do servidor ter só o título da página

function SiteGallery() {
  const [segment, setSegment] = useState<string | null>(null)
  const shown = useMemo(() => siteTemplates.filter((s) => !segment || s.segment === segment), [segment])
  return (
    <Page>
      <PageHeader
        eyebrow="Biblioteca"
        title="Modelos de site"
        description="Sites inteiros, do menu ao rodapé, montados com as seções do THOTH. Cada modelo vem com o mapa de páginas, a direção visual e um checklist do que conferir antes de publicar, para você ter uma referência completa do que está construindo."
      />
      <div role="group" aria-label="Filtrar por segmento" className="mb-6 flex flex-wrap gap-2">
        {[null, ...siteSegments].map((s) => (
          <button
            key={s ?? 'todos'}
            type="button"
            aria-pressed={segment === s}
            onClick={() => setSegment(s)}
            className={cn(
              'rounded-full border px-3 py-1 text-sm transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring',
              segment === s ? 'border-fg bg-fg text-background' : 'border-border text-fg-muted hover:border-border-strong hover:text-fg',
            )}
          >
            {s ?? 'Todos'}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {shown.map((site, i) => (
          <article
            key={site.id}
            className="group cv-auto relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring"
          >
            <div className="border-b border-border bg-construction p-4">
              <LazyMount eager={i < EAGER_CARDS} className="aspect-[1280/720] max-h-[360px] w-full">
                <LayoutFrame Component={() => <SiteComposition site={site} />} viewport="full" height={720} interactive={false} className="pointer-events-none" />
              </LazyMount>
            </div>
            <div className="flex flex-col gap-2 p-4">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-medium text-fg">
                  <Link to="/sites/$siteId" params={{ siteId: site.id }} className="outline-none after:absolute after:inset-0">
                    {site.name}
                  </Link>
                </h2>
                <Badge tone="outline">{site.segment}</Badge>
              </div>
              <p className="line-clamp-2 text-sm text-fg-muted">{site.description}</p>
              <p className="font-mono text-xs text-fg-subtle">
                {site.reference ? `Réplica de ${site.reference.name} · ${site.outline?.length ?? 0} seções` : `${site.sections.filter((id) => getLayout(id)).length} seções · ${site.pages.length} páginas`}
              </p>
            </div>
          </article>
        ))}
      </div>
    </Page>
  )
}
