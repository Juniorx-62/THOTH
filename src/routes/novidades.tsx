import { useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { News01Icon, RssIcon } from '@hugeicons/core-free-icons'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Badge, EmptyState, buttonClasses } from '~/components/ui'
import { PiecePreview } from '~/features/ideas/PiecePreview'
import { ideaPiece } from '~/features/ideas/pieces'
import { NEWS_KIND_LABEL, newsItems, undatedNewsItems, type NewsItem, type NewsKind } from '~/features/seo/news'
import { newsHead } from '~/features/seo/page-heads'
import { cn } from '~/lib/utils'

const KINDS: NewsKind[] = ['component', 'kit', 'animation', 'layout']
const FILTER_LABEL: Record<NewsKind, string> = { component: 'Componentes', kit: 'Orthos UI', animation: 'Animações', layout: 'Modelos de tela' }

export const Route = createFileRoute('/novidades')({
  validateSearch: (s: Record<string, unknown>): { tipo?: NewsKind } => (KINDS.includes(s.tipo as NewsKind) ? { tipo: s.tipo as NewsKind } : {}),
  head: () => newsHead(),
  staticData: { crumb: 'Novidades', trail: [{ label: 'Referência' }] },
  component: NewsPage,
})

const at = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`)
const fullDate = (iso: string) => at(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
const monthLabel = (iso: string) => at(iso).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
const weekday = (iso: string) => at(iso).toLocaleDateString('pt-BR', { weekday: 'long' })
/** The first sentence of a description: short enough to scan, and it never ends cut in "…". */
const firstSentence = (text: string) => text.match(/^.+?[.!?](?=\s+\p{Lu}|$)/u)?.[0] ?? text
const pecas = (n: number) => `${n} ${n === 1 ? 'peça' : 'peças'}`
/** Anchors and sticky dates clear the sticky app header. */
const BELOW_HEADER = 'scroll-mt-[calc(var(--layout-header)+1rem)]'
/** A batch shows this many cards (two rows of three) before "Mostrar mais". */
const FIRST = 6
const KIND_ONE: Record<NewsKind, string> = { component: 'componente', kit: 'peça do Orthos UI', animation: 'animação', layout: 'modelo de tela' }
const KIND_MANY: Record<NewsKind, string> = { component: 'componentes', kit: 'peças do Orthos UI', animation: 'animações', layout: 'modelos de tela' }

interface Day {
  day: string
  items: NewsItem[]
}

function NewsPage() {
  const { tipo } = Route.useSearch()
  const all = newsItems()
  const items = tipo ? all.filter((i) => i.kind === tipo) : all
  // Grouped by month, then by day: the catalogue grows in batches, and a batch reads better together.
  const months = new Map<string, Day[]>()
  for (const item of items) {
    const day = item.addedAt.slice(0, 10)
    const list = months.get(day.slice(0, 7)) ?? []
    const last = list.at(-1)
    if (last?.day === day) last.items.push(item)
    else list.push({ day, items: [item] })
    months.set(day.slice(0, 7), list)
  }
  // Pieces with no arrival date close the page, instead of disappearing from it.
  const undated = undatedNewsItems().filter((i) => !tipo || i.kind === tipo)
  const latest = all[0]?.addedAt
  const count = (k?: NewsKind) => all.filter((i) => !k || i.kind === k).length + undatedNewsItems().filter((i) => !k || i.kind === k).length

  return (
    <Page>
      <PageHeader
        title="Novidades"
        description="Cada peça que chega ao THOTH, da mais nova para a mais antiga: componentes React, peças em HTML puro do Orthos UI, animações e modelos de tela."
        actions={
          <a href="/novidades.xml" className={cn(buttonClasses('secondary', 'md'), 'gap-2')}>
            <HugeiconsIcon icon={RssIcon} className="size-4" aria-hidden />
            Assinar (RSS)
          </a>
        }
      >
        {latest && (
          <p className="text-sm text-fg-subtle">
            {pecas(all.length + undatedNewsItems().length)} no catálogo · última chegada em <time dateTime={latest.slice(0, 10)}>{fullDate(latest)}</time>
          </p>
        )}
      </PageHeader>

      <nav aria-label="Filtrar por tipo" className="mb-10 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="m-0 flex w-max list-none gap-1.5 p-0">
          {[undefined, ...KINDS].map((k) => {
            const active = tipo === k
            return (
              <li key={k ?? 'todas'}>
                <Link
                  to="/novidades"
                  search={k ? { tipo: k } : {}}
                  replace
                  resetScroll={false}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex h-8 items-center gap-2 rounded-full border px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:h-11',
                    active ? 'border-fg bg-fg text-background' : 'border-border text-fg-muted hover:border-border-strong hover:text-fg',
                  )}
                >
                  {k ? FILTER_LABEL[k] : 'Todas'}
                  <span className={cn('tabular-nums', active ? 'text-background/70' : 'text-fg-subtle')}>{count(k)}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {months.size === 0 && undated.length === 0 ? (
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
        <div className="grid gap-x-12 xl:grid-cols-[minmax(0,1fr)_11rem]">
          <div className="flex min-w-0 flex-col gap-14">
            {[...months].map(([month, days], m) => (
              <section key={month} id={`mes-${month}`} aria-labelledby={`mes-${month}-titulo`} className={cn('flex flex-col gap-10', BELOW_HEADER)}>
                <h2 id={`mes-${month}-titulo`} className="border-b border-border pb-3 font-display text-2xl text-fg first-letter:uppercase">
                  {monthLabel(`${month}-01`)}
                </h2>
                {days.map((d, i) => (
                  <DayBlock key={d.day} {...d} latest={m === 0 && i === 0} showKind={!tipo} />
                ))}
              </section>
            ))}
            {undated.length > 0 && (
              <section id="desde-o-inicio" aria-labelledby="desde-o-inicio-titulo" className={cn('flex flex-col gap-4', BELOW_HEADER)}>
                <div className="flex flex-col gap-1 border-b border-border pb-3">
                  <h2 id="desde-o-inicio-titulo" className="font-display text-2xl text-fg">
                    Desde o início
                  </h2>
                  <p className="text-sm text-fg-subtle">{pecas(undated.length)} de antes de as datas serem registradas.</p>
                </div>
                <PieceGrid items={undated} showKind={!tipo} />
              </section>
            )}
          </div>

          {months.size > 1 && (
            <nav aria-label="Meses" className="hidden xl:block">
              <ul className="sticky top-[calc(var(--layout-header)+1.5rem)] m-0 flex list-none flex-col gap-0.5 p-0">
                {[...months].map(([month, days]) => (
                  <li key={month}>
                    <a
                      href={`#mes-${month}`}
                      className="flex items-baseline justify-between gap-3 rounded-md px-2 py-1.5 text-sm text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <span className="first-letter:uppercase">{monthLabel(`${month}-01`)}</span>
                      <span className="text-xs tabular-nums text-fg-subtle">{days.reduce((n, d) => n + d.items.length, 0)}</span>
                    </a>
                  </li>
                ))}
                {undated.length > 0 && (
                  <li>
                    <a href="#desde-o-inicio" className="flex items-baseline justify-between gap-3 rounded-md px-2 py-1.5 text-sm text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
                      Desde o início
                      <span className="text-xs tabular-nums text-fg-subtle">{undated.length}</span>
                    </a>
                  </li>
                )}
              </ul>
            </nav>
          )}
        </div>
      )}
    </Page>
  )
}

