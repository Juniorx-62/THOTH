import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useRef } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import {
  ArrowRight02Icon,
  ArrowUpRight01Icon,
  ComponentIcon,
  HistoryIcon,
  HtmlFile01Icon,
  Idea01Icon,
  LayoutTemplateIcon,
  Motion02Icon,
  SourceCodeIcon,
  SparklesIcon,
  StarIcon,
} from '@hugeicons/core-free-icons'
import { catalog, recentlyAdded } from '~/catalog'
import { componentCategories, findComponentCategory } from '~/catalog/categories'
import { Page, SectionHeader } from '~/components/app/PageHeader'
import { ThothSymbol } from '~/components/brand/Logo'
import { Badge, EmptyState, Kbd, Skeleton } from '~/components/ui'
import { useFavorites } from '~/data/stores/favorites'
import { useHistory } from '~/data/stores/history'
import type { ItemKind } from '~/data/types'
import { HomeHero } from '~/features/dashboard/HomeHero'
import { HowItWorks } from '~/features/dashboard/HowItWorks'
import { Reveal } from '~/features/dashboard/Reveal'
import { Areas, Showcase } from '~/features/dashboard/Showcase'
import { useItemLookup } from '~/features/dashboard/use-item-lookup'
import { useHydrated } from '~/lib/use-hydrated'
import { formatDate, formatRelativeTime, hashString } from '~/lib/utils'
import { homeHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/')({
  head: () => homeHead(),
  staticData: { crumb: 'Início' },
  component: Home,
})

const kindIcon: Record<ItemKind, IconSvgElement> = {
  component: ComponentIcon,
  kit: HtmlFile01Icon,
  animation: Motion02Icon,
  layout: LayoutTemplateIcon,
  reference: Idea01Icon,
  example: SourceCodeIcon,
}

