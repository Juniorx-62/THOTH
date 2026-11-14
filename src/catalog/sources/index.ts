import { sourceCapabilities } from './capabilities'
import { sourceScreens } from './screens'
import type { CapabilityGroup, CoverageStatus, SourceCapability, SourceId, SourceOrigin, ThothItemKind } from './types'

export * from './types'
export { sourceProjects, getSourceProject, isSourceId, sourceMonogram } from './projects'
export { sourceCapabilities } from './capabilities'
export { sourceScreens } from './screens'

export const capabilityGroups: Array<{ id: CapabilityGroup; name: string }> = [
  { id: 'foundations', name: 'Foundations' },
  { id: 'forms', name: 'Forms' },
  { id: 'navigation', name: 'Navigation' },
  { id: 'overlays', name: 'Overlays' },
  { id: 'feedback', name: 'Feedback' },
  { id: 'data', name: 'Data display' },
  { id: 'patterns', name: 'Patterns & screens' },
  { id: 'motion', name: 'Motion' },
  { id: 'utilities', name: 'Utilities & hooks' },
]

export const coverageLabels: Record<CoverageStatus, { label: string; description: string }> = {
  covered: { label: 'Covered', description: 'THOTH already has an equivalent' },
  enrich: { label: 'Enrich', description: 'Exists in THOTH — the sources add variants' },
  gap: { label: 'Gap', description: 'Missing in THOTH' },
  excluded: { label: 'Excluded', description: 'Domain-specific or not reusable' },
}

export const strategyLabels = {
  A: 'Adapt original code',
  B: 'Native rebuild',
  C: 'Isolated embed',
  D: 'Full-screen reference',
} as const

export const capabilitiesForSource = (source: SourceId) => sourceCapabilities.filter((c) => c.sources[source])

export const screensForSource = (source: SourceId) => sourceScreens.filter((s) => s.source === source)

/** Coverage counts, optionally scoped to one source. */
export function coverageStats(source?: SourceId) {
  const list = source ? capabilitiesForSource(source) : sourceCapabilities
  const counts: Record<CoverageStatus, number> = { covered: 0, enrich: 0, gap: 0, excluded: 0 }
  for (const c of list) counts[c.status]++
  return { total: list.length, ...counts }
}

/**
 * Source pieces related to a THOTH catalogue entry — "derived" when the entry
 * was rebuilt with them as the reference, "equivalent" otherwise. Either way
 * no source code was copied (licence: independent rebuild).
 */
export function originsFor(kind: ThothItemKind, id: string): SourceOrigin[] {
  const out: SourceOrigin[] = []
  for (const cap of sourceCapabilities) {
    if (!cap.thoth?.some((t) => t.kind === kind && t.id === id)) continue
    for (const [source, piece] of Object.entries(cap.sources) as Array<[SourceId, NonNullable<SourceCapability['sources'][SourceId]>]>) {
      out.push({
        source,
        sourceName: piece.name,
        sourceRef: piece.ref,
        relation: cap.relation ?? 'equivalent',
        capabilityId: cap.id,
        strategy: cap.strategy,
        license: 'independent-rebuild',
      })
    }
  }
  return out
}

/** Which sources have an equivalent of a catalogue entry (for filters). */
export function sourcesFor(kind: ThothItemKind, id: string): Set<SourceId> {
  return new Set(originsFor(kind, id).map((o) => o.source))
}

/** Tally of entries per source, from each entry's set of sources. */
export function countBySource(sets: Array<Set<SourceId>>): Record<SourceId, number> {
  const counts: Record<SourceId, number> = { orthos: 0, '4selet-v2': 0, '4squad': 0 }
  for (const set of sets) for (const s of set) counts[s]++
  return counts
}

export const findCapability =(id: string) => sourceCapabilities.find((c) => c.id === id)
