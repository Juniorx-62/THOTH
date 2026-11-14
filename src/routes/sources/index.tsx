import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, Camera, FileCode2, ShieldCheck } from 'lucide-react'
import {
  coverageStats,
  sourceCapabilities,
  sourceProjects,
  sourceScreens,
  screensForSource,
  capabilityGroups,
  getSourceProject,
} from '~/catalog/sources'
import { Page, PageHeader, SectionHeader } from '~/components/app/PageHeader'
import { Badge } from '~/components/ui'
import { CoverageBar } from '~/features/sources/CoverageBar'
import { SourceMark } from '~/features/sources/SourceParts'

export const Route = createFileRoute('/sources/')({
  head: () => ({ meta: [{ title: 'Sources · THOTH' }] }),
  staticData: { crumb: 'Sources', trail: [{ label: 'Systems' }] },
  component: SourcesPage,
})

const rules = [
  'The source projects stay independent — THOTH never imports, reads or links to their folders.',
  'Nothing is copied by default: entries are rebuilt natively with THOTH tokens (strategy B).',
  'No source declares a licence, so copying original code needs the owner’s explicit, per-item authorisation.',
  'Screens that cannot run without their backend are documented from code; only Orthos is captured.',
]

function SourcesPage() {
  const all = coverageStats()
  const p1 = sourceCapabilities.filter((c) => c.status === 'gap' && c.priority === 'P1')

  return (
    <Page>
      <PageHeader
        eyebrow="Systems"
        title="Sources"
        description="Three independent projects studied as references — what each one contains, how it maps to the THOTH catalogue and what is still missing."
      />

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Capabilities analysed" value={all.total} />
        <Stat label="Already in THOTH" value={all.covered + all.enrich} hint={`${all.enrich} can be enriched`} />
        <Stat label="Gaps" value={all.gap} hint={`${p1.length} high priority`} />
        <Stat label="Screen sheets" value={sourceScreens.length} hint={`${sourceScreens.filter((s) => s.capture).length} with captures`} />
      </dl>

      <section aria-labelledby="projects-h" className="mt-10">
        <SectionHeader id="projects-h" title="Projects" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {sourceProjects.map((s) => {
            const stats = coverageStats(s.id)
            const screens = screensForSource(s.id)
            return (
              <article
                key={s.id}
                className="surface-card relative flex flex-col gap-4 rounded-xl p-5 transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring"
              >
                <div className="flex items-start gap-3">
                  <SourceMark source={s.id} className="size-9 text-xs" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <h3 className="text-md font-semibold tracking-tight text-fg">
                      <Link to="/sources/$sourceId" params={{ sourceId: s.id }} className="outline-none after:absolute after:inset-0">
                        {s.name}
                      </Link>
                    </h3>
                    <span className="text-xs text-fg-subtle">{s.kind}</span>
                  </div>
                  <ArrowRight className="mt-1 size-4 shrink-0 text-fg-subtle" aria-hidden />
                </div>
                <p className="line-clamp-4 text-sm text-fg-muted">{s.summary}</p>
                <div className="flex flex-wrap gap-1.5">
                  {s.stack.slice(0, 4).map((t) => (
                    <Badge key={t} tone="outline">
                      {t}
                    </Badge>
                  ))}
                </div>
                <div className="mt-auto flex flex-col gap-3 border-t border-border pt-4">
                  <CoverageBar stats={stats} />
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-fg-subtle">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="size-3.5" aria-hidden />
                      {s.license.label}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      {s.runnable.static ? <Camera className="size-3.5" aria-hidden /> : <FileCode2 className="size-3.5" aria-hidden />}
                      {s.runnable.static ? 'Captured' : 'From code'}
                    </span>
                    <span className="tabular-nums">{screens.length} screens</span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section aria-labelledby="gaps-h" className="min-w-0">
          <SectionHeader id="gaps-h" title="High-priority gaps" />
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
            {p1.map((cap) => {
              const best = cap.best ? getSourceProject(cap.best) : undefined
              const group = capabilityGroups.find((g) => g.id === cap.group)
              return (
                <li key={cap.id}>
                  <Link
                    to="/sources/$sourceId"
                    params={{ sourceId: cap.best ?? 'orthos' }}
                    hash={`cap-${cap.id}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-sm text-fg">{cap.name}</span>
                      <span className="truncate text-xs text-fg-subtle">
                        {group?.name} · {Object.keys(cap.sources).length} of 3 sources
                      </span>
                    </span>
                    {best && (
                      <span className="hidden shrink-0 text-xs text-fg-muted sm:inline">
                        Best reference: <span className="text-fg">{best.name}</span>
                      </span>
                    )}
                    <ArrowRight className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        <section aria-labelledby="rules-h" className="min-w-0">
          <SectionHeader id="rules-h" title="Integration rules" />
          <ul className="flex flex-col gap-3">
            {rules.map((r) => (
              <li key={r} className="flex gap-2.5 text-sm text-fg-muted">
                <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-primary-emphasis" />
                {r}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs text-fg-subtle">
            Full analysis: <span className="font-mono">docs/reference-ecosystem/</span>
          </p>
        </section>
      </div>
    </Page>
  )
}

function Stat({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="surface-card flex flex-col gap-1 rounded-xl px-4 py-3.5">
      <dt className="text-xs text-fg-muted">{label}</dt>
      <dd className="text-2xl font-semibold tracking-tight text-fg tabular-nums">{value}</dd>
      {hint && <dd className="text-xs text-fg-subtle">{hint}</dd>}
    </div>
  )
}
