import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, type ReactNode } from 'react'
import { useHydrated } from '~/lib/use-hydrated'
import {
  ArrowRight,
  ArrowUpRight,
  Blocks,
  Code2,
  FlaskConical,
  History,
  Lightbulb,
  PanelsTopLeft,
  Palette,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Star,
  type LucideIcon,
} from 'lucide-react'
import { catalog, recentlyAdded } from '~/catalog'
import { animationCategories, componentCategories, findComponentCategory } from '~/catalog/categories'
import { Page, SectionHeader } from '~/components/app/PageHeader'
import { ThothSymbol } from '~/components/brand/Logo'
import { Badge, EmptyState, Kbd, Skeleton } from '~/components/ui'
import { useFavorites } from '~/data/stores/favorites'
import { useHistory } from '~/data/stores/history'
import { useReferences } from '~/data/stores/references'
import type { ItemKind } from '~/data/types'
import { useItemLookup } from '~/features/dashboard/use-item-lookup'
import { ReferenceCover } from '~/features/inspiration/ReferenceCover'
import { cn, formatDate, formatRelativeTime, hashString, hostname } from '~/lib/utils'

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'Dashboard · THOTH' }] }),
  staticData: { crumb: 'Dashboard' },
  component: Dashboard,
})

const kindIcon: Record<ItemKind, LucideIcon> = {
  component: Blocks,
  animation: FlaskConical,
  layout: PanelsTopLeft,
  reference: Lightbulb,
  example: Code2,
}