/** One arrival day: a header that stays under the app bar while its batch scrolls, then the pieces with their previews. */
function DayBlock({ day, items, latest, showKind }: Day & { latest: boolean; showKind: boolean }) {
  const id = `dia-${day}`
  const kinds = KINDS.map((k) => [k, items.filter((i) => i.kind === k).length] as const).filter(([, n]) => n > 0)
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5">
      <div className="sticky top-(--layout-header) z-10 -mx-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 bg-background/90 px-2 py-2.5 backdrop-blur-md">
        <h3 id={id} className="flex flex-wrap items-baseline gap-x-2 text-base font-medium text-fg">
          <time dateTime={day}>{fullDate(day).replace(/ de \d{4}$/, '')}</time>
          <span className="sr-only">, </span>
          <span className="text-sm font-normal text-fg-subtle first-letter:uppercase">{weekday(day)}</span>
        </h3>
        {latest && <Badge tone="primary">Mais recente</Badge>}
        <p className="text-sm text-fg-subtle">
          {showKind && kinds.length > 1 ? kinds.map(([k, n]) => `${n} ${n === 1 ? KIND_ONE[k] : KIND_MANY[k]}`).join(' · ') : pecas(items.length)}
        </p>
      </div>
      <PieceGrid items={items} large={latest} showKind={showKind} />
    </section>
  )
}

/**
 * The pieces of a batch as preview cards, like a release note's pictures. A big batch opens on request; the
 * focus then goes to the first card that appeared, so the keyboard picks up where the reading stopped.
 */
function PieceGrid({ items, large, showKind }: { items: NewsItem[]; large?: boolean; showKind: boolean }) {
  const [open, setOpen] = useState(false)
  const first = useRef<HTMLAnchorElement>(null)
  const limit = FIRST
  const shown = open ? items : items.slice(0, limit)
  const hidden = items.length - limit
  return (
    <div className="flex flex-col items-start gap-6">
      <ul className={cn('m-0 grid w-full list-none gap-x-5 gap-y-8 p-0 sm:grid-cols-2', large ? '2xl:grid-cols-3' : 'lg:grid-cols-3')}>
        {shown.map((i, n) => (
          <li key={`${i.kind}:${i.id}`}>
            <article className="group relative flex h-full flex-col gap-3">
              <PiecePreview
                src={ideaPiece(i.kind, i.id).image}
                eager={large && n < 3}
                className="rounded-lg border border-border transition-colors group-hover:border-border-strong group-has-[a:focus-visible]:outline-2 group-has-[a:focus-visible]:outline-offset-2 group-has-[a:focus-visible]:outline-ring"
              />
              <div className="flex flex-col gap-1">
                {showKind && <p className="text-xs text-fg-subtle">{NEWS_KIND_LABEL[i.kind]}</p>}
                <h4 className={cn('font-medium text-fg', large ? 'text-lg' : 'text-base')}>
                  <Link
                    ref={n === limit ? first : undefined}
                    to={i.path as never}
                    className="outline-none after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4"
                  >
                    {i.name}
                  </Link>
                </h4>
                <p className="text-sm text-fg-muted text-pretty">{firstSentence(i.description)}</p>
              </div>
            </article>
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            setOpen((o) => !o)
            if (!open) requestAnimationFrame(() => first.current?.focus())
          }}
          className={buttonClasses('secondary', 'md')}
        >
          {open ? 'Mostrar menos' : `Mostrar mais ${hidden} ${hidden === 1 ? 'peça' : 'peças'}`}
        </button>
      )}
    </div>
  )
}
