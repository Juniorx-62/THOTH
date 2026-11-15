import { createFileRoute, Link, notFound, useLocation, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ArrowUpRight, FileCode2, Images } from 'lucide-react'
import { getAnimation, getComponent, getLayout } from '~/catalog'
import { getGuide } from '~/catalog/guides'
import {
  capabilitiesForSource,
  capabilityGroups,
  coverageLabels,
  coverageStats,
  getSourceProject,
  screensForSource,
  strategyLabels,
  type CoverageStatus,
  type SourceCapability,
  type SourceCapture,
  type SourceId,
  type SourceScreen,
  type ThothItemRef,
} from '~/catalog/sources'
import { Page, SectionHeader } from '~/components/app/PageHeader'
import { Badge, Dialog, EmptyState, Tabs, TabPanel } from '~/components/ui'
import { CoverageBar } from '~/features/sources/CoverageBar'
import { CoverageBadge, SourceMark } from '~/features/sources/SourceParts'
import { cn } from '~/lib/utils'

type SourceTab = 'capabilities' | 'screens' | 'captures'
type StatusFilter = CoverageStatus | 'all'

interface SourceSearch {
  tab?: SourceTab
  status?: CoverageStatus
}

const tabs: SourceTab[] = ['capabilities', 'screens', 'captures']
const statuses: CoverageStatus[] = ['covered', 'enrich', 'gap', 'excluded']

