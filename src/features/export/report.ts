/**
 * Results of scripts/check-exports.mjs, which builds and runs every export in
 * clean external projects (Vite + React + TypeScript + Tailwind 4, or a plain
 * HTML page) with headless Chrome. The JSON is committed with the code it
 * checked and loaded on demand by the export panels.
 */
import type { ResourceRef } from './types'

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
}

export const CHECK_ORDER: CheckId[] = ['files', 'imports', 'deps', 'classes', 'typecheck', 'build', 'transpile', 'isolation', 'render', 'console', 'interaction', 'a11y', 'responsive']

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
