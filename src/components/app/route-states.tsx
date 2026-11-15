import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { Compass, RotateCcw, TriangleAlert } from 'lucide-react'
import { Button, EmptyState, Spinner, buttonClasses } from '~/components/ui'

export function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-lg items-center px-4">
      <EmptyState
        icon={<Compass />}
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

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter()
  const message = error instanceof Error ? error.message : String(error)
  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-lg items-center px-4">
      <EmptyState
        icon={<TriangleAlert className="text-error" />}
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
              leftIcon={<RotateCcw className="size-4" />}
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