function Home() {
  const howTo = useRef<HTMLDivElement>(null)
  return (
    <Page>
      <HomeHero onHowTo={() => howTo.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />
      <div className="flex flex-col gap-16 lg:gap-20">
        <div ref={howTo} className="scroll-mt-20">
          <HowItWorks />
        </div>
        <Areas />
        <Showcase />
        <YourSpace />
        <Tips />
      </div>
    </Page>
  )
}

/* ------------------------------------------------------------ seu espaço */

function YourSpace() {
  const { data: history, status: historyStatus } = useHistory()
  const { data: favs, status: favStatus } = useFavorites()
  const lookup = useItemLookup()
  // Day-dependent output renders after hydration: the server runs in UTC, the user may not.
  const hydrated = useHydrated()
  const today = hydrated ? new Date().toDateString() : ''

  const recent = useMemo(
    () =>
      history.entries
        .map((e) => ({ entry: e, item: lookup(e.kind, e.id) }))
        .filter((x): x is { entry: (typeof history.entries)[number]; item: NonNullable<ReturnType<typeof lookup>> } => !!x.item)
        .slice(0, 6),
    [history.entries, lookup],
  )
  const starred = useMemo(() => favs.items.map((f) => lookup(f.kind, f.id)).filter((x) => !!x).slice(0, 10), [favs.items, lookup])

  /** Suggestions: unopened components from the categories you browse most; a daily rotation otherwise. */
  const suggestions = useMemo(() => {
    const viewed = new Set(history.entries.filter((e) => e.kind === 'component').map((e) => e.id))
    const weight = new Map<string, number>()
    for (const e of history.entries) {
      if (e.kind !== 'component') continue
      const c = catalog.components.find((x) => x.id === e.id)
      if (c) weight.set(c.category, (weight.get(c.category) ?? 0) + e.count)
    }
    const seed = hashString(today)
    const ranked = catalog.components
      .filter((c) => !viewed.has(c.id))
      .sort((a, b) => (weight.get(b.category) ?? 0) - (weight.get(a.category) ?? 0) || (hashString(a.id) ^ seed) - (hashString(b.id) ^ seed))
    const kitPick = catalog.kit[seed % catalog.kit.length]
    const layout = catalog.layouts[seed % catalog.layouts.length]
    return {
      components: ranked.slice(0, 3).map((c) => ({
        def: c,
        reason: weight.get(c.category) ? `Porque você vê ${findComponentCategory(c.category)?.name ?? 'esta categoria'}` : 'Você ainda não abriu',
      })),
      kitPick,
      layout,
    }
  }, [history.entries, today])

  const loading = historyStatus === 'loading'

  return (
    <section aria-labelledby="space-title">
      <div className="mb-6 flex max-w-2xl flex-col gap-2">
        <span className="inscription text-fg-subtle">Seu espaço</span>
        <h2 id="space-title" className="text-xl font-semibold tracking-tight text-fg">
          Continue de onde parou
        </h2>
        <p className="text-base text-fg-muted">O que você abre e marca com estrela fica guardado neste navegador.</p>
      </div>

      <div className="grid gap-10 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-10">
          <Reveal>
            <SectionHeader title="Vistos por último" />
            {loading ? (
              <div className="flex flex-col gap-2" role="status" aria-label="Carregando o histórico">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} height={52} />
                ))}
              </div>
            ) : recent.length === 0 ? (
              <EmptyState
                variant="dashed"
                icon={<HugeiconsIcon icon={HistoryIcon} aria-hidden />}
                title="Nada visto ainda"
                description="Os componentes, animações e telas que você abrir aparecem aqui, para voltar com um clique."
                actions={
                  <Link to="/components" className="text-sm text-primary-emphasis hover:underline">
                    Ver os componentes →
                  </Link>
                }
              />
            ) : (
              <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
                {recent.map(({ entry, item }) => {
                  const Icon = kindIcon[item.kind]
                  return (
                    <li key={`${item.kind}-${item.id}`}>
                      <Link
                        to={item.to}
                        className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
                      >
                        <span className="grid size-8 place-items-center rounded-lg border border-border bg-background-subtle text-fg-muted">
                          <HugeiconsIcon icon={Icon} className="size-4" aria-hidden />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-sm font-medium text-fg">{item.title}</span>
                          <span className="truncate text-xs text-fg-subtle">{item.subtitle}</span>
                        </span>
                        <span className="hidden font-mono text-2xs text-fg-subtle sm:block">
                          {entry.count > 1 && `${entry.count}× · `}
                          {formatRelativeTime(entry.viewedAt)}
                        </span>
                        <HugeiconsIcon icon={ArrowRight02Icon} className="size-3.5 text-fg-subtle" aria-hidden />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </Reveal>

          <Reveal>
            <SectionHeader title="Sugestões para você" action={<span className="text-xs text-fg-subtle">Com base no que você abre</span>} />
            <div className="grid gap-3 sm:grid-cols-3">
              {suggestions.components.map(({ def, reason }) => (
                <Link
                  key={def.id}
                  to="/components/$componentId"
                  params={{ componentId: def.id }}
                  className="group flex flex-col gap-2 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span className="inline-flex items-center gap-1.5 text-2xs text-primary-emphasis">
                    <HugeiconsIcon icon={SparklesIcon} className="size-3" aria-hidden /> {reason}
                  </span>
                  <span className="text-sm font-medium text-fg">{def.name}</span>
                  <span className="line-clamp-2 text-sm text-fg-muted">{def.description}</span>
                </Link>
              ))}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {suggestions.kitPick && (
                <Suggestion to={`/kit/${suggestions.kitPick.id}`} icon={HtmlFile01Icon} label="Do Kit HTML" title={suggestions.kitPick.name} />
              )}
              <Suggestion to={`/layouts/${suggestions.layout.id}`} icon={LayoutTemplateIcon} label="Tela do dia" title={suggestions.layout.name} />
            </div>
          </Reveal>
        </div>

        <div className="flex min-w-0 flex-col gap-10">
          <Reveal>
            <SectionHeader
              title="Favoritos"
              action={
                <Link to="/favorites" className="text-xs text-fg-subtle hover:text-fg">
                  Ver todos →
                </Link>
              }
            />
            {favStatus === 'loading' ? (
              <Skeleton height={96} />
            ) : starred.length === 0 ? (
              <EmptyState
                variant="compact"
                icon={<HugeiconsIcon icon={StarIcon} aria-hidden />}
                title="Nenhum favorito ainda"
                description="Toque na estrela de qualquer item para guardá-lo aqui."
                className="rounded-xl border border-dashed border-border-strong"
              />
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {starred.map((f) => (
                  <Link
                    key={`${f!.kind}-${f!.id}`}
                    to={f!.to}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs text-fg hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <HugeiconsIcon icon={StarIcon} className="size-3 fill-accent text-accent" aria-hidden /> {f!.title}
                  </Link>
                ))}
              </div>
            )}
          </Reveal>

          <Reveal>
            <SectionHeader title="Adicionados recentemente" />
            <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
              {recentlyAdded(5).map((c) => (
                <li key={c.id}>
                  <Link
                    to="/components/$componentId"
                    params={{ componentId: c.id }}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
                  >
                    <span className="min-w-0 flex-1 truncate text-sm text-fg">{c.name}</span>
                    <Badge tone="outline">{findComponentCategory(c.category)?.name}</Badge>
                    <span className="hidden font-mono text-2xs text-fg-subtle sm:block">{formatDate(c.addedAt, true)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal>
            <SectionHeader title="Categorias de componentes" />
            <div className="grid grid-cols-2 gap-2">
              {componentCategories.map((c) => {
                const count = catalog.components.filter((x) => x.category === c.id).length
                return (
                  <Link
                    key={c.id}
                    to="/components"
                    search={{ category: c.id }}
                    className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <HugeiconsIcon icon={c.icon} className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-fg">{c.name}</span>
                    <span className="font-mono text-2xs text-fg-subtle">{count}</span>
                  </Link>
                )
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Suggestion({ to, icon: Icon, label, title }: { to: string; icon: IconSvgElement; label: string; title: string }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
    >
      <HugeiconsIcon icon={Icon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-xs text-fg-subtle">{label}</span>
        <span className="truncate text-sm font-medium text-fg">{title}</span>
      </span>
      <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4 text-fg-subtle" aria-hidden />
    </Link>
  )
}

/* ------------------------------------------------------------ dicas */

function Tips() {
  const tips = [
    { keys: 'mod+k', text: 'Busca qualquer coisa: componentes, animações, telas e páginas.' },
    { keys: '?', text: 'Mostra todos os atalhos de teclado.' },
    { keys: 't', text: 'Troca entre o tema claro e o escuro.' },
    { keys: 'f', text: 'Marca como favorito o item aberto.' },
    { keys: 'k j', text: 'Vai para o item anterior ou o próximo da lista.' },
    { keys: '[', text: 'Recolhe ou abre o menu lateral.' },
  ]
  return (
    <Reveal>
      <section aria-labelledby="tips-title" className="grid gap-6 rounded-xl border border-border bg-background-subtle p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="flex items-start gap-4">
          <ThothSymbol size={40} />
          <div className="flex flex-col gap-1.5">
            <h2 id="tips-title" className="text-md font-medium text-fg">
              Dicas para ir mais rápido
            </h2>
            <p className="text-sm text-fg-muted">
              Tudo o que você salva fica neste navegador, sem conta e sem nuvem. Para não perder nada, faça uma cópia de segurança em{' '}
              <Link to="/settings" className="text-primary-emphasis underline underline-offset-2">
                Configurações
              </Link>
              .
            </p>
          </div>
        </div>
        <ul className="grid gap-2 pointer-coarse:hidden sm:grid-cols-2">
          {tips.map((t) => (
            <li key={t.keys} className="flex items-start gap-3 text-sm text-fg-muted">
              <Kbd keys={t.keys} className="mt-0.5 shrink-0" />
              <span>{t.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </Reveal>
  )
}
