import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import {
  coverageLabels,
  getSourceProject,
  originsFor,
  sourceMonogram,
  sourceProjects,
  type CoverageStatus,
  type SourceId,
  type ThothItemKind,
} from '~/catalog/sources'
import { Badge, type BadgeTone } from '~/components/ui/Badge'
import { cn } from '~/lib/utils'

const statusTone: Record<CoverageStatus, BadgeTone> = {
  covered: 'success',
  enrich: 'info',
  gap: 'warning',
  excluded: 'neutral',
}

export function CoverageBadge({ status }: { status: CoverageStatus }) {
  return (
    <Badge tone={statusTone[status]} className="w-fit">
      {coverageLabels[status].label}
    </Badge>
  )
}

/** Compact monogram for a source project (OR · 4S · 4Q). */
export function SourceMark({ source, className }: { source: SourceId; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-7 shrink-0 place-items-center rounded-md border border-border-strong bg-surface-elevated font-mono text-2xs font-semibold tracking-tight text-fg-muted',
        className,
      )}
    >
      {sourceMonogram[source]}
    </span>
  )
}

/** Source filter for catalogue listings — "any" plus one chip per source. */
export function SourceFilter({
  value,
  onChange,
  counts,
  className,
}: {
  value: SourceId | undefined
  onChange: (value: SourceId | undefined) => void
  /** Matching entries per source. */
  counts: Record<SourceId, number>
  className?: string
}) {
  const chip = (active: boolean) =>
    cn(
      'inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring',
      active ? 'border-border-strong bg-muted text-fg' : 'border-border text-fg-muted hover:border-border-strong hover:text-fg',
    )
  return (
    <div role="group" aria-label="Filter by source project" className={cn('flex flex-wrap items-center gap-1.5', className)}>
      <span className="mr-1 text-xs text-fg-subtle">Equivalent in</span>
      <button type="button" aria-pressed={!value} onClick={() => onChange(undefined)} className={chip(!value)}>
        Any source
      </button>
      {sourceProjects.map((s) => (
        <button key={s.id} type="button" aria-pressed={value === s.id} onClick={() => onChange(value === s.id ? undefined : s.id)} className={chip(value === s.id)}>
          {s.name}
          <span className="font-mono text-2xs text-fg-subtle tabular-nums">{counts[s.id]}</span>
        </button>
      ))}
    </div>
  )
}

/**
 * "In the source projects" panel for detail pages: the pieces in Orthos,
 * 4Selet V2 and 4Squad that play the same role as this entry.
 */
export function SourceEquivalents({ kind, id }: { kind: ThothItemKind; id: string }) {
  const origins = originsFor(kind, id)
  if (origins.length === 0) {
    return <p className="text-sm text-fg-subtle">No equivalent in the reference sources.</p>
  }
  return (
    <ul className="flex flex-col gap-2">
      {origins.map((o) => {
        const project = getSourceProject(o.source)!
        return (
          <li key={`${o.source}-${o.capabilityId}`}>
            <Link
              to="/sources/$sourceId"
              params={{ sourceId: o.source }}
              hash={`cap-${o.capabilityId}`}
              className="group flex items-start gap-3 rounded-lg border border-border p-2.5 transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
            >
              <SourceMark source={o.source} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center gap-1.5 text-sm text-fg">
                  {project.name}
                  <ArrowUpRight className="size-3.5 text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                </span>
                <span className="truncate text-xs text-fg-muted">{o.sourceName}</span>
                {o.sourceRef && <span className="truncate font-mono text-2xs text-fg-subtle">{o.sourceRef}</span>}
              </span>
            </Link>
          </li>
        )
      })}
      <li className="pt-1 text-xs text-fg-subtle">
        {origins.some((o) => o.relation === 'derived')
          ? 'Rebuilt natively with these pieces as the reference — no source code was copied.'
          : 'Equivalent role, built independently — no source code was copied.'}
      </li>
    </ul>
  )
}
