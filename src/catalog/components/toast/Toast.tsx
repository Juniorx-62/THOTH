import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type ToastVariant = 'neutral' | 'success' | 'error' | 'warning' | 'info'
export type ToastPosition = 'bottom-right' | 'bottom-center' | 'top-right' | 'top-center'

export interface ToastOptions {
  title: string
  description?: string
  variant?: ToastVariant
  /** ms; 0 keeps the toast until dismissed. */
  duration?: number
  action?: { label: string; onClick: () => void }
}

interface ToastItem extends Required<Pick<ToastOptions, 'title' | 'variant' | 'duration'>> {
  id: number
  description?: string
  action?: ToastOptions['action']
}

interface ToastApi {
  toast: (options: ToastOptions) => number
  dismiss: (id: number) => void
}

const ToastContext = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}

const icons: Record<ToastVariant, ReactNode> = {
  neutral: null,
  success: <CircleCheck className="text-success" aria-hidden />,
  error: <CircleAlert className="text-error" aria-hidden />,
  warning: <TriangleAlert className="text-warning" aria-hidden />,
  info: <Info className="text-info" aria-hidden />,
}

const positions: Record<ToastPosition, string> = {
  'bottom-right': 'bottom-4 right-4 items-end',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2 items-center',
  'top-right': 'top-4 right-4 items-end',
  'top-center': 'top-4 left-1/2 -translate-x-1/2 items-center',
}

export interface ToastProviderProps {
  children: ReactNode
  position?: ToastPosition
  /** Maximum visible toasts; older ones are dropped. */
  limit?: number
}

/**
 * Toast system. The region is a manual popover so it renders in the top
 * layer — above open modal dialogs. Hovering pauses auto-dismiss.
 */
export function ToastProvider({ children, position = 'bottom-right', limit = 4 }: ToastProviderProps) {
  const [items, setItems] = useState<ToastItem[]>([])
  const seq = useRef(0)
  const regionRef = useRef<HTMLOListElement>(null)

  const dismiss = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), [])

  const toast = useCallback(
    (o: ToastOptions) => {
      const id = ++seq.current
      const item: ToastItem = {
        id,
        title: o.title,
        description: o.description,
        variant: o.variant ?? 'neutral',
        duration: o.duration ?? (o.variant === 'error' ? 7000 : 4000),
        action: o.action,
      }
      setItems((all) => [...all, item].slice(-limit))
      return id
    },
    [limit],
  )

  // Re-show the popover on every change so it stays above later top-layer elements.
  useEffect(() => {
    const el = regionRef.current as (HTMLOListElement & { showPopover?: () => void; hidePopover?: () => void }) | null
    if (!el?.showPopover) return
    try {
      if (el.matches(':popover-open')) el.hidePopover?.()
      el.showPopover()
    } catch {
      /* popover API unsupported — region stays a fixed element */
    }
  }, [items])

  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss])
  const fromTop = position.startsWith('top')

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ol
        ref={regionRef}
        popover="manual"
        aria-label="Notifications"
        className={cx(
          'pointer-events-none fixed m-0 flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2 overflow-visible border-0 bg-transparent p-0',
          positions[position],
          fromTop && 'flex-col-reverse',
        )}
      >
        <AnimatePresence initial={false}>
          {items.map((t) => (
            <ToastCard key={t.id} item={t} onDismiss={() => dismiss(t.id)} fromTop={fromTop} />
          ))}
        </AnimatePresence>
      </ol>
    </ToastContext.Provider>
  )
}

function ToastCard({ item, onDismiss, fromTop }: { item: ToastItem; onDismiss: () => void; fromTop: boolean }) {
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (!item.duration || paused) return
    const t = setTimeout(onDismiss, item.duration)
    return () => clearTimeout(t)
  }, [item.duration, paused, onDismiss])

  return (
    <motion.li
      layout
      role={item.variant === 'error' ? 'alert' : 'status'}
      aria-live={item.variant === 'error' ? 'assertive' : 'polite'}
      initial={{ opacity: 0, y: fromTop ? -12 : 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
      transition={{ type: 'spring', bounce: 0.1, duration: 0.4 }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="surface-overlay pointer-events-auto flex w-full items-start gap-3 rounded-lg py-3 pr-2.5 pl-3.5"
    >
      {icons[item.variant] && <span className="mt-0.5 [&_svg]:size-4">{icons[item.variant]}</span>}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-sm font-medium text-fg">{item.title}</p>
        {item.description && <p className="text-xs text-fg-muted">{item.description}</p>}
      </div>
      {item.action && (
        <button
          type="button"
          onClick={() => {
            item.action?.onClick()
            onDismiss()
          }}
          className="h-7 shrink-0 rounded-md border border-border bg-secondary px-2 text-xs font-medium text-fg hover:bg-secondary-hover focus-visible:outline-2 focus-visible:outline-ring"
        >
          {item.action.label}
        </button>
      )}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="grid size-6 shrink-0 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
      >
        <X className="size-3.5" aria-hidden />
      </button>
    </motion.li>
  )
}
