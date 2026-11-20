import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon } from '@hugeicons/core-free-icons'
import { Dialog } from '../dialog/Dialog'
import { Button } from '../button/Button'

export interface ConfirmOptions {
  title: ReactNode
  /** What happens if they confirm — say it plainly. */
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  /** Destructive actions get a red confirm button and focus starts on Cancel. */
  tone?: 'default' | 'danger'
  /** Require typing this text before the confirm button works (e.g. a project name). */
  confirmText?: string
  /**
   * Runs on confirm with the dialog still open and the button busy. Throwing
   * keeps the dialog open and shows the error message inside it.
   */
  onConfirm?: () => Promise<void> | void
}

export interface AlertOptions {
  title: ReactNode
  description?: ReactNode
  okLabel?: string
}

type Request =
  | ({ kind: 'confirm'; resolve: (ok: boolean) => void } & ConfirmOptions)
  | ({ kind: 'alert'; resolve: (ok: boolean) => void } & AlertOptions)

interface ConfirmApi {
  confirm: (options: ConfirmOptions) => Promise<boolean>
  alert: (options: AlertOptions) => Promise<void>
}

const ConfirmContext = createContext<ConfirmApi | null>(null)

/** `const { confirm, alert } = useConfirm()` — inside a <ConfirmProvider>. */
export function useConfirm(): ConfirmApi {
  const api = useContext(ConfirmContext)
  if (!api) throw new Error('useConfirm() precisa ser usado dentro de <ConfirmProvider>.')
  return api
}

/**
 * Promise-based confirm and alert dialogs: `if (await confirm({...}))`.
 * One request at a time; a new one replaces any that is still open.
 */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const settled = useRef(false)

  const start = useCallback((next: Request) => {
    setRequest((prev) => {
      if (prev && !settled.current) prev.resolve(false)
      return next
    })
    settled.current = false
    setBusy(false)
    setError(null)
    setTyped('')
    setOpen(true)
  }, [])

  const api = useRef<ConfirmApi>({
    confirm: (options) => new Promise<boolean>((resolve) => start({ kind: 'confirm', resolve, ...options })),
    alert: (options) => new Promise<void>((resolve) => start({ kind: 'alert', resolve: () => resolve(), ...options })),
  }).current

  const finish = (ok: boolean) => {
    if (!request || settled.current) return
    settled.current = true
    request.resolve(ok)
    setOpen(false)
  }

  const confirmRequest = request?.kind === 'confirm' ? request : null
  const locked = !!confirmRequest?.confirmText && typed.trim() !== confirmRequest.confirmText
  const danger = confirmRequest?.tone === 'danger'

  const onConfirm = async () => {
    if (!confirmRequest || locked || busy) return
    if (!confirmRequest.onConfirm) return finish(true)
    setBusy(true)
    setError(null)
    try {
      await confirmRequest.onConfirm()
      finish(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Algo deu errado. Tente de novo.')
      setBusy(false)
    }
  }

  return (
    <ConfirmContext.Provider value={api}>
      {children}
      <Dialog
        open={open}
        // Escape, the backdrop and the close button cancel, except while the
        // action is running: then they nudge the panel (busy).
        onOpenChange={(o) => !o && !busy && finish(false)}
        busy={busy}
        role="alertdialog"
        title={
          <span className="flex items-center gap-2">
            {danger && <HugeiconsIcon icon={Alert02Icon} className="size-4 shrink-0 text-error" aria-hidden />}
            {request?.title}
          </span>
        }
        description={request?.description}
        size="sm"
        footer={
          request?.kind === 'alert' ? (
            <Button data-autofocus onClick={() => finish(true)}>
              {request.okLabel ?? 'OK'}
            </Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => finish(false)} disabledReason={busy ? 'Aguarde a ação terminar.' : undefined} data-autofocus={danger ? true : undefined}>
                {confirmRequest?.cancelLabel ?? 'Cancelar'}
              </Button>
              <Button
                variant={danger ? 'destructive' : 'primary'}
                onClick={onConfirm}
                loading={busy}
                aria-disabled={locked || undefined}
                className={locked ? 'opacity-50' : undefined}
                data-autofocus={!danger && !confirmRequest?.confirmText ? true : undefined}
              >
                {confirmRequest?.confirmLabel ?? 'Confirmar'}
              </Button>
            </>
          )
        }
      >
        {(confirmRequest?.confirmText || error) && (
          <div className="flex flex-col gap-3">
            {confirmRequest?.confirmText && (
              <label className="flex flex-col gap-1.5 text-sm text-fg-muted">
                <span>
                  Digite <strong className="font-mono font-medium text-fg">{confirmRequest.confirmText}</strong> para confirmar
                </span>
                <input
                  data-autofocus
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && onConfirm()}
                  autoComplete="off"
                  spellCheck={false}
                  className="h-control-md rounded-md border border-border-strong bg-background px-3 font-mono text-sm text-fg outline-none pointer-coarse:text-base focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                />
              </label>
            )}
            {error && (
              <p role="alert" className="rounded-md border border-error/30 bg-error/8 px-3 py-2 text-sm text-error">
                {error}
              </p>
            )}
          </div>
        )}
      </Dialog>
    </ConfirmContext.Provider>
  )
}
