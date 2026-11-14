import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { Compass, RotateCcw, TriangleAlert } from 'lucide-react'
import { Button, EmptyState, Spinner, buttonClasses } from '~/components/ui'

export function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-lg items-center px-4">
      <EmptyState
        icon={<Compass />}
        title="This page isn't in the library"
        description="The address may be mistyped, or the item was renamed. Search with ⌘K or go back to the dashboard."
        actions={
          <Link to="/" className={buttonClasses('secondary', 'md')}>
            Back to dashboard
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
        title="Something broke while rendering this page"
        description={
          <>
            <span className="mb-2 block">Your data is safe — it lives in local storage and was not touched.</span>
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
              Try again
            </Button>
            <Link to="/" className={buttonClasses('ghost', 'md')}>
              Dashboard
            </Link>
          </>
        }
      />
    </div>
  )
}

/** Full-area loader used while lazy routes (code editor) load. */
export function PageLoader({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-[50dvh] flex-col items-center justify-center gap-3 text-fg-subtle">
      <Spinner variant="stylus" size="lg" label={label} />
      <span className="inscription">{label}</span>
    </div>
  )
}
