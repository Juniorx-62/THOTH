import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Archive02Icon, CancelCircleIcon, CheckmarkCircle02Icon, Download04Icon, Notification01Icon, Settings01Icon, TickDouble02Icon } from '@hugeicons/core-free-icons'
import { Popover } from '../popover/Popover'
import { Tooltip } from '../tooltip/Tooltip'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type NotificationKind = 'comment' | 'mention' | 'follow' | 'invite' | 'file' | 'like'

export interface AppNotification {
  id: string
  kind: NotificationKind
  actor: { name: string; avatar?: string }
  /** What happened, without the names: "comentou em". */
  action: string
  /** Where it happened, shown in bold: "Painel de vendas". */
  target?: string
  /** Quoted text of a comment or a mention. */
  content?: string
  /** A shared file, with a download link when `href` is given. */
  file?: { name: string; type: string; size: string; href?: string }
  /** ISO date. */
  createdAt: string
  read: boolean
  archived?: boolean
  /** Invitations: what the person answered. */
  invite?: 'pending' | 'accepted' | 'declined'
}

type Tab = 'all' | 'unread' | 'mentions'

const TABS: Array<{ id: Tab; label: string; empty: string }> = [
  { id: 'all', label: 'Todas', empty: 'Nenhuma notificação por aqui.' },
  { id: 'unread', label: 'Não lidas', empty: 'Você leu tudo. Nada novo por enquanto.' },
  { id: 'mentions', label: 'Menções', empty: 'Ninguém mencionou você ainda.' },
]

const inTab = (n: AppNotification, tab: Tab) => !n.archived && (tab === 'all' || (tab === 'unread' ? !n.read : n.kind === 'mention'))

/* ---------------------------------------------------------------------- */
/* Dates: "há 2 horas" next to "Sexta-feira, 15:12"                        */
/* ---------------------------------------------------------------------- */

const relativeFormat = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })
const dayAndTime = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', hour: '2-digit', minute: '2-digit' })
const shortDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })

function relativeTime(date: Date, now: number) {
  const seconds = Math.round((date.getTime() - now) / 1000)
  const abs = Math.abs(seconds)
  if (abs < 60) return 'agora'
  if (abs < 3600) return relativeFormat.format(Math.round(seconds / 60), 'minute')
  if (abs < 86400) return relativeFormat.format(Math.round(seconds / 3600), 'hour')
  if (abs < 7 * 86400) return relativeFormat.format(Math.round(seconds / 86400), 'day')
  return shortDate.format(date)
}

const absoluteTime = (date: Date) => {
  const s = dayAndTime.format(date)
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/* ---------------------------------------------------------------------- */
/* Parts                                                                   */
/* ---------------------------------------------------------------------- */

function Avatar({ name, src }: { name: string; src?: string }) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
  return src ? (
    <img src={src} alt="" width={44} height={44} loading="lazy" decoding="async" className="size-11 shrink-0 rounded-full object-cover ring-1 ring-border" />
  ) : (
    <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-muted text-sm font-medium text-fg-muted ring-1 ring-border">
      {initials}
    </span>
  )
}

/** A page with a folded corner and the file type on a tag. */
function FileGlyph({ type }: { type: string }) {
  return (
    <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden className="shrink-0">
      <path
        d="M30 39.25H10C7.1 39.25 4.75 36.9 4.75 34V6C4.75 3.1 7.1 0.75 10 0.75H20.51C21.91 0.75 23.24 1.3 24.23 2.29L33.71 11.77C34.7 12.76 35.25 14.09 35.25 15.49V34C35.25 36.9 32.9 39.25 30 39.25Z"
        className="fill-surface stroke-border-strong"
        strokeWidth="1.5"
      />
      <path d="M23 1V9C23 11.21 24.79 13 27 13H35" className="stroke-border-strong" strokeWidth="1.5" />
      <rect x="0" y="24" width={Math.max(18, type.length * 6.4 + 6)} height="13" rx="3" className="fill-primary" />
      <text x="3" y="33.5" fontSize="9" fontWeight="700" className="fill-primary-fg">
        {type}
      </text>
    </svg>
  )
}

/* ---------------------------------------------------------------------- */
/* NotificationCenter                                                      */
/* ---------------------------------------------------------------------- */

