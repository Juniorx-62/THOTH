import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, ArrowRight02Icon, Cancel01Icon, Menu01Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface NavLink {
  label: string
  href: string
  description?: string
  icon?: ReactNode
  /** Short tag next to the label, e.g. "Novo". */
  badge?: string
}

export interface NavColumn {
  title?: string
  links: NavLink[]
}

/** Highlighted card at the end of a panel: a launch, a case study, a guide. */
export interface NavFeature {
  href: string
  title: string
  description?: string
  eyebrow?: string
  /** Call to action at the bottom of the card, e.g. "Saiba mais". */
  cta?: string
  icon?: ReactNode
  /** Photo at the top of the card (wide panel only); shown instead of the icon. Empty alt when the text already says it all. */
  image?: { src: string; alt?: string; width?: number; height?: number }
}

export interface NavItem {
  id: string
  label: string
  /** A plain link in the bar. Leave it out and pass columns for a panel. */
  href?: string
  columns?: NavColumn[]
  featured?: NavFeature
}

export interface NavigationMenuProps {
  items: NavItem[]
  /** Logo or site name at the start of the bar. */
  brand?: ReactNode
  /** Buttons at the end of the bar (sign in, sign up). On narrow layouts they move into the menu. */
  actions?: ReactNode
  /** hover: opens after `openDelay` when the mouse rests on an item, and on click. click: click or keyboard only. */
  trigger?: 'hover' | 'click'
  /** ms the mouse must rest on an item before its panel opens. */
  openDelay?: number
  /** ms before a panel closes after the mouse leaves it. */
  closeDelay?: number
  /** Href of the current page: that link gets aria-current="page". */
  current?: string
  /** Called on every link click, e.g. to use your router (call event.preventDefault()). */
  onNavigate?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void
  /** Id of a panel that starts open (wide layouts). */
  defaultOpen?: string
  /** Narrow layouts: start with the menu open. */
  defaultMobileOpen?: boolean
  'aria-label'?: string
  className?: string
}

/**
 * Site navigation with dropdown panels (mega menu): columns of links with
 * descriptions and a highlighted card. Panels open on hover with a delay,
 * on click and from the keyboard (Enter, arrows, Esc). Below 48rem of width
 * it becomes a menu button with an accordion. Built on the disclosure
 * navigation pattern: buttons with aria-expanded and plain links.
 */
