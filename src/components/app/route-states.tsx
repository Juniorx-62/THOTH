import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { useEffect } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, CompassIcon, UndoIcon } from '@hugeicons/core-free-icons'
import { Button, EmptyState, Spinner, buttonClasses } from '~/components/ui'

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
  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-lg items-center px-4">
      <EmptyState
        variant="page"
        icon={<HugeiconsIcon icon={Alert02Icon} aria-hidden className="text-error" />}
        title="Algo deu errado ao abrir esta página"
        description={
          <>
            <span className="mb-2 block">
              Seus dados estão seguros: eles ficam guardados neste navegador e não foram afetados. Clique em Tentar de novo ou volte para o Início.
            </span>
            <code className="block rounded-md border border-border bg-background-subtle px-2 py-1.5 text-left font-mono text-xs break-words text-error">
              {message}
            </code>
          </>
        }
        actions={
          <>
            <Button
              variant="secondary"
              leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden className="size-4" />}
              onClick={() => {
                reset()
                void router.invalidate()
              }}
            >
              Tentar de novo
            </Button>
            <Link to="/" className={buttonClasses('ghost', 'md')}>
              Voltar para o Início
            </Link>
          </>
        }
      />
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