export interface NotificationCenterProps {
  items: AppNotification[]
  onItemsChange: (items: AppNotification[]) => void
  title?: string
  /** Reference time for "há 2 horas". Defaults to now. */
  now?: number
  /** A notification was opened (it is also marked as read). */
  onOpen?: (item: AppNotification) => void
  /** Shows a settings button. Without it there is no button. */
  onSettings?: () => void
  /** `card` has its own border and padding; `plain` goes inside a popover or a page. */
  variant?: 'card' | 'plain'
  className?: string
}

/**
 * Notification inbox: tabs with counts, rich items (comments, mentions,
 * invitations with Accept and Decline, shared files), mark all as read and
 * archive with undo. Use it as a card, or inside <NotificationBell>.
 */
export function NotificationCenter({
  items,
  onItemsChange,
  title = 'Suas notificações',
  now: nowProp,
  onOpen,
  onSettings,
  variant = 'card',
  className,
}: NotificationCenterProps) {
  const [tab, setTab] = useState<Tab>('all')
  const [archived, setArchived] = useState<AppNotification | null>(null)
  const [status, setStatus] = useState('')
  const undoTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const id = useId()
  const now = nowProp ?? Date.now()

  useEffect(() => () => clearTimeout(undoTimer.current), [])

  const counts = Object.fromEntries(TABS.map((t) => [t.id, items.filter((n) => inTab(n, t.id)).length])) as Record<Tab, number>
  const visible = items.filter((n) => inTab(n, tab))
  const unread = counts.unread

  const update = (target: string, patch: Partial<AppNotification>) => onItemsChange(items.map((n) => (n.id === target ? { ...n, ...patch } : n)))

  const open = (n: AppNotification) => {
    if (!n.read) update(n.id, { read: true })
    onOpen?.({ ...n, read: true })
  }

  const readAll = () => {
    if (unread === 0) return
    onItemsChange(items.map((n) => (n.read ? n : { ...n, read: true })))
    setStatus('Todas as notificações foram marcadas como lidas.')
  }

  const archive = (n: AppNotification) => {
    update(n.id, { archived: true, read: true })
    setArchived(n)
    setStatus('Notificação arquivada.')
    clearTimeout(undoTimer.current)
    undoTimer.current = setTimeout(() => setArchived(null), 6000)
  }

  const undo = () => {
    if (!archived) return
    update(archived.id, { archived: false, read: archived.read })
    setArchived(null)
    setStatus('Notificação de volta à lista.')
    clearTimeout(undoTimer.current)
  }

  const answer = (n: AppNotification, accepted: boolean) => {
    update(n.id, { invite: accepted ? 'accepted' : 'declined', read: true })
    setStatus(accepted ? `Convite de ${n.actor.name} aceito.` : `Convite de ${n.actor.name} recusado.`)
  }

  // Tabs follow the WAI-ARIA pattern: arrows move and select, Home and End jump.
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = TABS.length - 1
    const next = e.key === 'ArrowRight' ? (index === last ? 0 : index + 1) : e.key === 'ArrowLeft' ? (index === 0 ? last : index - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1
    if (next < 0) return
    e.preventDefault()
    setTab(TABS[next].id)
    tabRefs.current[next]?.focus()
  }

  const activeTab = TABS.find((t) => t.id === tab) ?? TABS[0]

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cx('flex w-full flex-col gap-5', variant === 'card' && 'max-w-xl rounded-xl border border-border bg-surface p-4 shadow-xs sm:p-6', className)}
    >
      <header className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h3 id={`${id}-title`} className="text-base font-semibold text-fg">
            {title}
          </h3>
          <div className="flex items-center gap-1">
            <Tooltip content={unread ? 'Marcar todas como lidas' : 'Nada para marcar: tudo lido'}>
              <button
                type="button"
                onClick={readAll}
                aria-disabled={unread === 0}
                aria-label="Marcar todas como lidas"
                className="grid size-8 place-items-center rounded-md text-fg-muted outline-offset-2 transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring aria-disabled:opacity-40 aria-disabled:hover:bg-transparent"
              >
                <HugeiconsIcon icon={TickDouble02Icon} className="size-4.5" aria-hidden />
              </button>
            </Tooltip>
            {onSettings && (
              <Tooltip content="Configurações de notificação">
                <button
                  type="button"
                  onClick={onSettings}
                  aria-label="Configurações de notificação"
                  className="grid size-8 place-items-center rounded-md text-fg-muted outline-offset-2 transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <HugeiconsIcon icon={Settings01Icon} className="size-4.5" aria-hidden />
                </button>
              </Tooltip>
            )}
          </div>
        </div>

        <div role="tablist" aria-label="Filtrar notificações" className="flex w-fit max-w-full items-center rounded-lg bg-muted p-1">
          {TABS.map((t, i) => {
            const selected = t.id === tab
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${t.id}`}
                aria-selected={selected}
                aria-controls={`${id}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setTab(t.id)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={cx(
                  'relative flex h-7 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap outline-offset-1 transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                  selected ? 'text-fg' : 'text-fg-muted hover:text-fg',
                )}
              >
                {selected && <motion.span layoutId={`${id}-tab`} aria-hidden className="absolute inset-0 -z-0 rounded-md bg-surface shadow-sm" transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }} />}
                <span className="relative">{t.label}</span>
                <span className={cx('relative min-w-5 rounded px-1 text-center text-xs tabular-nums', selected ? 'bg-muted text-fg-muted' : 'text-fg-subtle')}>{counts[t.id]}</span>
              </button>
            )
          })}
        </div>
      </header>

      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${tab}`} tabIndex={-1} className={cx('outline-none', // In a popover the list scrolls on its own; on a phone the bottom sheet already scrolls.
          variant === 'plain' && '-mx-1 px-1 sm:max-h-[min(60vh,28rem)] sm:overflow-y-auto')}>
        {visible.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <span className="grid size-10 place-items-center rounded-full bg-muted text-fg-muted">
              <HugeiconsIcon icon={Notification01Icon} className="size-5" aria-hidden />
            </span>
            <p className="text-sm text-fg-muted">{activeTab.empty}</p>
          </div>
        ) : (
          <ul aria-label={`${activeTab.label}: ${visible.length}`} className="flex flex-col">
            <AnimatePresence initial={false}>
              {visible.map((n) => {
                const date = new Date(n.createdAt)
                const when = relativeTime(date, now)
                const itemId = `${id}-${n.id}`
                return (
                  <motion.li
                    key={n.id}
                    layout="position"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
                    className="group/item relative overflow-hidden border-b border-dashed border-border last:border-b-0"
                  >
                    <div className="relative flex gap-3 py-4">
                      {/* The whole notification opens it (and marks it read); the controls inside sit above. */}
                      <button
                        type="button"
                        onClick={() => open(n)}
                        aria-labelledby={[`${itemId}-text`, `${itemId}-when`, !n.read && `${itemId}-unread`].filter(Boolean).join(' ')}
                        className="absolute inset-x-0 inset-y-2 rounded-lg outline-offset-0 transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring"
                      />
                      <span className="pointer-events-none relative">
                        <Avatar name={n.actor.name} src={n.actor.avatar} />
                      </span>
                      <div className="pointer-events-none relative flex min-w-0 flex-1 flex-col gap-2">
                        <div>
                          <div className="flex items-start justify-between gap-2 pointer-coarse:pr-8">
                            <p id={`${itemId}-text`} className="text-sm text-fg">
                              <span className="font-medium">{n.actor.name}</span> <span className="text-fg-muted">{n.action}</span>
                              {n.target && <span className="font-medium"> {n.target}</span>}
                            </p>
                            {!n.read && (
                              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary pointer-fine:group-hover/item:opacity-0 pointer-fine:group-focus-within/item:opacity-0">
                                <span id={`${itemId}-unread`} className="sr-only">
                                  Não lida
                                </span>
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-fg-muted">
                            <time dateTime={n.createdAt} suppressHydrationWarning>
                              {absoluteTime(date)}
                            </time>
                            <span id={`${itemId}-when`} suppressHydrationWarning className="shrink-0">
                              {when}
                            </span>
                          </div>
                        </div>

                        {n.content && <p className="rounded-lg bg-muted p-2.5 text-sm text-fg">{n.content}</p>}

                        {n.file && (
                          <div className="flex items-center gap-2 rounded-lg bg-muted p-2">
                            <FileGlyph type={n.file.type} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-fg">{n.file.name}</p>
                              <p className="text-xs text-fg-muted">
                                {n.file.type} · {n.file.size}
                              </p>
                            </div>
                            {n.file.href && (
                              <a
                                href={n.file.href}
                                download={n.file.name}
                                aria-label={`Baixar ${n.file.name}`}
                                className="pointer-events-auto grid size-8 place-items-center rounded-md text-fg-muted outline-offset-2 transition-colors hover:bg-surface hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                              >
                                <HugeiconsIcon icon={Download04Icon} className="size-4" aria-hidden />
                              </a>
                            )}
                          </div>
                        )}

                        {n.kind === 'invite' && n.invite === 'pending' && (
                          <div className="pointer-events-auto flex gap-2">
                            <button
                              type="button"
                              onClick={() => answer(n, false)}
                              className="h-7 rounded-md border border-border-strong bg-surface px-2.5 text-xs font-medium text-fg outline-offset-2 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                            >
                              Recusar
                            </button>
                            <button
                              type="button"
                              onClick={() => answer(n, true)}
                              className="h-7 rounded-md bg-primary px-2.5 text-xs font-medium text-primary-fg outline-offset-2 transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-ring"
                            >
                              Aceitar
                            </button>
                          </div>
                        )}
                        {n.kind === 'invite' && n.invite && n.invite !== 'pending' && (
                          <p className={cx('flex items-center gap-1.5 text-xs font-medium', n.invite === 'accepted' ? 'text-success' : 'text-fg-muted')}>
                            <HugeiconsIcon icon={n.invite === 'accepted' ? CheckmarkCircle02Icon : CancelCircleIcon} className="size-3.5" aria-hidden />
                            {n.invite === 'accepted' ? 'Convite aceito' : 'Convite recusado'}
                          </p>
                        )}
                      </div>

                      {/* Archive: on hover and keyboard focus with a mouse; always on touch screens. */}
                      <button
                        type="button"
                        onClick={() => archive(n)}
                        aria-label={`Arquivar notificação de ${n.actor.name}`}
                        className={cx(
                          'absolute top-3.5 right-0 grid size-6 place-items-center rounded-md text-fg-muted outline-offset-1 transition-opacity hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring',
                          'opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100 pointer-coarse:opacity-100',
                        )}
                      >
                        <HugeiconsIcon icon={Archive02Icon} className="size-4" aria-hidden />
                      </button>
                    </div>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {archived && (
        <div className="-mt-2 flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2 text-sm text-fg-muted">
          <span>Notificação arquivada.</span>
          <button type="button" onClick={undo} className="rounded px-1 font-medium text-fg underline-offset-2 outline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
            Desfazer
          </button>
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        {status}
      </p>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* NotificationBell                                                        */
/* ---------------------------------------------------------------------- */

export interface NotificationBellProps extends Omit<NotificationCenterProps, 'variant'> {
  /** Below this viewport width the panel opens as a bottom sheet. */
  sheetBelow?: number
}

/** A bell with the unread count; the inbox opens in a popover (a bottom sheet on phones). */
export function NotificationBell({ sheetBelow = 640, ...panel }: NotificationBellProps) {
  const unread = panel.items.filter((n) => !n.read && !n.archived).length
  return (
    <Popover label="Notificações" side="bottom" align="end" sheetBelow={sheetBelow} className="sm:w-96" content={<NotificationCenter {...panel} variant="plain" />}>
      <button
        type="button"
        aria-label={unread ? `Notificações: ${unread} não ${unread === 1 ? 'lida' : 'lidas'}` : 'Notificações'}
        className="relative grid size-control-lg place-items-center rounded-full border border-border bg-surface text-fg-muted outline-offset-2 transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring aria-expanded:bg-muted aria-expanded:text-fg"
      >
        <HugeiconsIcon icon={Notification01Icon} className="size-5" aria-hidden />
        {unread > 0 && (
          <span aria-hidden className="absolute -top-1 -right-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-primary px-1 text-3xs font-semibold text-primary-fg tabular-nums ring-2 ring-background">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
    </Popover>
  )
}
