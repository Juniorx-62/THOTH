import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { getLayout } from '~/catalog'
import { getSite, pageSections } from '~/catalog/sites'
import { Page, SectionHeader } from '~/components/app/PageHeader'
import { useResolvedTheme } from '~/components/app/preferences'
import { PreviewToolbar, type PreviewTheme, type PreviewViewport } from '~/components/preview/PreviewCanvas'
import { Badge, buttonClasses } from '~/components/ui'
import { updateSettings, useSetting } from '~/data/stores/settings'
import { CopyPrompt } from '~/features/library/CopyPrompt'
import { LayoutOnPage } from '~/features/layouts/LayoutOnPage'
import { SiteComposition } from '~/features/layouts/SiteComposition'
import { sitePrompt } from '~/features/layouts/site-prompt'
import { siteHead } from '~/features/seo/page-heads'
import { cn } from '~/lib/utils'

export const Route = createFileRoute('/sites/$siteId')({
  loader: ({ params }) => {
    const def = getSite(params.siteId)
    if (!def) throw notFound()
    return { id: def.id, crumb: def.name }
  },
  head: ({ loaderData }) => siteHead(loaderData?.id),
  staticData: { trail: [{ label: 'Modelos de site', to: '/sites' }] },
  component: SiteDetail,
})

const bgClass = { grid: 'bg-construction', plain: 'bg-background', checker: 'bg-checker' }

function SiteDetail() {
  const { id } = Route.useLoaderData()
  const site = getSite(id)!
  const appTheme = useResolvedTheme()
  const previewBackground = useSetting('previewBackground')
  const [theme, setTheme] = useState<PreviewTheme | null>(null)
  const [viewport, setViewport] = useState<PreviewViewport>('full')
  // A prévia é só demonstração e traz o próprio <h1> do site: monta depois da hidratação para o HTML do servidor ter um único <h1> (o título da página).
  const [previewReady, setPreviewReady] = useState(false)
  useEffect(() => setPreviewReady(true), [])
  const [page, setPage] = useState<{ id: string; name: string }>({ id, name: site.pages[0]! })
  const current = page.id === id && site.pages.includes(page.name) ? page.name : site.pages[0]!
  const pageIds = pageSections(site, current)
  const composed = { sections: pageIds, Component: site.Component }
  const sections = pageIds.map((sid) => getLayout(sid)).filter((l) => !!l)

  return (
    <Page wide className="max-w-[1600px]">
      <header className="flex flex-wrap items-start justify-between gap-4 pb-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <span className="inscription text-fg-subtle">{site.segment}</span>
          <h1 className="text-2xl font-semibold tracking-tight text-fg">{site.name}</h1>
          <p className="text-base text-fg-muted">{site.description}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {site.tags.map((t) => (
              <Badge key={t} tone="outline">
                {t}
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href={`/sites/ver/${site.id}?pagina=${encodeURIComponent(current)}`} target="_blank" rel="noopener" className={buttonClasses('outline', 'md')}>
            Abrir em nova guia
          </a>
          <CopyPrompt getText={() => sitePrompt(site, current, pageIds)} target="react" what={site.pages.length > 1 ? `o prompt da página “${current}” deste site (com o mapa do site inteiro)` : 'o prompt do site inteiro (página única), com textos, seções e imagens'} />
        </div>
      </header>

      {site.reference && (
        <aside aria-label="Original replicado" className="mb-4 rounded-xl border border-border bg-surface p-4 text-sm">
          <p className="inscription text-fg-subtle">Original replicado</p>
          <p className="mt-1 text-fg">
            <a href={site.reference.url} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">
              {site.reference.name}<span className="sr-only"> (abre em nova guia)</span>
            </a>
            <span className="text-fg-muted"> · {site.reference.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
          </p>
          <p className="mt-2 text-fg-muted">{site.reference.note}</p>
          <p className="mt-2 text-fg-muted">Replicamos o desenho e o comportamento, não o código, o texto, o logotipo nem as imagens do original.</p>
        </aside>
      )}

      <PreviewToolbar
        className="mb-3"
        theme={theme ?? appTheme}
        onThemeChange={setTheme}
        background={previewBackground}
        onBackgroundChange={(b) => updateSettings({ previewBackground: b })}
        viewport={viewport}
        onViewportChange={setViewport}
      >
        <span className="ml-auto font-mono text-xs text-fg-subtle">{current} · {site.outline?.length ?? sections.length} seções · dados de exemplo</span>
      </PreviewToolbar>
      <div role="tablist" aria-label="Páginas do site" className="mb-3 flex flex-wrap gap-1.5">
        {site.pages.map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={p === current}
            onClick={() => setPage({ id, name: p })}
            className={cn(
              'rounded-md border px-2.5 py-1 text-sm outline-none transition-colors focus-visible:outline-2 focus-visible:outline-ring',
              p === current ? 'border-fg bg-fg text-background' : 'border-border text-fg-muted hover:border-border-strong hover:text-fg',
            )}
          >
            {p}
          </button>
        ))}
      </div>
      <div className={cn('rounded-xl border border-border p-2 sm:p-6', bgClass[previewBackground])}>
        {previewReady ? (
          <LayoutOnPage key={current} Component={() => <SiteComposition site={composed} />} theme={theme ?? appTheme} viewport={viewport} />
        ) : (
          <div className="min-h-[60vh]" aria-hidden="true" />
        )}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <section className="min-w-0">
          <SectionHeader title="Mapa de páginas" />
          <ul className="flex flex-col gap-1.5 text-sm text-fg-muted">
            {site.pages.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <span aria-hidden className="size-1.5 rounded-full bg-border-strong" />
                {p}
              </li>
            ))}
          </ul>
          <h3 className="mt-6 mb-2 text-sm font-medium text-fg">Direção</h3>
          <p className="text-sm text-fg-muted">{site.direction}</p>
        </section>
        <section className="min-w-0">
          <SectionHeader title={`Seções: ${current}`} />
          <ol className="flex flex-col gap-2">
            {site.outline?.map((o, i) => (
              <li key={o} className="flex items-center gap-3 text-sm">
                <span className="grid size-6 shrink-0 place-items-center rounded-md border border-border-strong font-mono text-2xs text-fg-muted">{i + 1}</span>
                <span className="text-fg">{o}</span>
              </li>
            ))}
            {sections.map((l, i) => (
              <li key={l.id} className="flex items-center gap-3 text-sm">
                <span className="grid size-6 shrink-0 place-items-center rounded-md border border-border-strong font-mono text-2xs text-fg-muted">{i + 1}</span>
                <Link to="/layouts/$layoutId" params={{ layoutId: l.id }} className="text-fg underline-offset-4 hover:underline">
                  {l.name}
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <section className="min-w-0">
          <SectionHeader title="Antes de publicar" />
          <ul className="flex flex-col gap-2 text-sm text-fg-muted">
            {site.checklist.map((c) => (
              <li key={c} className="flex gap-2">
                <span aria-hidden className="mt-0.5 grid size-4 shrink-0 place-items-center rounded border border-border-strong" />
                {c}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Page>
  )
}
