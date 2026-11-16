import { Link, useRouterState } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { Cancel01Icon, Moon02Icon, Search01Icon, SidebarLeftIcon, Sun03Icon } from '@hugeicons/core-free-icons'
import { ThothSymbol, ThothWordmark } from '~/components/brand/Logo'
import { Kbd, Tooltip } from '~/components/ui'
import { catalog } from '~/catalog'
import { getBackend } from '~/data/persistence'
import { useFavorites } from '~/data/stores/favorites'
import { useReferences } from '~/data/stores/references'
import { updateSettings, useSetting } from '~/data/stores/settings'
import { cn } from '~/lib/utils'
import { navGroups, settingsNav, type NavItem } from './navigation'
import { toggleTheme, useResolvedTheme } from './preferences'
import { useShell } from './shell-context'

/*
 * Collapsing is a width transition on the <aside> and nothing else moves:
 * every row keeps its icon at the same x in both states (12 px of nav padding
 * + 10 px of row padding puts a 16 px icon's centre at 30 px, the middle of the
 * 60 px collapsed rail). Labels never re-wrap; they are clipped by the row and
 * fade out, and fade back in once there is room. The rows are the same
 * elements in both states (tooltips are only switched on), so nothing is
 * re-created mid-animation.
 */

/** Text that fades out when the rail collapses (and back in, a beat later, when it opens). */
const fade = (collapsed: boolean) =>
  cn('transition-opacity ease-standard', collapsed ? 'opacity-0 duration-100' : 'opacity-100 delay-75 duration-200')

const ROW =
  'relative flex h-8 w-full items-center gap-2.5 overflow-hidden rounded-md px-2.5 text-sm whitespace-nowrap outline-offset-[-2px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-ring'

function isActive(pathname: string, to: string) {
  if (to === '/') return pathname === '/'
  return pathname === to || pathname.startsWith(`${to}/`)
}

function useCounts(): Record<string, number | undefined> {
  const { data: favs, status: favStatus } = useFavorites()
  const { data: refs, status: refStatus } = useReferences()
  return {
    components: catalog.components.length,
    kit: catalog.kit.length,
    animations: catalog.animations.length,
    layouts: catalog.layouts.length,
    favorites: favStatus === 'loading' ? undefined : favs.items.length,
    inspiration: refStatus === 'loading' ? undefined : refs.items.length,
  }
}

function StorageStatus({ collapsed }: { collapsed: boolean }) {
  const [driver, setDriver] = useState<{ name: string; degraded: boolean } | null>(null)
  useEffect(() => {
    void getBackend().then((b) => setDriver({ name: b.driver.name, degraded: b.degraded }))
  }, [])
  const label = !driver
    ? 'Conectando o armazenamento…'
    : driver.degraded
      ? driver.name === 'memory'
        ? 'Sem salvar: armazenamento bloqueado'
        : 'Salvo neste navegador (sem imagens)'
      : 'Salvo neste navegador'
  return (
    <Tooltip content={label} side="right" disabled={!collapsed}>
      <div
        tabIndex={collapsed ? 0 : undefined}
        className="flex h-7 items-center gap-2.5 overflow-hidden rounded-md px-2.5 text-xs whitespace-nowrap text-fg-subtle outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring"
        aria-live="polite"
      >
        <span className="grid size-4 shrink-0 place-items-center" aria-hidden>
          <span className={cn('size-1.5 rounded-full', !driver ? 'bg-fg-subtle' : driver.degraded ? 'bg-warning' : 'bg-success')} />
        </span>
        <span className={cn('min-w-0 overflow-hidden', fade(collapsed))} title={label}>
          {label}
        </span>
      </div>
    </Tooltip>
  )
}

function NavLink({
  item,
  active,
  count,
  collapsed,
  onNavigate,
}: {
  item: NavItem
  active: boolean
  count?: number
  collapsed: boolean
  onNavigate?: () => void
}) {
  return (
    <div className="relative">
      {active && (
        <motion.span
          layoutId="nav-stylus"
          aria-hidden
          transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
          className="absolute top-1.5 bottom-1.5 -left-2 w-[3px] rounded-r-full bg-primary-emphasis"
        />
      )}
      <Tooltip content={item.label} shortcut={item.shortcut.toUpperCase()} side="right" disabled={!collapsed}>
        <Link
          to={item.to}
          onClick={onNavigate}
          aria-current={active ? 'page' : undefined}
          className={cn('group', ROW, active ? 'bg-muted text-fg' : 'text-fg-muted hover:bg-muted/60 hover:text-fg')}
        >
          <HugeiconsIcon
            icon={item.icon}
            className={cn('size-4 shrink-0', active ? 'text-fg' : 'text-fg-subtle group-hover:text-fg-muted')}
            aria-hidden
          />
          <span className={cn('min-w-0 flex-1 overflow-hidden', fade(collapsed))}>{item.label}</span>
          {count !== undefined && (
            <span className={cn('font-mono text-2xs leading-none text-fg-subtle tabular-nums', fade(collapsed))}>{count}</span>
          )}
        </Link>
      </Tooltip>
    </div>
  )
}

