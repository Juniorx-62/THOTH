/**
 * Reference sources — the external projects THOTH studies (see
 * docs/reference-ecosystem). Everything here is declarative data: THOTH never
 * imports, reads or watches the source directories, so renaming, moving or
 * deleting them has no effect on the app.
 */

export type SourceId = 'orthos' | '4selet-v2' | '4squad'

/** A = adapt the original code · B = native rebuild · C = isolated embed · D = full-screen reference. */
export type IntegrationStrategy = 'A' | 'B' | 'C' | 'D'

export type LicenseStatus =
  /** The owner authorised copying this piece (recorded per item). */
  | 'owner-authorized'
  /** Rebuilt independently from the reference — no code copied. */
  | 'independent-rebuild'
  /** Third-party asset or code under its own licence. */
  | 'third-party'

export interface SourceCapture {
  /** Public path of the screenshot. */
  src: string
  title: string
}

export interface SourceProject {
  id: SourceId
  name: string
  kind: 'Component library' | 'SaaS product'
  summary: string
  /** Interface stack as found in the code (not as declared). */
  stack: string[]
  license: { label: string; detail: string }
  runnable: { static: boolean; detail: string }
  /** Where the reusable UI lives inside the source repo — informational only. */
  entryPoints: string[]
  strengths: string[]
  cautions: string[]
  /** Analysis document in this repository. */
  doc: string
  analyzedAt: string
  captures?: SourceCapture[]
}

export type CapabilityGroup =
  | 'foundations'
  | 'forms'
  | 'navigation'
  | 'overlays'
  | 'feedback'
  | 'data'
  | 'patterns'
  | 'motion'
  | 'utilities'

/**
 * How THOTH stands against a capability found in the sources:
 * covered (already equivalent) · enrich (exists, sources add variants) ·
 * gap (missing in THOTH) · excluded (domain-specific or not reusable).
 */
export type CoverageStatus = 'covered' | 'enrich' | 'gap' | 'excluded'

export type Priority = 'P1' | 'P2' | 'P3'

export type ThothItemKind = 'component' | 'animation' | 'layout' | 'guide'

export interface ThothItemRef {
  kind: ThothItemKind
  id: string
}

export interface SourcePiece {
  /** The piece's name in the source, as the source calls it. */
  name: string
  /** Path or locator inside the source repo — informational, never read. */
  ref?: string
}

/** One row of the consolidated inventory (docs/reference-ecosystem/component-inventory.md). */
export interface SourceCapability {
  id: string
  name: string
  group: CapabilityGroup
  kind: 'component' | 'pattern' | 'animation' | 'hook'
  status: CoverageStatus
  priority?: Priority
  strategy?: IntegrationStrategy
  /** Equivalent entries already in the THOTH catalogue. */
  thoth?: ThothItemRef[]
  /**
   * derived = the THOTH entry was rebuilt natively using these pieces as the
   * reference (no code copied); equivalent (default) = same role, built apart.
   */
  relation?: 'derived' | 'equivalent'
  /** Phase 2 batch that delivered the THOTH entry. */
  batch?: number
  sources: Partial<Record<SourceId, SourcePiece>>
  /** The source recommended as the main reference. */
  best?: SourceId
  /** What the sources would add, or why it is excluded. */
  note?: string
}

export type ScreenType =
  | 'Dashboard'
  | 'Management'
  | 'Users & permissions'
  | 'Workflow'
  | 'Settings'
  | 'Profile'
  | 'Detail'
  | 'Form'
  | 'Onboarding'
  | 'Auth'
  | 'Commerce'
  | 'Content'
  | 'States'

/** A full-screen reference sheet (strategy D). */
export interface SourceScreen {
  id: string
  source: SourceId
  title: string
  /** The screen's name in the source. */
  sourceTitle: string
  type: ScreenType
  ref: string
  patterns: string[]
  /** Closest layout already in THOTH. */
  thothLayout?: string
  capture?: SourceCapture
}

/** Link between a THOTH catalogue entry and a piece in a source project. */
export interface SourceOrigin {
  source: SourceId
  sourceName: string
  sourceRef?: string
  /** derived = rebuilt from this piece · equivalent = same role, built independently. */
  relation: 'derived' | 'equivalent'
  capabilityId: string
  strategy?: IntegrationStrategy
  license: LicenseStatus
}