export const Route = createFileRoute('/sources/$sourceId')({
  validateSearch: (s: Record<string, unknown>): SourceSearch => ({
    tab: tabs.includes(s.tab as SourceTab) ? (s.tab as SourceTab) : undefined,
    status: statuses.includes(s.status as CoverageStatus) ? (s.status as CoverageStatus) : undefined,
  }),
  loader: ({ params }) => {
    const project = getSourceProject(params.sourceId)
    if (!project) throw notFound()
    return { id: project.id, crumb: project.name }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.crumb ?? 'Source'} · Sources · THOTH` }] }),
  staticData: { trail: [{ label: 'Sources', to: '/sources' }] },
  component: SourceDetail,
})

function SourceDetail() {
  const { id } = Route.useLoaderData()
  const project = getSourceProject(id)!
  const { tab = 'capabilities', status } = Route.useSearch()
  const navigate = useNavigate({ from: '/sources/$sourceId' })
  const setSearch = (patch: SourceSearch) => navigate({ search: (s) => ({ ...s, ...patch }), replace: true, resetScroll: false })

  const capabilities = capabilitiesForSource(project.id)
  const screens = screensForSource(project.id)
  const captures = project.captures ?? []
  const stats = coverageStats(project.id)

  const tabItems = [
    { id: 'capabilities', label: 'Capabilities', badge: <Count n={capabilities.length} /> },
    { id: 'screens', label: 'Screens', badge: <Count n={screens.length} /> },
    ...(captures.length ? [{ id: 'captures', label: 'Captures', badge: <Count n={captures.length} /> }] : []),
  ]

  return (
    <Page>
      <header className="flex flex-col gap-4 pb-8">
        <div className="flex items-start gap-4">
          <SourceMark source={project.id} className="size-11 rounded-lg text-sm" />
          <div className="flex max-w-2xl min-w-0 flex-col gap-1.5">
            <span className="inscription text-fg-subtle">{project.kind}</span>
            <h1 className="text-xl font-semibold tracking-tight text-fg">{project.name}</h1>
            <p className="text-base text-fg-muted">{project.summary}</p>
          </div>
        </div>
      </header>

      <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="facts-h" className="min-w-0">
          <SectionHeader id="facts-h" title="Facts" />
          <dl className="divide-y divide-border rounded-xl border border-border bg-surface text-sm">
            <Fact label="Interface stack">
              <span className="flex flex-wrap gap-1.5">
                {project.stack.map((t) => (
                  <Badge key={t} tone="outline">
                    {t}
                  </Badge>
                ))}
              </span>
            </Fact>
            <Fact label="Licence">
              <span className="font-medium text-fg">{project.license.label}</span>
              <span className="text-fg-muted">{project.license.detail}</span>
            </Fact>
            <Fact label="Runs locally">
              <span className="text-fg-muted">{project.runnable.detail}</span>
            </Fact>
            <Fact label="Reusable UI">
              <span className="flex flex-col gap-0.5 font-mono text-xs text-fg-muted">
                {project.entryPoints.map((p) => (
                  <span key={p} className="break-all">
                    {p}
                  </span>
                ))}
              </span>
            </Fact>
            <Fact label="Analysis">
              <span className="font-mono text-xs break-all text-fg-muted">{project.doc}</span>
              <span className="text-xs text-fg-subtle">Read-only analysis · {project.analyzedAt}</span>
            </Fact>
          </dl>
        </section>

        <div className="flex min-w-0 flex-col gap-8">
          <section aria-labelledby="coverage-h">
            <SectionHeader id="coverage-h" title="Coverage in THOTH" />
            <CoverageBar stats={stats} />
          </section>
          <NoteList title="What it brings" items={project.strengths} tone="bg-primary-emphasis" />
          <NoteList title="Handle with care" items={project.cautions} tone="bg-warning" />
        </div>
      </div>

      <div className="mt-12 flex flex-col gap-5">
        <Tabs
          items={tabItems}
          value={tab}
          onValueChange={(t) => setSearch({ tab: t === 'capabilities' ? undefined : (t as SourceTab) })}
          idBase="source-tabs"
          aria-label="Source content"
        />
        <TabPanel idBase="source-tabs" tabId="capabilities" active={tab === 'capabilities'}>
          <CapabilityList
            source={project.id}
            capabilities={capabilities}
            status={status ?? 'all'}
            onStatusChange={(s) => setSearch({ status: s === 'all' ? undefined : s })}
          />
        </TabPanel>
        <TabPanel idBase="source-tabs" tabId="screens" active={tab === 'screens'}>
          <ScreenGrid screens={screens} />
        </TabPanel>
        <TabPanel idBase="source-tabs" tabId="captures" active={tab === 'captures'}>
          <CaptureGrid captures={captures} />
        </TabPanel>
      </div>
    </Page>
  )
}

function Count({ n }: { n: number }) {
  return <span className="font-mono text-2xs text-fg-subtle tabular-nums">{n}</span>
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:gap-4">
      <dt className="shrink-0 text-xs text-fg-subtle sm:w-28 sm:pt-0.5">{label}</dt>
      <dd className="flex min-w-0 flex-1 flex-col gap-1">{children}</dd>
    </div>
  )
}

function NoteList({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  return (
    <section>
      <SectionHeader title={title} />
      <ul className="flex flex-col gap-2">
        {items.map((s) => (
          <li key={s} className="flex gap-2.5 text-sm text-fg-muted">
            <span aria-hidden className={cn('mt-2 h-px w-3 shrink-0', tone)} />
            {s}
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* Capabilities                                                            */
/* ---------------------------------------------------------------------- */

function CapabilityList({
  source,
  capabilities,
  status,
  onStatusChange,
}: {
  source: SourceId
  capabilities: SourceCapability[]
  status: StatusFilter
  onStatusChange: (s: StatusFilter) => void
}) {
  const hash = useLocation({ select: (l) => l.hash })
  const [highlight, setHighlight] = useState<string | null>(null)

  // Deep links (#cap-id) land on the row even when a status filter hides it.
  const target = hash?.startsWith('cap-') ? hash.slice(4) : null
  const targetStatus = capabilities.find((c) => c.id === target)?.status
  useEffect(() => {
    if (!target || !targetStatus) return
    if (status !== 'all' && status !== targetStatus) onStatusChange('all')
    const raf = requestAnimationFrame(() => {
      document.getElementById(`cap-${target}`)?.scrollIntoView({ block: 'center' })
      setHighlight(target)
    })
    const t = setTimeout(() => setHighlight(null), 2200)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, targetStatus])

  const filtered = status === 'all' ? capabilities : capabilities.filter((c) => c.status === status)
  const groups = useMemo(
    () => capabilityGroups.map((g) => ({ ...g, items: filtered.filter((c) => c.group === g.id) })).filter((g) => g.items.length > 0),
    [filtered],
  )
  const count = (s: CoverageStatus) => capabilities.filter((c) => c.status === s).length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          variant="segmented"
          size="sm"
          className="overflow-x-auto scrollbar-none"
          aria-label="Filter by coverage"
          value={status}
          onValueChange={(v) => onStatusChange(v as StatusFilter)}
          items={[
            { id: 'all', label: 'All', badge: <Count n={capabilities.length} /> },
            ...statuses.map((s) => ({ id: s, label: coverageLabels[s].label, badge: <Count n={count(s)} /> })),
          ]}
        />
        <p className="text-xs text-fg-subtle">{status === 'all' ? 'Everything found in this source' : coverageLabels[status].description}</p>
      </div>

      {groups.length === 0 ? (
        <EmptyState variant="dashed" title="Nothing in this state" description="Pick another coverage filter." />
      ) : (
        groups.map((g) => (
          <section key={g.id} aria-labelledby={`grp-${g.id}`}>
            <h3 id={`grp-${g.id}`} className="inscription mb-2 text-fg-subtle">
              {g.name}
            </h3>
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
              {g.items.map((cap) => (
                <CapabilityRow key={cap.id} cap={cap} source={source} highlighted={highlight === cap.id} />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}

function CapabilityRow({ cap, source, highlighted }: { cap: SourceCapability; source: SourceId; highlighted: boolean }) {
  const piece = cap.sources[source]!
  const isBest = cap.best === source
  return (
    <li
      id={`cap-${cap.id}`}
      className={cn(
        'grid scroll-mt-24 gap-x-6 gap-y-2 px-4 py-3.5 transition-colors duration-700 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_auto]',
        highlighted && 'bg-primary/10',
      )}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-fg">{cap.name}</span>
          {cap.kind !== 'component' && <Badge tone="outline">{cap.kind}</Badge>}
          {isBest && cap.status !== 'covered' && cap.status !== 'excluded' && <Badge tone="primary">Best reference</Badge>}
        </span>
        {cap.note && <span className="text-xs text-fg-muted">{cap.note}</span>}
      </div>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-sm text-fg-muted">{piece.name}</span>
        {piece.ref && <span className="font-mono text-2xs break-all text-fg-subtle">{piece.ref}</span>}
      </div>
      <div className="flex flex-wrap items-start gap-1.5 md:max-w-64 md:justify-end">
        <CoverageBadge status={cap.status} />
        {cap.priority && <Badge tone="outline" mono>{cap.priority}</Badge>}
        {cap.strategy && (
          <Badge tone="outline" mono>
            <span title={strategyLabels[cap.strategy]}>{cap.strategy}</span>
          </Badge>
        )}
        {cap.thoth?.map((ref) => <ThothLink key={`${ref.kind}-${ref.id}`} item={ref} />)}
      </div>
    </li>
  )
}

function ThothLink({ item }: { item: ThothItemRef }) {
  const cls =
    'inline-flex h-5 items-center gap-1 rounded-md bg-muted px-1.5 text-xs text-fg transition-colors hover:bg-border-strong focus-visible:outline-2 focus-visible:outline-ring'
  if (item.kind === 'component') {
    const def = getComponent(item.id)
    if (!def) return null
    return (
      <Link to="/components/$componentId" params={{ componentId: def.id }} className={cls}>
        {def.name}
        <ArrowUpRight className="size-3 text-fg-subtle" aria-hidden />
      </Link>
    )
  }
  if (item.kind === 'animation') {
    const def = getAnimation(item.id)
    if (!def) return null
    return (
      <Link to="/animations/$animationId" params={{ animationId: def.id }} className={cls}>
        {def.name}
        <ArrowUpRight className="size-3 text-fg-subtle" aria-hidden />
      </Link>
    )
  }
  if (item.kind === 'guide') {
    const guide = getGuide(item.id)
    if (!guide) return null
    return (
      <Link to="/guides/$guideId" params={{ guideId: guide.id }} className={cls}>
        {guide.title}
        <ArrowUpRight className="size-3 text-fg-subtle" aria-hidden />
      </Link>
    )
  }
  const def = getLayout(item.id)
  if (!def) return null
  return (
    <Link to="/layouts/$layoutId" params={{ layoutId: def.id }} className={cls}>
      {def.name}
      <ArrowUpRight className="size-3 text-fg-subtle" aria-hidden />
    </Link>
  )
}

/* ---------------------------------------------------------------------- */
/* Screens & captures                                                      */
/* ---------------------------------------------------------------------- */

function ScreenGrid({ screens }: { screens: SourceScreen[] }) {
  const [open, setOpen] = useState<SourceScreen | null>(null)
  const [last, setLast] = useState<SourceScreen | null>(null)
  const show = (s: SourceScreen) => {
    setLast(s)
    setOpen(s)
  }
  const current = open ?? last

  return (
    <>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {screens.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => show(s)}
              className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-border bg-surface text-left transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ScreenCover screen={s} />
              <span className="flex flex-1 flex-col gap-1.5 p-4">
                <span className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-fg">{s.title}</span>
                  <Badge tone="outline">{s.type}</Badge>
                </span>
                <span className="truncate text-xs text-fg-subtle">{s.sourceTitle}</span>
                <span className="line-clamp-2 text-sm text-fg-muted">{s.patterns[0]}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Dialog
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        title={current?.title ?? ''}
        description={current ? `${current.sourceTitle} · ${current.type}` : undefined}
        size="xl"
      >
        {current && <ScreenSheet screen={current} />}
      </Dialog>
    </>
  )
}

function ScreenCover({ screen }: { screen: SourceScreen }) {
  if (screen.capture) {
    return (
      <span className="block aspect-[16/10] overflow-hidden border-b border-border bg-construction">
        <img
          src={screen.capture.src}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </span>
    )
  }
  return (
    <span className="flex aspect-[16/10] flex-col items-center justify-center gap-2 border-b border-border bg-construction text-fg-subtle">
      <FileCode2 className="size-5" aria-hidden />
      <span className="text-xs">Documented from code</span>
    </span>
  )
}

function ScreenSheet({ screen }: { screen: SourceScreen }) {
  const layout = screen.thothLayout ? getLayout(screen.thothLayout) : undefined
  return (
    <div className="flex flex-col gap-5">
      {screen.capture ? (
        <img src={screen.capture.src} alt={screen.capture.title} className="w-full rounded-lg border border-border" />
      ) : (
        <p className="rounded-lg border border-dashed border-border-strong px-4 py-3 text-sm text-fg-muted">
          This screen needs its backend to run, so it is documented from its code rather than captured.
        </p>
      )}
      <div className="grid gap-6 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section>
          <h3 className="mb-2 text-sm font-medium text-fg">Patterns worth keeping</h3>
          <ul className="flex flex-col gap-2">
            {screen.patterns.map((p) => (
              <li key={p} className="flex gap-2.5 text-sm text-fg-muted">
                <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-primary-emphasis" />
                {p}
              </li>
            ))}
          </ul>
        </section>
        <section className="flex flex-col gap-3">
          <div>
            <h3 className="mb-1 text-sm font-medium text-fg">In the source</h3>
            <p className="font-mono text-xs break-all text-fg-muted">{screen.ref}</p>
          </div>
          <div>
            <h3 className="mb-1 text-sm font-medium text-fg">Closest THOTH layout</h3>
            {layout ? (
              <Link to="/layouts/$layoutId" params={{ layoutId: layout.id }} className="inline-flex items-center gap-1 text-sm text-primary-emphasis hover:underline">
                {layout.name}
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            ) : (
              <p className="text-sm text-fg-subtle">None yet — a candidate for a new layout.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

function CaptureGrid({ captures }: { captures: SourceCapture[] }) {
  const [open, setOpen] = useState<SourceCapture | null>(null)
  const [last, setLast] = useState<SourceCapture | null>(null)
  const current = open ?? last
  if (captures.length === 0) return <EmptyState variant="dashed" icon={<Images />} title="No captures" />
  return (
    <>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {captures.map((c) => (
          <li key={c.src}>
            <button
              type="button"
              onClick={() => {
                setLast(c)
                setOpen(c)
              }}
              className="group flex w-full flex-col overflow-hidden rounded-xl border border-border bg-surface text-left transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="block aspect-[16/10] overflow-hidden border-b border-border bg-construction">
                <img src={c.src} alt="" loading="lazy" decoding="async" className="size-full object-cover object-top" />
              </span>
              <span className="px-4 py-3 text-sm text-fg">{c.title}</span>
            </button>
          </li>
        ))}
      </ul>
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)} title={current?.title ?? ''} description="Captured read-only at 1440 × 900" size="xl">
        {current && <img src={current.src} alt={current.title} className="w-full rounded-lg border border-border" />}
      </Dialog>
    </>
  )
}
