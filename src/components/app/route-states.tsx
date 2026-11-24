import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { useEffect } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, ArrowDown01Icon, CompassIcon, Home01Icon, RefreshIcon, UndoIcon } from '@hugeicons/core-free-icons'
import { Button, CopyButton, EmptyState, Spinner, buttonClasses } from '~/components/ui'

export function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-lg items-center px-4">
      <EmptyState
        variant="page"
        icon={<HugeiconsIcon icon={CompassIcon} aria-hidden />}
        title="Página não encontrada"
        description="O endereço pode ter sido digitado errado, ou o item mudou de nome. Procure pelo nome na busca (Ctrl K, ou ⌘K no Mac) ou volte para o Início."
        actions={
          <Link to="/" className={buttonClasses('secondary', 'md')}>
            Voltar para o Início
          </Link>
        }
      />
    </div>
  )
}

/**
 * A file of the site that no longer exists on the server: THOTH was deployed
 * again while this tab stayed open, and the old page asked for an old file.
 */
export const isStaleChunkError = (message: string) =>
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i.test(message)

const RELOADED_AT = 'thoth:reloaded-for-update'

/** Reloads once to pick up the new files. Never twice in a minute, so a real outage cannot loop. */
export function reloadForUpdate(): boolean {
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOADED_AT) ?? 0) < 60_000) return false
    sessionStorage.setItem(RELOADED_AT, String(Date.now()))
  } catch {
    return false
  }
  window.location.reload()
  return true
}

let listening = false

/** Vite reports a failed lazy file with this event: reload instead of showing an error. */
export function reloadOnStaleChunks() {
  if (listening || typeof window === 'undefined') return
  listening = true
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadForUpdate()) event.preventDefault()
  })
}

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter()
  const message = error instanceof Error ? error.message : String(error)
  const stale = isStaleChunkError(message)
  useEffect(() => {
    if (stale) reloadForUpdate()
  }, [stale])
  if (stale) {
    return (
      <div className="mx-auto flex min-h-[60dvh] max-w-lg items-center px-4">
        <EmptyState
          variant="page"
          icon={<HugeiconsIcon icon={Alert02Icon} aria-hidden className="text-warning" />}
          title="O THOTH foi atualizado"
          description="Esta aba foi aberta antes da atualização e uma parte da página não pôde ser carregada. Recarregue a página para continuar. Seus dados estão guardados neste navegador e não foram afetados."
          actions={
            <>
              <Button variant="secondary" leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden className="size-4" />} onClick={() => window.location.reload()}>
                Recarregar a página
              </Button>
              <Link to="/" reloadDocument className={buttonClasses('ghost', 'md')}>
                Voltar para o Início
              </Link>
            </>
          }
        />
      </div>
    )
  }
  const where = typeof window === 'undefined' ? router.state.location.href : window.location.href
  // First lines of the stack: enough to say where it broke without filling the screen.
  const stack = error instanceof Error && error.stack ? error.stack.split('\n').slice(0, 8).join('\n') : ''
  const report = [`Página: ${where}`, `Erro: ${message}`, stack && `\n${stack}`].filter(Boolean).join('\n')
  return (
    <div className="mx-auto flex min-h-[60dvh] w-full max-w-xl items-center px-4 py-10">
      <section aria-labelledby="route-error-title" className="flex w-full flex-col gap-6 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-xl bg-error/12 text-error ring-1 ring-error/25">
            <HugeiconsIcon icon={Alert02Icon} className="size-6" />
          </span>
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 id="route-error-title" className="text-xl font-semibold tracking-tight text-balance text-fg">
              Algo deu errado ao abrir esta página
            </h1>
            <p className="text-base text-fg-muted">
              A página não carregou como deveria. Seus dados estão seguros: ficam guardados neste navegador e não foram afetados.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden className="size-4" />}
            onClick={() => {
              reset()
              void router.invalidate()
            }}
          >
            Tentar de novo
          </Button>
          <Button variant="secondary" leftIcon={<HugeiconsIcon icon={RefreshIcon} aria-hidden className="size-4" />} onClick={() => window.location.reload()}>
            Recarregar a página
          </Button>
          <Link to="/" className={buttonClasses('ghost', 'md')}>
            <HugeiconsIcon icon={Home01Icon} aria-hidden className="size-4" />
            Voltar para o Início
          </Link>
        </div>

        <details className="group rounded-xl border border-border bg-background-subtle">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium text-fg outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
            Detalhes técnicos
            <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className="size-4 text-fg-subtle transition-transform group-open:rotate-180" />
          </summary>
          <div className="flex flex-col gap-3 border-t border-border p-4">
            <dl className="m-0 flex flex-col gap-2 text-sm">
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-fg-subtle">Página</dt>
                <dd className="m-0 font-mono text-xs break-all text-fg-muted">{where}</dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-fg-subtle">O que o navegador disse</dt>
                <dd className="m-0 font-mono text-xs break-words text-error">{message}</dd>
              </div>
            </dl>
            {stack && (
              <pre className="m-0 max-h-40 overflow-auto rounded-lg border border-border bg-background p-3 font-mono text-2xs leading-relaxed whitespace-pre-wrap text-fg-subtle">{stack}</pre>
            )}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-fg-subtle">Se o erro continuar, copie e envie estes detalhes.</span>
              <CopyButton value={report} label="Copiar detalhes" showLabel size="sm" variant="secondary" />
            </div>
          </div>
        </details>
      </section>
    </div>
  )
}

/** Full-area loader used while lazy routes (code editor) load. */
export function PageLoader({ label = 'Carregando' }: { label?: string }) {
  return (
    <div className="flex min-h-[50dvh] flex-col items-center justify-center gap-3 text-fg-subtle">
      <Spinner variant="stylus" size="lg" label={label} />
      <span className="inscription">{label}</span>
    </div>
  )
}
