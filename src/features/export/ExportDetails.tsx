import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Alert02Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  FileCodeIcon,
  Image01Icon,
  MinusSignCircleIcon,
  PackageIcon,
  PaintBoardIcon,
  TestTube01Icon,
  TextFontIcon,
  Wrench01Icon,
} from '@hugeicons/core-free-icons'
import { SectionHeader } from '~/components/app/PageHeader'
import { Badge, Button, CopyButton, Skeleton } from '~/components/ui'
import { useSetting } from '~/data/stores/settings'
import { cn } from '~/lib/utils'
import { CHECK_LABEL, CHECK_ORDER, STATUS_LABEL, type FormatValidation } from './report'
import { PortabilityBadge } from './ExportPanel'
import { isAvailable, type ExportDependency, type ExportImplementation } from './types'
import type { ExportState } from './use-export'

const KIND_ICON = { npm: PackageIcon, tooling: Wrench01Icon, file: FileCodeIcon, font: TextFontIcon, asset: Image01Icon } as const
const TECH_LABEL = { react: 'React', html: 'HTML' } as const

function Dependency({ d }: { d: ExportDependency }) {
  const Icon = d.name.endsWith('.css') ? PaintBoardIcon : KIND_ICON[d.kind]
  return (
    // Two columns when wide: an odd last row takes the whole width instead of leaving a hole.
    <li className="flex items-start gap-3 bg-surface px-3 py-2.5 @3xl:last:odd:col-span-2">
      <HugeiconsIcon icon={Icon} className="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex flex-wrap items-baseline gap-x-2">
          {d.kind === 'npm' || d.kind === 'tooling' || d.kind === 'font' ? (
            <a href={`https://www.npmjs.com/package/${d.name}`} target="_blank" rel="noreferrer" className="inline-flex min-h-6 items-center font-mono text-sm text-fg hover:text-primary-emphasis hover:underline">
              {d.name}
            </a>
          ) : (
            <span className="font-mono text-sm text-fg">{d.name}</span>
          )}
          {d.version && <span className="font-mono text-xs text-fg-subtle">{d.version}</span>}
          {d.optional && <Badge>opcional</Badge>}
          {d.kind === 'file' && <Badge>incluído</Badge>}
        </div>
        <span className="text-xs text-fg-subtle">{d.reason}</span>
      </div>
    </li>
  )
}

