import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, AlertCircleIcon, ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, InformationCircleIcon, Wrench01Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type BannerTone = 'critical' | 'warning' | 'info' | 'maintenance'

export interface SystemBanner {
  id: string
  tone: BannerTone
  message: ReactNode
  /** Shorter text for narrow screens. */
  short?: ReactNode
  action?: { label: string; onClick: () => void }
  /** Critical banners usually can’t be dismissed until resolved. */
  dismissible?: boolean
}

export interface BannerQueueProps {
  banners: SystemBanner[]
  onDismiss?: (id: string) => void
  className?: string
}

const priority: Record<BannerTone, number> = { critical: 0, warning: 1, maintenance: 2, info: 3 }

const tones: Record<BannerTone, { bar: string; icon: ReactNode; label: string }> = {
  critical: { bar: 'bg-error text-white', icon: <HugeiconsIcon icon={AlertCircleIcon} aria-hidden />, label: 'Crítico' },
  warning: { bar: 'bg-warning text-black', icon: <HugeiconsIcon icon={Alert02Icon} aria-hidden />, label: 'Atenção' },
  maintenance: { bar: 'bg-fg text-background', icon: <HugeiconsIcon icon={Wrench01Icon} aria-hidden />, label: 'Manutenção' },
  info: { bar: 'bg-primary text-primary-fg', icon: <HugeiconsIcon icon={InformationCircleIcon} aria-hidden />, label: 'Aviso' },
}

/**
 * Account-wide banners in one slot above the app: the most urgent shows
 * first, the rest wait behind “1 of 3” arrows instead of stacking up and
 * pushing the page down.
 */
export function BannerQueue({ banners, onDismiss, className }: BannerQueueProps) {
  const sorted = useMemo(() => [...banners].sort((a, b) => priority[a.tone] - priority[b.tone]), [banners])
  const [index, setIndex] = useState(0)
  useEffect(() => setIndex((i) => Math.min(i, Math.max(0, sorted.length - 1))), [sorted.length])

  if (sorted.length === 0) return null
  const b = sorted[index]
  const t = tones[b.tone]

  return (
    <section aria-label="Mensagens do sistema" className={cx('@container', className)}>
      <div role={b.tone === 'critical' ? 'alert' : 'status'} className={cx('flex min-h-10 items-center gap-2 px-3 text-sm', t.bar)}>
        <span aria-hidden className="inline-flex [&_svg]:size-4">
          {t.icon}
        </span>
        <span className="sr-only">{t.label}: </span>
        <span className="min-w-0 flex-1 py-2">
          {b.short ? (
            <>
              <span className="@max-lg:hidden">{b.message}</span>
              <span className="@lg:hidden">{b.short}</span>
            </>
          ) : (
            b.message
          )}
        </span>
        {b.action && (
          <button type="button" onClick={b.action.onClick} className="shrink-0 rounded-md bg-black/15 px-2.5 py-1 text-xs font-medium outline-offset-[-2px] hover:bg-black/25 pointer-coarse:py-2">
            {b.action.label}
          </button>
        )}
        {sorted.length > 1 && (
          <span className="flex shrink-0 items-center">
            <button type="button" aria-label="Mensagem anterior" onClick={() => setIndex((i) => (i - 1 + sorted.length) % sorted.length)} className="grid size-6 place-items-center rounded outline-offset-[-2px] hover:bg-black/15 pointer-coarse:size-9">
              <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" aria-hidden />
            </button>
            <span className="px-1 font-mono text-2xs tabular-nums opacity-80">
              {index + 1} de {sorted.length}
            </span>
            <button type="button" aria-label="Próxima mensagem" onClick={() => setIndex((i) => (i + 1) % sorted.length)} className="grid size-6 place-items-center rounded outline-offset-[-2px] hover:bg-black/15 pointer-coarse:size-9">
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" aria-hidden />
            </button>
          </span>
        )}
        {b.dismissible && onDismiss && (
          <button type="button" aria-label="Fechar mensagem" onClick={() => onDismiss(b.id)} className="grid size-6 shrink-0 place-items-center rounded outline-offset-[-2px] hover:bg-black/15 pointer-coarse:size-9">
            <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />
          </button>
        )}
      </div>
    </section>
  )
}