export function NavigationMenu({
  items,
  brand,
  actions,
  trigger = 'hover',
  openDelay = 150,
  closeDelay = 250,
  current,
  onNavigate,
  defaultOpen,
  defaultMobileOpen = false,
  'aria-label': ariaLabel = 'Principal',
  className,
}: NavigationMenuProps) {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const rootRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const [openId, setOpenId] = useState<string | null>(defaultOpen ?? null)
  // Opened by click or keyboard (or open from the start): the mouse leaving does not close it.
  const pinned = useRef(!!defaultOpen)
  const openTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // ↓ on a trigger: focus the first link once the panel is on screen.
  const focusFirst = useRef(false)
  const [mobileOpen, setMobileOpen] = useState(defaultMobileOpen)
  const [section, setSection] = useState<string | null>(null)

  const triggerId = (id: string) => `${base}-trigger-${id}`
  const panelId = (id: string) => `${base}-panel-${id}`
  const mobileId = `${base}-mobile`

  const clearTimers = () => {
    clearTimeout(openTimer.current)
    clearTimeout(closeTimer.current)
  }
  useEffect(() => clearTimers, [])

  const show = (id: string | null, pin = false) => {
    clearTimers()
    pinned.current = pin && id !== null
    setOpenId(id)
  }
  const close = () => show(null)

  // A press outside the navigation closes the panel.
  useEffect(() => {
    if (!openId) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) show(null)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [openId])

  useEffect(() => {
    if (!openId || !focusFirst.current) return
    focusFirst.current = false
    document.getElementById(panelId(openId))?.querySelector<HTMLElement>('a[href]')?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId])

  /* Hover intent ---------------------------------------------------------- */
  const hover = trigger === 'hover'
  const onItemEnter = (item: NavItem) => (e: ReactPointerEvent) => {
    if (!hover || e.pointerType !== 'mouse') return
    clearTimeout(closeTimer.current)
    clearTimeout(openTimer.current)
    if (!item.columns) {
      // A plain link in the bar: let a hover-opened panel go.
      if (openId && !pinned.current) closeTimer.current = setTimeout(close, closeDelay)
      return
    }
    if (openId === item.id) return
    // Once a panel is open, moving along the bar switches panels at once.
    if (openId) show(item.id, pinned.current)
    else openTimer.current = setTimeout(() => show(item.id), openDelay)
  }
  const onItemLeave = (e: ReactPointerEvent) => {
    if (!hover || e.pointerType !== 'mouse') return
    clearTimeout(openTimer.current)
    if (openId && !pinned.current) closeTimer.current = setTimeout(close, closeDelay)
  }

  const onTriggerClick = (id: string) => {
    if (openId !== id) return show(id, true)
    // The mouse opened it a moment ago: this click keeps it open instead of closing it.
    if (!pinned.current) pinned.current = true
    else close()
  }

  /* Keyboard ---------------------------------------------------------------- */
  const topItems = () => [...(rootRef.current?.querySelectorAll<HTMLElement>('[data-nav-top]') ?? [])]

  const onTopKeyDown = (e: KeyboardEvent<HTMLElement>, item: NavItem) => {
    const list = topItems()
    const i = list.indexOf(e.currentTarget)
    const move = (j: number) => {
      const el = list[(j + list.length) % list.length]
      if (!el) return
      el.focus()
      // A panel is open: the new item shows its own panel (or none).
      if (openId) {
        const next = items.find((x) => x.id === el.dataset.navTop)
        show(next?.columns ? next.id : null, true)
      }
    }
    switch (e.key) {
      case 'ArrowRight':
        move(i + 1)
        break
      case 'ArrowLeft':
        move(i - 1)
        break
      case 'Home':
        move(0)
        break
      case 'End':
        move(list.length - 1)
        break
      case 'ArrowDown':
        if (!item.columns) return
        if (openId === item.id) document.getElementById(panelId(item.id))?.querySelector<HTMLElement>('a[href]')?.focus()
        else {
          focusFirst.current = true
          show(item.id, true)
        }
        break
      case 'Escape':
        if (!openId) return
        close()
        break
      default:
        return
    }
    e.preventDefault()
  }

  const onPanelKeyDown = (e: KeyboardEvent<HTMLDivElement>, id: string) => {
    const links = [...e.currentTarget.querySelectorAll<HTMLElement>('a[href]')]
    const i = links.indexOf(document.activeElement as HTMLElement)
    switch (e.key) {
      case 'ArrowDown':
        links[Math.min(i + 1, links.length - 1)]?.focus()
        break
      case 'ArrowUp':
        if (i <= 0) document.getElementById(triggerId(id))?.focus()
        else links[i - 1]?.focus()
        break
      case 'Home':
        links[0]?.focus()
        break
      case 'End':
        links[links.length - 1]?.focus()
        break
      case 'Escape':
        e.stopPropagation()
        close()
        document.getElementById(triggerId(id))?.focus()
        break
      default:
        return
    }
    e.preventDefault()
  }

  // Focus moving out of the navigation (Tab past the last link) closes the panel.
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    const next = e.relatedTarget as Node | null
    if (openId && next && !rootRef.current?.contains(next)) close()
  }

  const onLinkClick = (href: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    onNavigate?.(href, e)
    close()
    setMobileOpen(false)
  }

  /* Pieces ------------------------------------------------------------------ */
  const linkRow = (link: NavLink, compact: boolean) => (
    <li key={link.href}>
      <a
        href={link.href}
        aria-current={current === link.href ? 'page' : undefined}
        onClick={onLinkClick(link.href)}
        className={cx(
          'group/link flex gap-3 rounded-lg transition-colors duration-150 hover:bg-muted focus-visible:bg-muted',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-muted',
          compact ? 'items-center px-3 py-2' : 'p-2',
        )}
      >
        {link.icon && (
          <span
            aria-hidden
            className={cx(
              'grid shrink-0 place-items-center rounded-md border border-border bg-surface text-fg-muted transition-colors group-hover/link:text-fg',
              compact ? 'size-7 [&>svg]:size-3.5' : 'size-8 [&>svg]:size-4',
            )}
          >
            {link.icon}
          </span>
        )}
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="flex items-center gap-2 text-sm font-medium text-fg">
            {link.label}
            {link.badge && <span className="rounded px-1.5 text-2xs leading-4 font-medium text-primary-emphasis ring-1 ring-primary/30">{link.badge}</span>}
          </span>
          {link.description && <span className="text-xs leading-4 text-fg-subtle">{link.description}</span>}
        </span>
      </a>
    </li>
  )

  const featureCard = (f: NavFeature, compact: boolean) => (
    <a
      href={f.href}
      aria-current={current === f.href ? 'page' : undefined}
      onClick={onLinkClick(f.href)}
      className={cx(
        'group/card relative flex flex-col gap-1.5 overflow-hidden rounded-lg border border-primary/25 bg-primary/8 transition-colors',
        'hover:border-primary/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        compact ? 'p-3' : 'h-full justify-end p-4',
      )}
    >
      {f.image && !compact ? (
        <img
          src={f.image.src}
          alt={f.image.alt ?? ''}
          width={f.image.width ?? 640}
          height={f.image.height ?? 360}
          loading="lazy"
          decoding="async"
          className="mb-auto aspect-[2/1] w-full rounded-md bg-muted object-cover"
        />
      ) : (
        f.icon &&
        !compact && (
          <span aria-hidden className="mb-auto grid size-9 place-items-center rounded-lg bg-primary text-primary-fg shadow-sm [&>svg]:size-4">
            {f.icon}
          </span>
        )
      )}
      {f.eyebrow && <span className="font-mono text-2xs tracking-inscription text-primary-emphasis uppercase">{f.eyebrow}</span>}
      <span className="text-md leading-snug font-semibold text-fg">{f.title}</span>
      {f.description && <span className="text-sm text-fg-muted">{f.description}</span>}
      {f.cta && (
        <span className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-primary-emphasis">
          {f.cta}
          <HugeiconsIcon icon={ArrowRight02Icon} aria-hidden className="size-3.5 transition-transform duration-200 group-hover/card:translate-x-0.5 motion-reduce:transition-none" />
        </span>
      )}
    </a>
  )

  const topClass = (active: boolean) =>
    cx(
      'inline-flex h-9 items-center gap-1 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors duration-150',
      'focus-visible:outline-2 focus-visible:outline-ring',
      active ? 'bg-muted text-fg' : 'text-fg-muted hover:bg-muted/60 hover:text-fg',
    )

  return (
    <nav ref={rootRef} aria-label={ariaLabel} onBlur={onBlur} className={cx('@container/nav relative', className)}>
      <div className="flex h-14 items-center gap-3 px-3 @3xl/nav:gap-6 @3xl/nav:px-5">
        {brand && <div className="flex shrink-0 items-center">{brand}</div>}

        {/* Wide layouts: the bar with dropdown panels. */}
        <ul className="hidden min-w-0 flex-1 items-center gap-0.5 @3xl/nav:flex">
          {items.map((item) => {
            const isOpen = openId === item.id
            const holdsCurrent = !!current && (item.href === current || !!item.columns?.some((c) => c.links.some((l) => l.href === current)))
            return (
              <li key={item.id} onPointerEnter={onItemEnter(item)} onPointerLeave={onItemLeave}>
                {item.columns ? (
                  <button
                    id={triggerId(item.id)}
                    type="button"
                    data-nav-top={item.id}
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? panelId(item.id) : undefined}
                    onClick={() => onTriggerClick(item.id)}
                    onKeyDown={(e) => onTopKeyDown(e, item)}
                    className={topClass(isOpen)}
                  >
                    {item.label}
                    {holdsCurrent && <span aria-hidden className="size-1 rounded-full bg-primary" />}
                    <HugeiconsIcon icon={ArrowDown01Icon}
                      aria-hidden
                      className={cx('size-3.5 text-fg-subtle transition-transform duration-200 motion-reduce:transition-none', isOpen && 'rotate-180')}
                    />
                  </button>
                ) : (
                  <a
                    href={item.href}
                    data-nav-top={item.id}
                    aria-current={current === item.href ? 'page' : undefined}
                    onClick={onLinkClick(item.href ?? '')}
                    onKeyDown={(e) => onTopKeyDown(e, item)}
                    className={cx(topClass(false), 'aria-[current=page]:text-fg')}
                  >
                    {item.label}
                  </a>
                )}
                <AnimatePresence>
                  {isOpen && item.columns && (
                    <motion.div
                      key="panel"
                      id={panelId(item.id)}
                      onKeyDown={(e) => onPanelKeyDown(e, item.id)}
                      // Reduced motion keeps the fade and drops the slide (only the timing changes).
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={reduce ? { y: { duration: 0 }, opacity: { duration: 0.12 } } : { duration: 0.16, ease: [0.2, 0, 0, 1] }}
                      // pt-1.5 is a hover bridge: the mouse crosses it on the way down without leaving the item.
                      className="absolute inset-x-0 top-full z-50 px-2 pt-1.5 @max-3xl/nav:hidden"
                    >
                      <div
                        className="relative grid gap-1 p-2"
                        style={{
                          gridTemplateColumns: `repeat(${item.columns.length}, minmax(0, 1fr))${item.featured ? ' minmax(0, 0.85fr)' : ''}`,
                        }}
                      >
                        {/* One shared backdrop for every panel: moving between items makes it grow or shrink to the new panel instead of cutting. */}
                        <motion.span
                          aria-hidden
                          layoutId={`${base}-panel-surface`}
                          transition={reduce ? { duration: 0 } : { duration: 0.22, ease: [0.2, 0, 0, 1] }}
                          className="pointer-events-none absolute inset-0 rounded-xl border border-border-strong bg-surface-overlay shadow-lg"
                        />
                        {item.columns.map((col, ci) => (
                          <div key={col.title ?? ci} className="relative flex min-w-0 flex-col gap-1 p-1">
                            {col.title && (
                              <p className="px-2 pt-1 pb-1 font-mono text-2xs tracking-inscription text-fg-subtle uppercase">{col.title}</p>
                            )}
                            <ul className="flex flex-col gap-0.5">{col.links.map((l) => linkRow(l, false))}</ul>
                          </div>
                        ))}
                        {item.featured && <div className="relative min-w-0 p-1">{featureCard(item.featured, false)}</div>}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>

        {actions && <div className="ml-auto hidden shrink-0 items-center gap-2 @3xl/nav:flex">{actions}</div>}

        {/* Narrow layouts: one button opens the whole menu. */}
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={mobileOpen}
          aria-controls={mobileOpen ? mobileId : undefined}
          onClick={() => setMobileOpen((o) => !o)}
          className="ml-auto inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium text-fg transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring @3xl/nav:hidden"
        >
          {mobileOpen ? <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-4" /> : <HugeiconsIcon icon={Menu01Icon} aria-hidden className="size-4" />}
          Menu
        </button>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            key="mobile"
            id={mobileId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onKeyDown={(e) => {
              if (e.key !== 'Escape') return
              e.stopPropagation()
              setMobileOpen(false)
              toggleRef.current?.focus()
            }}
            className="overflow-hidden border-t border-border @3xl/nav:hidden"
          >
            <ul className="flex flex-col p-2">
              {items.map((item) => {
                if (!item.columns) {
                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        aria-current={current === item.href ? 'page' : undefined}
                        onClick={onLinkClick(item.href ?? '')}
                        className="flex h-11 items-center rounded-lg px-3 text-md font-medium text-fg hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                      >
                        {item.label}
                      </a>
                    </li>
                  )
                }
                const isOpen = section === item.id
                const sectionId = `${base}-section-${item.id}`
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? sectionId : undefined}
                      onClick={() => setSection(isOpen ? null : item.id)}
                      className="flex h-11 w-full items-center justify-between gap-2 rounded-lg px-3 text-left text-md font-medium text-fg hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                    >
                      {item.label}
                      <HugeiconsIcon icon={ArrowDown01Icon}
                        aria-hidden
                        className={cx('size-4 text-fg-subtle transition-transform duration-200 motion-reduce:transition-none', isOpen && 'rotate-180')}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="section"
                          id={sectionId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={reduce ? { duration: 0 } : { duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-col gap-3 px-1 pt-1 pb-3">
                            {item.columns.map((col, ci) => (
                              <div key={col.title ?? ci} className="flex flex-col gap-0.5">
                                {col.title && <p className="px-3 pb-1 font-mono text-2xs tracking-inscription text-fg-subtle uppercase">{col.title}</p>}
                                <ul className="flex flex-col gap-0.5">{col.links.map((l) => linkRow(l, true))}</ul>
                              </div>
                            ))}
                            {item.featured && <div className="px-1">{featureCard(item.featured, true)}</div>}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                )
              })}
            </ul>
            {actions && <div className="grid gap-2 border-t border-border p-3 [&>*]:justify-center">{actions}</div>}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