function ValidationCard({ v, caption }: { v: FormatValidation; caption: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge tone={v.status === 'fail' ? 'error' : 'success'}>{STATUS_LABEL[v.status]}</Badge>
        <span className="text-xs text-fg-subtle">{caption}</span>
      </div>
      <ul className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
        {CHECK_ORDER.filter((c) => v.checks[c]).map((c) => {
          const r = v.checks[c]!
          const icon = r.ok === null ? MinusSignCircleIcon : r.ok ? CheckmarkCircle02Icon : CancelCircleIcon
          return (
            <li key={c} className="flex items-start gap-2 text-xs">
              <HugeiconsIcon icon={icon} className={cn('mt-px size-3.5 shrink-0', r.ok === null ? 'text-fg-subtle' : r.ok ? 'text-success' : 'text-error')} aria-hidden />
              <span className="text-fg-muted">
                <span className="sr-only">{r.ok === null ? 'Não se aplica: ' : r.ok ? 'Passou: ' : 'Falhou: '}</span>
                {CHECK_LABEL[c]}
                {r.detail && <span className="text-fg-subtle"> · {r.detail}</span>}
              </span>
            </li>
          )
        })}
      </ul>
      {v.issues.length > 0 && (
        <ul className="flex flex-col gap-2 border-t border-border pt-3">
          {v.issues.map((i, n) => (
            <li key={`${i.check}-${n}`} className="flex gap-2 text-xs">
              <HugeiconsIcon icon={Alert02Icon} className="mt-px size-3.5 shrink-0 text-warning" aria-hidden />
              <span className="min-w-0 text-fg-muted [overflow-wrap:anywhere]">
                <strong className="font-medium text-fg">{CHECK_LABEL[i.check]}: </strong>
                {i.message}
                {i.fix && <span className="block text-fg-subtle">Como resolver: {i.fix}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Runs the export in a clean sandbox in this browser (no THOTH styles, strict imports). */
function LiveCheck({ impl }: { impl: ExportImplementation }) {
  const [step, setStep] = useState<string | null>(null)
  const [result, setResult] = useState<FormatValidation | null>(null)
  const [error, setError] = useState<string | null>(null)
  const run = async () => {
    setResult(null)
    setError(null)
    setStep('Preparando')
    try {
      const { checkInBrowser } = await import('./check')
      setResult(await checkInBrowser(impl, setStep))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setStep(null)
    }
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="secondary" leftIcon={<HugeiconsIcon icon={TestTube01Icon} aria-hidden />} onClick={run} loading={!!step}>
          Validar agora neste navegador
        </Button>
        <span className="text-xs text-fg-subtle" aria-live="polite">
          {step ? `${step}…` : impl.format === 'react' ? 'Roda o projeto exportado num ambiente isolado, sem nada do THOTH. Precisa de internet (pacotes do npm).' : 'Roda a página exportada num ambiente isolado, sem nada do THOTH.'}
        </span>
      </div>
      {error && <p className="text-xs text-error">Não foi possível validar: {error}</p>}
      {result && <ValidationCard v={result} caption="Agora, neste navegador: só os arquivos exportados, imports pelo caminho real e só os pacotes declarados." />}
    </div>
  )
}

/**
 * "Usar em outro projeto": what the code in the selected technology needs,
 * how to set it up, what to adapt and how it did in the automated validation.
 *
 * Sized by its own width (a container): across a page, the dependencies take
 * two columns and the steps sit beside the validation, so neither side is left
 * empty; in a narrow column or on a phone it reads top to bottom.
 */
export function ExportDetails({ state, stepsHref }: { state: ExportState; /** Where the page's own step-by-step is (components in React): one list per page, not two. */ stepsHref?: string }) {
  const impl = state.bundle?.[state.tech]
  const explain = useSetting('explanations')
  const v = state.validation
  const when = v?.validatedAt ?? state.report?.generatedAt
  const date = when ? new Date(when).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : null

  return (
    <section aria-labelledby="usar-fora-h" id="usar-fora" className="@container min-w-0 scroll-mt-24">
      <SectionHeader id="usar-fora-h" title={`Usar em outro projeto · ${TECH_LABEL[state.tech]}`} action={isAvailable(impl) ? <PortabilityBadge value={impl.portability} /> : undefined} />
      {!state.bundle ? (
        <div className="flex flex-col gap-2" role="status" aria-label="Carregando as instruções">
          <Skeleton height={44} />
          <Skeleton height={44} />
        </div>
      ) : !isAvailable(impl) ? (
        <p className="rounded-lg border border-border bg-background-subtle px-3 py-2.5 text-sm text-fg-muted">{impl?.reason}</p>
      ) : (
        <div className="flex flex-col gap-6">
          {/* The beginner's way in: whoever lands here without a project, or building with an AI, finds the path. */}
          {explain && (
            <p className="text-sm text-fg-muted">
              Primeira vez levando uma peça para um projeto?{' '}
              <Link to="/guides/$guideId" params={{ guideId: 'use-in-project' }} className="text-primary-emphasis underline underline-offset-2">
                Veja o passo a passo
              </Link>{' '}
              para site em HTML, projeto em React ou para começar do zero, com o .zip pronto para rodar ou com uma IA.
            </p>
          )}
          {impl.equivalence && <p className="rounded-lg border border-border bg-background-subtle px-3 py-2.5 text-sm text-fg-muted">{impl.equivalence}</p>}

          <div className="flex flex-col gap-2">
            <h3 className="inscription text-fg-subtle">Dependências</h3>
            {/* The 1 px gaps over the border colour draw the lines between rows and columns. */}
            <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border @3xl:grid-cols-2">
              {impl.dependencies.map((d) => (
                <Dependency key={d.name} d={d} />
              ))}
            </ul>
            {impl.install && (
              <div className="flex items-center gap-2 rounded-lg border border-border bg-background-subtle py-1 pr-1 pl-3">
                <code className="min-w-0 flex-1 truncate font-mono text-xs text-fg-muted">{impl.install}</code>
                <CopyButton size="sm" value={impl.install} label="Copiar o comando de instalação" />
              </div>
            )}
          </div>

          <div className="grid gap-6 @3xl:grid-cols-2 @3xl:gap-x-8">
            <div className="flex min-w-0 flex-col gap-6">
              <div className="flex flex-col gap-2">
                <h3 className="inscription text-fg-subtle">Passo a passo</h3>
                {stepsHref && state.tech === 'react' ? (
                  <p className="text-sm text-fg-muted">
                    Instalar, copiar mantendo as pastas, importar e usar, com o código de cada passo:{' '}
                    <a href={stepsHref} className="text-primary-emphasis underline underline-offset-2">
                      veja o Passo a passo
                    </a>
                    .
                  </p>
                ) : (
                  <ol className="flex min-w-0 list-decimal flex-col gap-1.5 pl-5 text-sm [overflow-wrap:anywhere] text-fg-muted marker:text-fg-subtle">
                    {impl.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                )}
              </div>

              {impl.notes.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h3 className="inscription text-fg-subtle">Observações e limitações</h3>
                  <ul className="flex flex-col gap-1.5">
                    {impl.notes.map((n) => (
                      <li key={n} className="flex gap-2.5 text-sm text-fg-muted">
                        <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-primary-emphasis" />
                        {n}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <h3 className="inscription text-fg-subtle">Validação fora do THOTH</h3>
              {v && state.freshness === 'stale' && (
                <p className="flex gap-2 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2.5 text-sm text-fg-muted" role="status">
                  <HugeiconsIcon icon={Alert02Icon} className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                  <span>
                    O código mudou depois desta validação. A nova roda sozinha depois da publicação; para conferir agora, use <strong className="font-medium text-fg">Validar agora</strong>, logo abaixo.
                  </span>
                </p>
              )}
              {v ? (
                <ValidationCard
                  v={v}
                  caption={`Validação automática: projeto ${state.tech === 'react' ? 'React limpo (Vite + TypeScript)' : 'HTML sem frameworks'}, só com as dependências declaradas${date ? `, em ${date}` : ''}.`}
                />
              ) : (
                <p className="rounded-lg border border-border bg-background-subtle px-3 py-2.5 text-sm text-fg-muted">
                  Ainda sem resultado da validação automática. Ela roda com <code className="font-mono text-xs">node scripts/check-exports.mjs</code>: cria um projeto limpo, instala só as
                  dependências declaradas, compila, executa no Chrome e confere console, acessibilidade básica e a largura de 375 px.
                </p>
              )}
              <LiveCheck key={`${impl.slug}-${state.tech}`} impl={impl} />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
