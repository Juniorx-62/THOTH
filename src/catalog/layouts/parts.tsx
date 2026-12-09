/**
 * Shared building blocks for the layout gallery. Layouts use container
 * queries (@container / @md: / @3xl:) so they respond to the preview frame,
 * not the browser window.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Notification01Icon, Search01Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/** Decorative avatar, hidden from screen readers like the initials: the photo when there is one, otherwise the initials. */
export function Avatar({ name, src, size = 28, tone = 0 }: { name: string; src?: string; size?: number; tone?: number }) {
  const tones = ['bg-chart-1/25 text-chart-1', 'bg-chart-2/25 text-chart-2', 'bg-chart-3/25 text-chart-3', 'bg-chart-4/25 text-chart-4']
  if (src)
    return (
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        className="shrink-0 rounded-full bg-muted object-cover"
        style={{ width: size, height: size }}
      />
    )
  return (
    <span
      aria-hidden
      className={cx('grid shrink-0 place-items-center rounded-full font-medium', tones[tone % tones.length])}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')}
    </span>
  )
}

export interface NavEntry {
  label: string
  icon: ReactNode
  active?: boolean
}

/** Sidebar + topbar application frame. Sidebar collapses to a top strip below @3xl. */
export function AppFrame({ nav, title, actions, children }: { nav: NavEntry[]; title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="@container flex min-h-full flex-col bg-background text-fg">
      <div className="flex min-h-[560px] flex-1 flex-col @3xl:flex-row">
        <aside className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border bg-background-subtle px-3 py-2 @3xl:w-52 @3xl:flex-col @3xl:items-stretch @3xl:border-r @3xl:border-b-0 @3xl:px-3 @3xl:py-4">
          <div className="mr-2 flex items-center gap-2 px-2 pb-0 @3xl:mr-0 @3xl:pb-4">
            <span className="size-5 rounded-md bg-primary" />
            <span className="text-sm font-semibold whitespace-nowrap">Northwind</span>
          </div>
          {nav.map((n) => (
            <span
              key={n.label}
              className={cx(
                'flex h-8 shrink-0 items-center gap-2 rounded-md px-2 text-sm whitespace-nowrap [&_svg]:size-4',
                n.active ? 'bg-muted text-fg' : 'text-fg-muted',
              )}
            >
              {n.icon}
              {n.label}
            </span>
          ))}
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 items-center gap-3 border-b border-border px-4 @3xl:px-6">
            <h1 className="min-w-0 flex-1 truncate text-md font-semibold tracking-tight">{title}</h1>
            <span className="hidden h-8 w-56 items-center gap-2 rounded-md border border-border bg-surface px-2.5 text-sm text-fg-subtle @2xl:flex">
              <HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5" /> Buscar…
            </span>
            <span className="grid size-8 place-items-center rounded-md text-fg-muted">
              <HugeiconsIcon icon={Notification01Icon} aria-hidden className="size-4" />
            </span>
            {actions}
            <Avatar name="Ana Souza" src="/fotos/pessoas/ana.webp" />
          </header>
          <main className="flex min-w-0 flex-1 flex-col p-4 @3xl:p-6">{children}</main>
        </div>
      </div>
    </div>
  )
}

export function Panel({ title, action, children, className, fill = false }: { title?: string; action?: ReactNode; children: ReactNode; className?: string; fill?: boolean }) {
  return (
    <section className={cx('rounded-xl border border-border bg-surface', fill && 'flex flex-col', className)}>
      {title && (
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <h2 className="text-sm font-medium">{title}</h2>
          {action}
        </div>
      )}
      <div className={cx('p-4', fill && 'flex min-h-0 flex-1 flex-col')}>{children}</div>
    </section>
  )
}

/**
 * Gives a chart the height left in its box, so a panel that grows with a tall screen (full screen) shows a
 * taller chart instead of empty space. `min` is the chart's height in a short box; anything the chart draws
 * besides its plot (legend, axis labels below) is measured and kept out of the height it is given.
 */
export function FillHeight({ min = 200, children }: { min?: number; children: (height: number) => ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(min)
  const [extra, setExtra] = useState(0)
  useEffect(() => {
    const b = box.current
    const i = inner.current
    if (!b || !i) return
    const fit = () =>
      setHeight((current) => {
        const more = Math.max(0, i.offsetHeight - current)
        setExtra(more)
        return Math.max(min, Math.floor(b.clientHeight - more))
      })
    const ro = new ResizeObserver(fit)
    ro.observe(b)
    ro.observe(i)
    return () => ro.disconnect()
  }, [min])
  return (
    <div ref={box} className="relative min-h-0 flex-1" style={{ minHeight: min + extra }}>
      <div ref={inner} className="absolute inset-x-0 top-0">
        {children(height)}
      </div>
    </div>
  )
}

export function Stat({ label, value, delta, positive = true }: { label: string; value: string; delta: string; positive?: boolean }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-surface p-4">
      <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">{label}</span>
      <span className="text-xl font-semibold tracking-tight tabular-nums">{value}</span>
      <span className={cx('text-xs', positive ? 'text-success' : 'text-error')}>{delta}</span>
    </div>
  )
}

/** Rótulo em português de cada situação; os valores continuam em inglês, como no código. */
const statusLabels = { Active: 'Ativo', Invited: 'Convidado', Suspended: 'Suspenso', Paid: 'Paga', Overdue: 'Vencida', Draft: 'Rascunho' } as const

export function StatusPill({ status }: { status: 'Active' | 'Invited' | 'Suspended' | 'Paid' | 'Overdue' | 'Draft' }) {
  const tone =
    status === 'Active' || status === 'Paid'
      ? 'bg-success/14 text-success'
      : status === 'Invited' || status === 'Draft'
        ? 'bg-info/14 text-info'
        : 'bg-error/14 text-error'
  return <span className={cx('inline-flex h-5 items-center rounded-md px-1.5 text-xs font-medium', tone)}>{statusLabels[status]}</span>
}
