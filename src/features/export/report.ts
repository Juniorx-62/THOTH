/**
 * Results of scripts/check-exports.mjs, which builds and runs every export in
 * clean external projects (Vite + React + TypeScript + Tailwind 4, or a plain
 * HTML page) with headless Chrome. The JSON is committed with the code it
 * checked and loaded on demand by the export panels.
 */
import type { Relation, ResourceRef } from './types'

export type CheckId =
  | 'files'
  | 'imports'
  | 'deps'
  | 'classes'
  | 'typecheck'
  | 'build'
  | 'transpile'
  | 'render'
  | 'console'
  | 'a11y'
  | 'responsive'
  | 'interaction'
  | 'isolation'
  | 'reducedMotion'

export interface CheckResult {
  /** null: does not apply to this export. */
  ok: boolean | null
  detail?: string
}

export interface ValidationIssue {
  check: CheckId
  message: string
  fix?: string
}

export interface FormatValidation {
  /** pass: works as is; pass-deps: works with the declared dependencies; fail: a check failed. */
  status: 'pass' | 'pass-deps' | 'fail'
  checks: Partial<Record<CheckId, CheckResult>>
  issues: ValidationIssue[]
  /** exportFingerprint (fingerprint.ts) of the code that was validated; absent in results older than it. */
  hash?: string
  /** When this export was validated (ISO date). */
  validatedAt?: string
  /** How the validated code relates to the piece (decisão 0027); absent in results older than it. */
  relation?: Relation
}

/**
 * Whether a stored result still describes the code on the page:
 * - fresh: same fingerprint;
 * - stale: the code changed after the validation (it runs again by itself after the push);
 * - unknown: no result, a result older than fingerprints, or code still loading.
 */
export type Freshness = 'fresh' | 'stale' | 'unknown'

export function freshness(v: FormatValidation | undefined, current: string | null | undefined): Freshness {
  if (!v?.hash || !current) return 'unknown'
  return v.hash === current ? 'fresh' : 'stale'
}

export interface ValidationReport {
  generatedAt: string | null
  environment?: Record<string, string>
  results: Record<string, { react?: FormatValidation; html?: FormatValidation }>
}

export const CHECK_LABEL: Record<CheckId, string> = {
  files: 'Arquivos completos',
  imports: 'Imports resolvidos',
  deps: 'Só dependências declaradas',
  classes: 'Classes CSS geradas',
  typecheck: 'Compilação (TypeScript)',
  build: 'Build (Vite)',
  transpile: 'Transpilação no navegador (sem checar tipos)',
  render: 'Renderiza',
  console: 'Console sem erros',
  a11y: 'Acessibilidade básica',
  responsive: 'Sem rolagem lateral em 375 px',
  interaction: 'Interação sem erros',
  isolation: 'Sem React e sem recursos externos',
  reducedMotion: 'Parada com movimento reduzido',
}

export const CHECK_ORDER: CheckId[] = ['files', 'imports', 'deps', 'classes', 'typecheck', 'build', 'transpile', 'isolation', 'render', 'console', 'interaction', 'a11y', 'responsive', 'reducedMotion']

export const STATUS_LABEL: Record<FormatValidation['status'], string> = {
  pass: 'Aprovado',
  'pass-deps': 'Aprovado com dependências',
  fail: 'Com problemas',
}

export const reportKey = (ref: ResourceRef) => `${ref.kind}:${ref.id}`

let loading: Promise<ValidationReport> | undefined

/** The committed report (loaded once, on demand). */
export function loadReport(): Promise<ValidationReport> {
  loading ??= import('./report.json').then((m) => m.default as ValidationReport).catch(() => ({ generatedAt: null, results: {} }))
  return loading
}
