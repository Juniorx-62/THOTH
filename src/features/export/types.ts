/**
 * Export model: how a catalogue item leaves THOTH as code that works in another
 * project. Built on demand from the definitions that already exist (component
 * files, Orthos UI detail, animation code, layout screens); nothing here is
 * typed by hand per item except the counterpart table (counterparts.ts).
 */

/** Code formats. "Prompt para IA" is a way of delivering either of them, not a format of its own. */
export type ExportFormat = 'react' | 'html'

export type ResourceKind = 'component' | 'kit' | 'animation' | 'layout'

export interface ResourceRef {
  kind: ResourceKind
  id: string
}

/**
 * How far the code is from working in another project.
 * - portable: copy and use, nothing else needed.
 * - portable-deps: works once the declared dependencies are installed or the listed files are added.
 * - adaptable: works, but something must be adapted (example photos, a token value, the markup).
 * - not-portable: depends on THOTH internals; there is no export.
 */
export type Portability = 'portable' | 'portable-deps' | 'adaptable' | 'not-portable'

export interface ExportFile {
  /** Path inside the exported project, from its root (src/components/button/Button.tsx, index.html…). */
  path: string
  code: string
  /** Tab label; defaults to the file name. */
  label?: string
  /**
   * - source / style / script / markup: part of the implementation.
   * - example: shows how to use it (not part of the component).
   * - project: scaffolding of the ready-to-run project (only in the .zip).
   */
  role: 'source' | 'style' | 'script' | 'markup' | 'example' | 'project'
  /** false: shown and copied, but left out of the .zip (snippets and alternatives of files it already has). */
  zip?: boolean
}

/** A binary file of the example (photo, video) fetched from THOTH when the .zip is built. */
export interface ExportAsset {
  /** Path inside the exported project. */
  path: string
  /** Where THOTH serves it (same origin). */
  url: string
}

export interface ExportDependency {
  name: string
  kind: 'npm' | 'tooling' | 'file' | 'font' | 'asset'
  version?: string
  /** Why it is needed, in plain words. */
  reason: string
  optional?: boolean
}

/**
 * How the code of one format relates to the piece (decisão 0027), said honestly in the panel and the report:
 * - native: written for this technology, including THOTH's hand ports.
 * - generated: derived from the same declarative source as the other format, equal by construction.
 * - wrapper: the same code mounted by another technology (Orthos UI inside React).
 * - counterpart: another catalogue item that implements the same pattern (the Orthos UI equivalent).
 * - static: structure and look in the initial state, without behaviour.
 * Coverage counts "complete HTML" (native, generated, counterpart) apart from "static HTML".
 */
export type Relation = 'native' | 'generated' | 'wrapper' | 'counterpart' | 'static'

export const RELATION_LABEL: Record<Relation, string> = {
  native: 'Nativo',
  generated: 'Gerado',
  wrapper: 'Invólucro',
  counterpart: 'Equivalente',
  static: 'Estático',
}

export const RELATION_HELP: Record<Relation, string> = {
  native: 'Escrito para esta tecnologia.',
  generated: 'Gerado da mesma fonte que a outra versão: o movimento e os tempos são iguais por construção.',
  wrapper: 'O mesmo código do Orthos UI, montado pelo React.',
  counterpart: 'Outra peça com o mesmo padrão e comportamento, com o visual dela: equivalente, não idêntica.',
  static: 'Só a estrutura e o visual no estado inicial: o comportamento (cliques, abrir e fechar, animações) não vem junto.',
}

export interface Counterpart {
  kind: ResourceKind
  id: string
  name: string
  href: string
}

export interface ExportImplementation {
  format: ExportFormat
  /** Stack shown next to the selector, e.g. "React 19 · TSX · Tailwind CSS 4". */
  stack: string
  /** How this code relates to the piece (decisão 0027): see `Relation`. */
  relation: Relation
  counterpart?: Counterpart
  /** What is the same and what differs. Always set for wrapper and counterpart. */
  equivalence?: string
  files: ExportFile[]
  assets: ExportAsset[]
  dependencies: ExportDependency[]
  /** Steps to use it in another project. */
  steps: string[]
  /** Commands to type, already joined (e.g. "npm install motion"). */
  install?: string
  portability: Portability
  /** Why it got that portability, and anything to adapt. */
  notes: string[]
  /** Folder name for the .zip and the validation project. */
  slug: string
}

export interface Unavailable {
  format: ExportFormat
  unavailable: true
  /** Short heading when "Sem implementação em …" is not the right words (a snippet is still code). */
  title?: string
  /** Why there is no implementation in this format. */
  reason: string
}

export type ExportResult = ExportImplementation | Unavailable

export const isAvailable = (r: ExportResult | undefined): r is ExportImplementation => !!r && !('unavailable' in r)

export interface ExportBundle {
  ref: ResourceRef
  name: string
  react: ExportResult
  html: ExportResult
}

export const PORTABILITY_LABEL: Record<Portability, string> = {
  portable: 'Portátil',
  'portable-deps': 'Portátil com dependências',
  adaptable: 'Adaptável',
  'not-portable': 'Não portátil',
}

export const PORTABILITY_HELP: Record<Portability, string> = {
  portable: 'Copie e use: não precisa de mais nada.',
  'portable-deps': 'Funciona depois de instalar as dependências listadas e incluir os arquivos que acompanham o código.',
  adaptable: 'Funciona, mas algo precisa ser adaptado (fotos de exemplo, valores de token ou a marcação).',
  'not-portable': 'Depende de partes internas do THOTH.',
}