/** A footer button laid out like a nav row (icon, label, shortcut). */
function RailButton({
  icon,
  label,
  shortcut,
  collapsed,
  onClick,
}: {
  icon: IconSvgElement
  label: string
  shortcut: string
  collapsed: boolean
  onClick: () => void
}) {
  return (
    <Tooltip content={label} shortcut={shortcut.toUpperCase()} side="right" disabled={!collapsed}>
      <button type="button" onClick={onClick} className={cn('group', ROW, 'text-fg-muted hover:bg-muted/60 hover:text-fg')}>
        <HugeiconsIcon icon={icon} className="size-4 shrink-0 text-fg-subtle group-hover:text-fg-muted" aria-hidden />
        <span className={cn('min-w-0 flex-1 overflow-hidden text-left', fade(collapsed))}>{label}</span>
        <Kbd keys={shortcut} className={cn('pointer-coarse:hidden', fade(collapsed))} />
      </button>
    </Tooltip>
  )
}

export function SidebarContent({
  collapsed = false,
  onNavigate,
  onClose,
}: {
  collapsed?: boolean
  onNavigate?: () => void
  /** Drawer mode: shows a close button beside the logo. */
  onClose?: () => void
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const counts = useCounts()
  const { setPaletteOpen } = useShell()
  const theme = useResolvedTheme()

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-(--layout-header) shrink-0 items-center pr-3 pl-[19px]">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-md text-fg outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          aria-label="THOTH: início"
        >
          <ThothSymbol size={22} />
          <ThothWordmark height={12} className={fade(collapsed)} />
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar navegação"
            className="-mr-1.5 ml-auto grid size-8 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
          >
            <HugeiconsIcon icon={Cancel01Icon} className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <div className="px-3 pb-2">
        <Tooltip content="Buscar" shortcut="Ctrl K" side="right" disabled={!collapsed}>
          <button
            type="button"
            onClick={() => {
              onNavigate?.()
              setPaletteOpen(true)
            }}
            aria-label={collapsed ? 'Buscar' : undefined}
            className="flex h-8 w-full items-center gap-2.5 overflow-hidden rounded-md border border-border bg-surface px-[9px] text-sm whitespace-nowrap text-fg-subtle shadow-highlight transition-colors hover:border-border-strong hover:text-fg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            <HugeiconsIcon icon={Search01Icon} className="size-4 shrink-0" aria-hidden />
            <span className={cn('min-w-0 flex-1 overflow-hidden text-left', fade(collapsed))}>Buscar…</span>
            <Kbd keys="mod+k" className={cn('pointer-coarse:hidden', fade(collapsed))} />
          </button>
        </Tooltip>
      </div>

      <nav aria-label="Principal" className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 pb-4">
        {navGroups.map((group) => (
          <div key={group.label} className="mt-4 first:mt-2">
            <div className="relative mb-1.5 h-4">
              <span className={cn('inscription absolute inset-x-2.5 top-0 overflow-hidden whitespace-nowrap text-fg-subtle/80', fade(collapsed))}>
                {group.label}
              </span>
              <span
                aria-hidden
                className={cn('absolute top-1/2 left-2 h-px w-5 bg-border transition-opacity duration-200', collapsed ? 'opacity-100' : 'opacity-0')}
              />
            </div>
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => (
                <li key={item.id}>
                  <NavLink
                    item={item}
                    active={isActive(pathname, item.to)}
                    count={counts[item.id]}
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="flex shrink-0 flex-col gap-0.5 border-t border-border px-3 py-3">
        <NavLink item={settingsNav} active={isActive(pathname, settingsNav.to)} collapsed={collapsed} onNavigate={onNavigate} />
        <RailButton
          icon={theme === 'dark' ? Sun03Icon : Moon02Icon}
          label={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
          shortcut="t"
          collapsed={collapsed}
          onClick={toggleTheme}
        />
        {!onNavigate && (
          <RailButton
            icon={SidebarLeftIcon}
            label={collapsed ? 'Abrir menu lateral' : 'Recolher menu'}
            shortcut="["
            collapsed={collapsed}
            onClick={() => updateSettings({ sidebarCollapsed: !collapsed })}
          />
        )}
        <StorageStatus collapsed={collapsed} />
      </div>
    </div>
  )
}

export function Sidebar() {
  const collapsed = useSetting('sidebarCollapsed')
  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 overflow-hidden border-r border-border bg-background-subtle transition-[width] duration-200 ease-standard [contain:strict] lg:block',
        collapsed ? 'w-(--layout-sidebar-collapsed)' : 'w-(--layout-sidebar)',
      )}
    >
      <SidebarContent collapsed={collapsed} />
    </aside>
  )
}
