import { coverageLabels, type CoverageStatus } from '~/catalog/sources'
import { cn } from '~/lib/utils'

const order: CoverageStatus[] = ['covered', 'enrich', 'gap', 'excluded']

const fill: Record<CoverageStatus, string> = {
  covered: 'bg-success',
  enrich: 'bg-info',
  gap: 'bg-warning',
  excluded: 'bg-border-strong',
}

type Stats = Record<CoverageStatus, number> & { total: number }

/** Stacked bar of how a source's capabilities map onto the THOTH catalogue. */
export function CoverageBar({ stats, className }: { stats: Stats; className?: string }) {
  const summary = order.map((s) => `${stats[s]} ${coverageLabels[s].label.toLowerCase()}`).join(', ')
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div role="img" aria-label={`${stats.total} capabilities: ${summary}`} className="flex h-1.5 w-full gap-px overflow-hidden rounded-full bg-muted">
        {order.map((s) =>
          stats[s] ? <span key={s} className={fill[s]} style={{ width: `${(stats[s] / stats.total) * 100}%` }} /> : null,
        )}
      </div>
      <ul aria-hidden className="flex flex-wrap gap-x-3 gap-y-1 text-2xs text-fg-subtle">
        {order.map((s) => (
          <li key={s} className="inline-flex items-center gap-1.5">
            <span className={cn('size-1.5 rounded-full', fill[s])} />
            {coverageLabels[s].label}
            <span className="font-mono tabular-nums text-fg-muted">{stats[s]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