function greeting(date: Date) {
  const h = date.getHours()
  return h < 5 ? 'Working late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

function Dashboard() {
  const { data: history, status: historyStatus } = useHistory()
  const { data: favs, status: favStatus } = useFavorites()
  const { data: refs, status: refStatus } = useReferences()
  const lookup = useItemLookup()
  // Clock-dependent output renders after hydration: the server runs in UTC, the user may not.
  const hydrated = useHydrated()
  const now = useMemo(() => (hydrated ? new Date() : null), [hydrated])

  const recent = useMemo(
    () =>
      history.entries
        .map((e) => ({ entry: e, item: lookup(e.kind, e.id) }))
        .filter((x): x is { entry: (typeof history.entries)[number]; item: NonNullable<ReturnType<typeof lookup>> } => !!x.item)
        .slice(0, 6),
    [history.entries, lookup],
  )

  const favoriteRefs = useMemo(
    () => favs.items.filter((f) => f.kind === 'reference').map((f) => refs.items.find((r) => r.id === f.id)).filter((r) => !!r).slice(0, 3),
    [favs.items, refs.items],
  )
  const otherFavs = useMemo(
    () => favs.items.filter((f) => f.kind !== 'reference').map((f) => lookup(f.kind, f.id)).filter((x) => !!x).slice(0, 6),
    [favs.items, lookup],
  )

  /** Suggestions: unviewed components from the categories you browse most; daily rotation otherwise. */
  const discover = useMemo(() => {
    const viewed = new Set(history.entries.filter((e) => e.kind === 'component').map((e) => e.id))
    const weight = new Map<string, number>()
    for (const e of history.entries) {
      if (e.kind !== 'component') continue
      const c = catalog.components.find((x) => x.id === e.id)
      if (c) weight.set(c.category, (weight.get(c.category) ?? 0) + e.count)
    }
    const seed = hashString(now?.toDateString() ?? '')
    const pool = catalog.components.filter((c) => !viewed.has(c.id))
    const ranked = [...pool].sort((a, b) => (weight.get(b.category) ?? 0) - (weight.get(a.category) ?? 0) || (hashString(a.id) ^ seed) - (hashString(b.id) ^ seed))
    const animViewed = new Set(history.entries.filter((e) => e.kind === 'animation').map((e) => e.id))
    const anim = catalog.animations.filter((a) => !animViewed.has(a.id))
    const pickAnim = anim[seed % Math.max(1, anim.length)]
    const layout = catalog.layouts[seed % catalog.layouts.length]
    return {
      components: ranked.slice(0, 3).map((c) => ({
        def: c,
        reason: weight.get(c.category) ? `Because you explore ${findComponentCategory(c.category)?.name}` : 'Not opened yet',
      })),
      animation: pickAnim,
      layout,
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history.entries, now])

  const componentCats = componentCategories.length
  const loading = historyStatus === 'loading'

  return (
    <Page>
      {/* Header */}
      <header className="relative mb-8 flex flex-col gap-5 overflow-hidden rounded-2xl border border-border bg-surface px-6 py-7 sm:px-8">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 hidden size-80 text-border sm:block">
          <svg viewBox="0 0 28 28" className="size-full opacity-60">
            <circle cx="14" cy="14" r="13.5" fill="none" stroke="currentColor" strokeWidth="0.06" strokeDasharray="0.3 0.5" />
            <circle cx="14" cy="14" r="10.25" fill="none" stroke="currentColor" strokeWidth="0.06" />
            <line x1="0" y1="14" x2="28" y2="14" stroke="currentColor" strokeWidth="0.06" />
          </svg>
        </div>
        <div className="relative flex flex-col gap-1.5">
          <span className="inscription text-fg-subtle">
            {now ? now.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' }) : ' '}
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-fg">{now ? greeting(now) : 'Welcome back'}.</h1>
          <p className="max-w-xl text-base text-fg-muted">
            Your frontend laboratory: {catalog.components.length} components, {catalog.animations.length} animations and {catalog.layouts.length} layouts, all
            with working code.
          </p>
        </div>
        <div className="relative flex flex-wrap gap-2">
          <QuickAction to="/inspiration?new=1" icon={Plus} label="Save a reference" />
          <QuickAction to="/playground" icon={SlidersHorizontal} label="Open Playground" />
          <QuickAction to="/code" icon={Code2} label="Code Playground" />
          <QuickAction to="/design-system" icon={Palette} label="Edit tokens" />
          <span className="ml-auto hidden items-center gap-1.5 self-center text-xs text-fg-subtle md:inline-flex">
            Jump anywhere <Kbd keys="mod+k" />
          </span>
        </div>
      </header>

      {/* Library overview — counts come from the registries and your local data */}
      <section aria-label="Library overview" className="mb-10 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Overview to="/components" icon={Blocks} label="Components" value={catalog.components.length} detail={`${componentCats} categories`} />
        <Overview to="/animations" icon={FlaskConical} label="Animations" value={catalog.animations.length} detail={`${animationCategories.length} categories`} />
        <Overview to="/layouts" icon={PanelsTopLeft} label="Layouts" value={catalog.layouts.length} detail="SaaS & admin" />
        <Overview to="/inspiration" icon={Lightbulb} label="References" value={refStatus === 'loading' ? null : refs.items.length} detail="on your board" />
        <Overview to="/favorites" icon={Star} label="Favorites" value={favStatus === 'loading' ? null : favs.items.length} detail="starred items" />
      </section>

      <div className="grid gap-10 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-10">
          <section>
            <SectionHeader label="History" title="Continue where you left off" />
            {loading ? (
              <div className="flex flex-col gap-2">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} height={52} />
                ))}
              </div>
            ) : recent.length === 0 ? (
              <EmptyState
                variant="dashed"
                icon={<History />}
                title="Nothing viewed yet"
                description="Components, animations and layouts you open will show up here."
                actions={
                  <Link to="/components" className="text-sm text-primary-emphasis hover:underline">
                    Browse components →
                  </Link>
                }
              />
            ) : (
              <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
                {recent.map(({ entry, item }) => {
                  const Icon = kindIcon[item.kind]
                  return (
                    <li key={`${item.kind}-${item.id}`}>
                      <Link to={item.to} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring">
                        <span className="grid size-8 place-items-center rounded-lg border border-border bg-background-subtle text-fg-muted">
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-sm font-medium text-fg">{item.title}</span>
                          <span className="truncate text-xs text-fg-subtle">{item.subtitle}</span>
                        </span>
                        <span className="hidden font-mono text-[11px] text-fg-subtle sm:block">
                          {entry.count > 1 && `${entry.count}× · `}
                          {formatRelativeTime(entry.viewedAt)}
                        </span>
                        <ArrowRight className="size-3.5 text-fg-subtle" aria-hidden />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section>
            <SectionHeader
              label="Discover"
              title="Suggested for you"
              action={<span className="text-xs text-fg-subtle">Based on what you open</span>}
            />
            <div className="grid gap-3 sm:grid-cols-3">
              {discover.components.map(({ def, reason }) => (
                <Link
                  key={def.id}
                  to="/components/$componentId"
                  params={{ componentId: def.id }}
                  className="group flex flex-col gap-2 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-primary-emphasis">
                    <Sparkles className="size-3" aria-hidden /> {reason}
                  </span>
                  <span className="text-sm font-medium text-fg">{def.name}</span>
                  <span className="line-clamp-2 text-xs text-fg-muted">{def.description}</span>
                </Link>
              ))}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {discover.animation && (
                <Link
                  to="/animations/$animationId"
                  params={{ animationId: discover.animation.id }}
                  className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <FlaskConical className="size-4 shrink-0 text-fg-subtle" aria-hidden />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-xs text-fg-subtle">Try an animation</span>
                    <span className="truncate text-sm font-medium text-fg">{discover.animation.name}</span>
                  </span>
                  <ArrowUpRight className="size-4 text-fg-subtle" aria-hidden />
                </Link>
              )}
              <Link
                to="/layouts/$layoutId"
                params={{ layoutId: discover.layout.id }}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
              >
                <PanelsTopLeft className="size-4 shrink-0 text-fg-subtle" aria-hidden />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-xs text-fg-subtle">Layout of the day</span>
                  <span className="truncate text-sm font-medium text-fg">{discover.layout.name}</span>
                </span>
                <ArrowUpRight className="size-4 text-fg-subtle" aria-hidden />
              </Link>
            </div>
          </section>

          <section>
            <SectionHeader label="Library" title="Browse by category" />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {componentCategories.map((c) => {
                const count = catalog.components.filter((x) => x.category === c.id).length
                return (
                  <Link
                    key={c.id}
                    to="/components"
                    search={{ category: c.id }}
                    className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-3 py-2.5 text-sm transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <c.icon className="size-4 shrink-0 text-fg-subtle" aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-fg">{c.name}</span>
                    <span className="font-mono text-[11px] text-fg-subtle">{count}</span>
                  </Link>
                )
              })}
            </div>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-10">
          <section>
            <SectionHeader
              label="Favorites"
              title="Starred references"
              action={
                <Link to="/inspiration" className="text-xs text-fg-subtle hover:text-fg">
                  All references →
                </Link>
              }
            />
            {favStatus === 'loading' || refStatus === 'loading' ? (
              <Skeleton height={120} />
            ) : favoriteRefs.length === 0 ? (
              <EmptyState
                variant="compact"
                icon={<Star />}
                title="No starred references"
                description="Star a reference on the Inspiration Board to pin it here."
                className="rounded-xl border border-dashed border-border-strong"
              />
            ) : (
              <ul className="flex flex-col gap-2">
                {favoriteRefs.map((r) => (
                  <li key={r!.id}>
                    <Link
                      to="/inspiration"
                      search={{ ref: r!.id }}
                      className="flex items-center gap-3 rounded-xl border border-border bg-surface p-2 pr-4 hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <ReferenceCover reference={r!} className="h-12 w-20 shrink-0 rounded-md border border-border [&>span:first-child]:hidden" />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium text-fg">{r!.title}</span>
                        <span className="truncate font-mono text-xs text-fg-subtle">{hostname(r!.url)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {otherFavs.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {otherFavs.map((f) => (
                  <Link key={`${f!.kind}-${f!.id}`} to={f!.to} className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs text-fg hover:border-border-strong">
                    <Star className="size-3 fill-accent text-accent" aria-hidden /> {f!.title}
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section>
            <SectionHeader label="Catalogue" title="Recently added" />
            <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
              {recentlyAdded(6).map((c) => (
                <li key={c.id}>
                  <Link
                    to="/components/$componentId"
                    params={{ componentId: c.id }}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
                  >
                    <span className="min-w-0 flex-1 truncate text-sm text-fg">{c.name}</span>
                    <Badge tone="outline">{findComponentCategory(c.category)?.name}</Badge>
                    <span className="hidden font-mono text-[11px] text-fg-subtle sm:block">{formatDate(c.addedAt, true)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="flex items-center gap-4 rounded-xl border border-border bg-background-subtle p-4">
            <ThothSymbol size={36} />
            <p className="text-xs text-fg-muted">
              Everything you save lives in this browser (IndexedDB). Back it up from{' '}
              <Link to="/settings" className="text-primary-emphasis hover:underline">
                Settings → Data
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </Page>
  )
}

function QuickAction({ to, icon: Icon, label }: { to: string; icon: LucideIcon; label: string }) {
  return (
    <Link
      to={to}
      className="inline-flex h-8 items-center gap-2 rounded-md border border-border bg-background-subtle px-3 text-sm text-fg shadow-highlight transition-colors hover:border-border-strong hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
    >
      <Icon className="size-3.5 text-fg-muted" aria-hidden />
      {label}
    </Link>
  )
}

function Overview({ to, icon: Icon, label, value, detail }: { to: string; icon: LucideIcon; label: string; value: number | null; detail: ReactNode }) {
  return (
    <Link
      to={to}
      className={cn(
        'group flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-highlight)] transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring',
      )}
    >
      <span className="flex items-center justify-between">
        <span className="inscription text-fg-subtle">{label}</span>
        <Icon className="size-4 text-fg-subtle transition-colors group-hover:text-fg" aria-hidden />
      </span>
      <span className="flex items-baseline gap-2">
        {value === null ? <Skeleton width={36} height={28} /> : <span className="text-2xl font-semibold tracking-tight text-fg tabular-nums">{value}</span>}
        <span className="text-xs text-fg-subtle">{detail}</span>
      </span>
    </Link>
  )
}
