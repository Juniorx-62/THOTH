import type { ReactNode } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { News01Icon, RssIcon } from '@hugeicons/core-free-icons'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Badge, EmptyState, buttonClasses } from '~/components/ui'
import { NEWS_KIND_LABEL, newsItems, undatedNewsItems, type NewsItem } from '~/features/seo/news'
import { newsHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/novidades')({
  head: () => newsHead(),
  staticData: { crumb: 'Novidades', trail: [{ label: 'Referência' }] },
  component: NewsPage,
})

const dayLabel = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

function NewsPage() {
  // Grouped by day: the catalogue grows in batches, and a batch reads better together.
  const days = new Map<string, NewsItem[]>()
  for (const item of newsItems()) {
    const day = item.addedAt.slice(0, 10)
    days.set(day, [...(days.get(day) ?? []), item])
  }
  // Pieces with no arrival date close the page, instead of disappearing from it.
  const undated = undatedNewsItems()
  const sections: Array<{ id: string; title: ReactNode; items: NewsItem[] }> = [
    ...[...days].map(([day, items]) => ({ id: `dia-${day}`, title: <time dateTime={day}>{dayLabel(day)}</time>, items })),
    ...(undated.length ? [{ id: 'desde-o-inicio', title: 'Desde o início, sem data registrada', items: undated }] : []),
  ]
  return (
    <Page>
      <PageHeader
        title="Novidades"
        description="As peças na ordem em que chegaram ao THOTH: componentes React, peças em HTML puro do Orthos UI, animações e modelos de tela."
        actions={
          <a href="/novidades.xml" className="inline-flex h-9 items-center gap-2 rounded-md border border-border-strong px-3 text-sm text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:h-11">
            <HugeiconsIcon icon={RssIcon} className="size-4" aria-hidden />
            Assinar (RSS)
          </a>
        }
      />
      {sections.length === 0 ? (
        <EmptyState
          variant="dashed"
          icon={<HugeiconsIcon icon={News01Icon} aria-hidden />}
          title="Ainda não há novidades"
          description="Cada peça que chega ao catálogo aparece aqui, da mais nova para a mais antiga. Enquanto isso, veja os componentes que já existem."
          actions={
            <Link to="/components" className={buttonClasses('secondary', 'md')}>
              Ver os componentes
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-10">
          {sections.map(({ id, title, items }) => (
            <section key={id} aria-labelledby={id} className="flex flex-col gap-3">
              <div className="flex items-baseline gap-3">
                <h2 id={id} className="text-lg font-semibold text-fg">
                  {title}
                </h2>
                <span className="text-sm text-fg-subtle">
                  {items.length} {items.length === 1 ? 'peça' : 'peças'}
                </span>
              </div>
              <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((i) => (
                  <li key={`${i.kind}:${i.id}`}>
                    <Link
                      to={i.path as never}
                      className="flex h-full flex-col gap-1.5 rounded-lg border border-border bg-surface p-3 transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-fg">{i.name}</span>
                        <Badge tone="outline">{NEWS_KIND_LABEL[i.kind]}</Badge>
                      </span>
                      <span className="line-clamp-2 text-xs text-fg-muted">{i.description}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Page>
  )
}
