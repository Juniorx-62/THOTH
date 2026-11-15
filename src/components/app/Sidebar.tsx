import { Link, useRouterState } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Moon, PanelLeftClose, PanelLeftOpen, Search, Sun, X } from 'lucide-react'
import { ThothLogo, ThothSymbol } from '~/components/brand/Logo'
import { Kbd, Tooltip } from '~/components/ui'
import { catalog } from '~/catalog'
import { getBackend } from '~/data/persistence'
import { useFavorites } from '~/data/stores/favorites'
import { useReferences } from '~/data/stores/references'
import { updateSettings, useSettings } from '~/data/stores/settings'
import { cn } from '~/lib/utils'
import { navGroups, settingsNav, type NavItem } from './navigation'
import { useResolvedTheme } from './preferences'
import { useShell } from './shell-context'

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
  const dot = (
    <span
      className={cn(
        'size-1.5 shrink-0 rounded-full',
        !driver ? 'bg-fg-subtle' : driver.degraded ? 'bg-warning' : 'bg-success',
      )}
    />
  )
  if (collapsed)
    return (
      <Tooltip content={label} side="right">
        <span tabIndex={0} className="grid size-9 place-items-center rounded-md focus-visible:outline-2 focus-visible:outline-ring">
          {dot}
        </span>
      </Tooltip>
    )
  return (
    // min-w-0 + flex-1 let the label give up space (truncating) instead of pushing
    // the theme and collapse buttons past the sidebar edge — e.g. when translated.
    <div className="flex min-w-0 flex-1 items-center gap-2 py-1 pl-2.5 text-xs text-fg-subtle" aria-live="polite">
      {dot}
      <span className="truncate" title={label}>
        {label}
      </span>
    </div>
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
  const Icon = item.icon
  const link = (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={cn(
        'group relative flex h-8 items-center gap-2.5 rounded-md text-sm transition-colors duration-150',
        'outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring',
        collapsed ? 'w-9 justify-center' : 'px-2.5',
        active ? 'bg-muted text-fg' : 'text-fg-muted hover:bg-muted/60 hover:text-fg',
      )}
    >
      {active && (
        <motion.span
          layoutId="nav-stylus"
          aria-hidden
          transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
          className="absolute top-1.5 bottom-1.5 -left-2 w-[3px] rounded-r-full bg-primary-emphasis"
        />
      )}
      <Icon className={cn('size-4 shrink-0', active ? 'text-fg' : 'text-fg-subtle group-hover:text-fg-muted')} aria-hidden />
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{item.label}</span>
          {count !== undefined && <span className="font-mono text-2xs leading-none text-fg-subtle tabular-nums">{count}</span>}
        </>
      )}
    </Link>
  )
  if (!collapsed) return link
  return (
    <Tooltip content={item.label} shortcut={item.shortcut.toUpperCase()} side="right">
      {link}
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
  const { data: settings } = useSettings()

  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-(--layout-header) shrink-0 items-center', collapsed ? 'justify-center' : 'px-4')}>
        <Link
          to="/"
          onClick={onNavigate}
          className="rounded-md outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          aria-label="THOTH: início"
        >
          {collapsed ? <ThothSymbol size={22} /> : <ThothLogo size={20} />}
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar navegação"
            className="-mr-1.5 ml-auto grid size-8 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <div className={cn('pb-2', collapsed ? 'flex justify-center' : 'px-3')}>
        {collapsed ? (
          <Tooltip content="Buscar" shortcut="Ctrl K" side="right">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Buscar"
              className="grid size-9 place-items-center rounded-md border border-border bg-surface text-fg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Search className="size-4" aria-hidden />
            </button>
          </Tooltip>
        ) : (
          <button
            type="button"
            onClick={() => {
              onNavigate?.()
              setPaletteOpen(true)
            }}
            className="flex h-8 w-full items-center gap-2 rounded-md border border-border bg-surface px-2.5 text-sm text-fg-subtle shadow-highlight transition-colors hover:border-border-strong hover:text-fg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Search className="size-3.5" aria-hidden />
            <span className="flex-1 text-left">Buscar…</span>
            <Kbd keys="mod+k" className="pointer-coarse:hidden" />
          </button>
        )}
      </div>

      <nav aria-label="Principal" className={cn('min-h-0 flex-1 overflow-y-auto pb-4', collapsed ? 'px-2.5' : 'px-3')}>
        {navGroups.map((group) => (
          <div key={group.label} className="mt-4 first:mt-2">
            {collapsed ? (
              <div className="mx-auto mb-2 h-px w-5 bg-border" aria-hidden />
            ) : (
              <div className="inscription mb-1.5 px-2.5 text-fg-subtle/80">{group.label}</div>
            )}
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => (
                <li key={item.id} className={collapsed ? 'flex justify-center' : ''}>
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

      <div className={cn('flex shrink-0 flex-col gap-0.5 border-t border-border py-3', collapsed ? 'items-center px-2.5' : 'px-3')}>
        <NavLink
          item={settingsNav}
          active={isActive(pathname, settingsNav.to)}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
        <div className={cn('flex items-center gap-1', collapsed ? 'flex-col' : 'justify-between')}>
          <StorageStatus collapsed={collapsed} />
          <div className={cn('flex shrink-0 items-center gap-0.5', collapsed && 'flex-col')}>
            <Tooltip content={theme === 'dark' ? 'Tema claro' : 'Tema escuro'} shortcut="T" side={collapsed ? 'right' : 'top'}>
              <button
                type="button"
                onClick={() => updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' })}
                aria-label={theme === 'dark' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}
                className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
              >
                {theme === 'dark' ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
              </button>
            </Tooltip>
            {!onNavigate && (
              <Tooltip content={settings.sidebarCollapsed ? 'Abrir menu lateral' : 'Recolher menu lateral'} shortcut="[" side={collapsed ? 'right' : 'top'}>
                <button
                  type="button"
                  onClick={() => updateSettings({ sidebarCollapsed: !settings.sidebarCollapsed })}
                  aria-label={settings.sidebarCollapsed ? 'Abrir menu lateral' : 'Recolher menu lateral'}
                  className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {settings.sidebarCollapsed ? <PanelLeftOpen className="size-4" aria-hidden /> : <PanelLeftClose className="size-4" aria-hidden />}
                </button>
              </Tooltip>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function Sidebar() {
  const { data } = useSettings()
  const collapsed = data.sidebarCollapsed
  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 border-r border-border bg-background-subtle transition-[width] duration-200 ease-standard lg:block',
        collapsed ? 'w-(--layout-sidebar-collapsed)' : 'w-(--layout-sidebar)',
      )}
    >
      <SidebarContent collapsed={collapsed} />
    </aside>
  )
}
