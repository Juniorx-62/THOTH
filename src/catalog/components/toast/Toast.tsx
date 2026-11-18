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
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, AlertCircleIcon, Cancel01Icon, CheckmarkCircle02Icon, InformationCircleIcon, LoaderCircleIcon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type ToastVariant = 'neutral' | 'success' | 'error' | 'warning' | 'info' | 'loading'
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
  /** Bumps on update so the auto-dismiss timer restarts. */
  version: number
  description?: string
  action?: ToastOptions['action']
}

export interface PromiseMessages<T> {
  loading: string | Omit<ToastOptions, 'variant'>
  success: string | ((value: T) => string | Omit<ToastOptions, 'variant'>)
  error: string | ((error: unknown) => string | Omit<ToastOptions, 'variant'>)
}

interface ToastApi {
  toast: (options: ToastOptions) => number
  /** Change a toast in place (title, variant, duration…) — its timer restarts. */
  update: (id: number, options: Partial<ToastOptions>) => void
  dismiss: (id: number) => void
  /**
   * One toast that follows a promise: a spinner while pending, then success
   * or error in the same place. Returns the original promise.
   */
  promise: <T>(promise: Promise<T>, messages: PromiseMessages<T>) => Promise<T>
}

const asOptions = (m: string | Omit<ToastOptions, 'variant'>) => (typeof m === 'string' ? { title: m } : m)

const ToastContext = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast precisa ser usado dentro de <ToastProvider>')
  return ctx
}

const icons: Record<ToastVariant, ReactNode> = {
  neutral: null,
  loading: <HugeiconsIcon icon={LoaderCircleIcon} className="animate-spin text-fg-muted" aria-hidden />,
  success: <HugeiconsIcon icon={CheckmarkCircle02Icon} className="text-success" aria-hidden />,
  error: <HugeiconsIcon icon={AlertCircleIcon} className="text-error" aria-hidden />,
  warning: <HugeiconsIcon icon={Alert02Icon} className="text-warning" aria-hidden />,
  info: <HugeiconsIcon icon={InformationCircleIcon} className="text-info" aria-hidden />,
}

/* The region is a [popover]; the UA stylesheet gives popovers `inset: 0`,
   so the unused sides must be reset or top/left win and every toast lands
   in the top-left corner. */
const positions: Record<ToastPosition, string> = {
  'bottom-right': 'inset-auto bottom-4 right-4 items-end',
  'bottom-center': 'inset-auto bottom-4 left-1/2 -translate-x-1/2 items-center',
  'top-right': 'inset-auto top-4 right-4 items-end',
  'top-center': 'inset-auto top-4 left-1/2 -translate-x-1/2 items-center',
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
  const regionRef = useRef<HTMLElement>(null)

  const dismiss = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), [])

  const toast = useCallback(
    (o: ToastOptions) => {
      const id = ++seq.current
      const item: ToastItem = {
        id,
        version: 0,
        title: o.title,
        description: o.description,
        variant: o.variant ?? 'neutral',
        duration: o.duration ?? (o.variant === 'loading' ? 0 : o.variant === 'error' ? 7000 : 4000),
        action: o.action,
      }
      setItems((all) => [...all, item].slice(-limit))
      return id
    },
    [limit],
  )

  // Re-show the popover on every change so it stays above later top-layer elements.
  useEffect(() => {
    const el = regionRef.current as (HTMLElement & { showPopover?: () => void; hidePopover?: () => void }) | null
    if (!el?.showPopover) return
    try {
      if (el.matches(':popover-open')) el.hidePopover?.()
      el.showPopover()
    } catch {
      /* popover API unsupported — region stays a fixed element */
    }
  }, [items])

  const update = useCallback((id: number, o: Partial<ToastOptions>) => {
    setItems((all) =>
      all.map((t) => {
        if (t.id !== id) return t
        const variant = o.variant ?? t.variant
        const duration = o.duration ?? (o.variant && o.variant !== t.variant ? (variant === 'error' ? 7000 : variant === 'loading' ? 0 : 4000) : t.duration)
        return { ...t, ...o, variant, duration, version: t.version + 1 }
      }),
    )
  }, [])

  const promise = useCallback(
    <T,>(p: Promise<T>, m: PromiseMessages<T>) => {
      const id = toast({ ...asOptions(m.loading), variant: 'loading' })
      p.then(
        (value) => update(id, { ...asOptions(typeof m.success === 'function' ? m.success(value) : m.success), variant: 'success' }),
        (error) => update(id, { ...asOptions(typeof m.error === 'function' ? m.error(error) : m.error), variant: 'error' }),
      )
      return p
    },
    [toast, update],
  )

  const api = useMemo(() => ({ toast, update, dismiss, promise }), [toast, update, dismiss, promise])
  const fromTop = position.startsWith('top')

  return (
    <ToastContext.Provider value={api}>
      {children}
      <section
        ref={regionRef}
        popover="manual"
        aria-label="Avisos"
        className={cx(
          'pointer-events-none fixed m-0 flex w-[min(380px,calc(100vw-2rem))] flex-col overflow-visible border-0 bg-transparent p-0',
          positions[position],
        )}
      >
        <ol className={cx('m-0 flex w-full list-none flex-col gap-2 p-0', position.endsWith('right') ? 'items-end' : 'items-center', fromTop && 'flex-col-reverse')}>
          <AnimatePresence initial={false}>
            {items.map((t) => (
              <ToastCard key={t.id} item={t} onDismiss={() => dismiss(t.id)} fromTop={fromTop} />
            ))}
          </AnimatePresence>
        </ol>
      </section>
    </ToastContext.Provider>
  )
}

function ToastCard({ item, onDismiss, fromTop }: { item: ToastItem; onDismiss: () => void; fromTop: boolean }) {
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (!item.duration || paused) return
    const t = setTimeout(onDismiss, item.duration)
    return () => clearTimeout(t)
  }, [item.duration, item.version, paused, onDismiss])

  return (
    <motion.li
      layout
      role={item.variant === 'error' ? 'alert' : 'status'}
      aria-busy={item.variant === 'loading' || undefined}
      aria-live={item.variant === 'error' ? 'assertive' : 'polite'}
      initial={{ opacity: 0, y: fromTop ? -12 : 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
      transition={{ type: 'spring', bounce: 0.1, duration: 0.4 }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      // Swipe sideways to dismiss (touch and mouse); a short drag snaps back.
      drag="x"
      dragSnapToOrigin
      dragElastic={0.6}
      onDragStart={() => setPaused(true)}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 600) onDismiss()
        else setPaused(false)
      }}
      className="surface-overlay pointer-events-auto flex w-full cursor-grab touch-pan-y items-start gap-3 rounded-lg py-3 pr-2.5 pl-3.5 active:cursor-grabbing"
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
        aria-label="Fechar aviso"
        className="grid size-6 shrink-0 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
      >
        <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />
      </button>
    </motion.li>
  )
}
