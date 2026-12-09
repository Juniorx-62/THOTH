import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  BookOpen01Icon,
  Cancel01Icon,
  CreditCardIcon,
  DashboardSpeed02Icon,
  FolderKanbanIcon,
  InboxIcon,
  Menu01Icon,
  Notification01Icon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  Rocket01Icon,
  Search01Icon,
  Settings01Icon,
  UnfoldMoreIcon,
  UserMultipleIcon,
} from '@hugeicons/core-free-icons'
import { Avatar } from '../parts'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

interface Item {
  id: string
  label: string
  icon: ReactNode
  count?: number
  /** Something needs attention — shown as a dot when the sidebar is collapsed. */
  alert?: boolean
}

const groups: Array<{ label: string; items: Item[] }> = [
  {
    label: 'Espaço de trabalho',
    items: [
      { id: 'overview', label: 'Visão geral', icon: <HugeiconsIcon icon={DashboardSpeed02Icon} aria-hidden /> },
      { id: 'inbox', label: 'Caixa de entrada', icon: <HugeiconsIcon icon={InboxIcon} aria-hidden />, count: 4, alert: true },
      { id: 'projects', label: 'Projetos', icon: <HugeiconsIcon icon={FolderKanbanIcon} aria-hidden />, count: 12 },
      { id: 'deploys', label: 'Publicações', icon: <HugeiconsIcon icon={Rocket01Icon} aria-hidden /> },
    ],
  },
  {
    label: 'Organização',
    items: [
      { id: 'members', label: 'Membros', icon: <HugeiconsIcon icon={UserMultipleIcon} aria-hidden /> },
      { id: 'billing', label: 'Cobrança', icon: <HugeiconsIcon icon={CreditCardIcon} aria-hidden />, alert: true },
      { id: 'docs', label: 'Documentação', icon: <HugeiconsIcon icon={BookOpen01Icon} aria-hidden /> },
      { id: 'settings', label: 'Configurações', icon: <HugeiconsIcon icon={Settings01Icon} aria-hidden /> },
    ],
  },
]

const MIN = 200
const MAX = 360
const DEFAULT = 248
const COLLAPSED = 56

/**
 * Application shell: the sidebar collapses to an icon rail that peeks open on
 * hover, can be resized by dragging (or with ← → on its edge), and becomes an
 * off-canvas drawer when the frame is narrow.
 */
export default function AppShellLayout() {
  const [active, setActive] = useState('projects')
  const [collapsed, setCollapsed] = useState(false)
  const [width, setWidth] = useState(DEFAULT)
  const [peek, setPeek] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const peekTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const drag = useRef<{ x: number; w: number } | null>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)

  useEffect(() => () => clearTimeout(peekTimer.current), [])

  // Closing the drawer returns focus to the button that opened it.
  useEffect(() => {
    if (wasOpen.current && !drawer) menuButton.current?.focus()
    wasOpen.current = drawer
  }, [drawer])

  const expanded = !collapsed || peek
  const go = (id: string) => {
    setActive(id)
    setDrawer(false)
  }

  // Hover intent: peek only after a short pause so passing the rail does nothing.
  const onEnter = () => {
    if (!collapsed) return
    clearTimeout(peekTimer.current)
    peekTimer.current = setTimeout(() => setPeek(true), 180)
  }
  const onLeave = () => {
    clearTimeout(peekTimer.current)
    setPeek(false)
  }

  const onResizeStart = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, w: width }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onResizeMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    // The gallery frame may be scaled; measure the drag in the frame's own pixels.
    const scale = e.currentTarget.getBoundingClientRect().width / e.currentTarget.offsetWidth || 1
    setWidth(Math.min(MAX, Math.max(MIN, drag.current.w + (e.clientX - drag.current.x) / scale)))
  }
  const onResizeKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 48 : 16
    if (e.key === 'ArrowLeft') setWidth((w) => Math.max(MIN, w - step))
    else if (e.key === 'ArrowRight') setWidth((w) => Math.min(MAX, w + step))
    else if (e.key === 'Home') setWidth(MIN)
    else if (e.key === 'End') setWidth(MAX)
    else return
    e.preventDefault()
  }

  const current = groups.flatMap((g) => g.items).find((i) => i.id === active)!

  const nav = (mode: 'rail' | 'full') => (
    <nav aria-label="Principal" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 py-3 [scrollbar-width:none]">
      {groups.map((g) => (
        <div key={g.label} className="flex flex-col gap-0.5">
          <span className={cx('px-2 pb-1 font-mono text-2xs tracking-inscription whitespace-nowrap text-fg-subtle uppercase', mode === 'rail' && 'sr-only')}>
            {g.label}
          </span>
          {g.items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              aria-current={active === item.id ? 'page' : undefined}
              title={mode === 'rail' ? item.label : undefined}
              className={cx(
                'relative flex h-8 shrink-0 items-center gap-2.5 rounded-md px-2.5 text-sm whitespace-nowrap transition-colors [&>svg]:size-4 [&>svg]:shrink-0',
                'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                active === item.id ? 'bg-muted text-fg' : 'text-fg-muted hover:bg-muted/60 hover:text-fg',
              )}
            >
              {item.icon}
              <span className={cx('min-w-0 flex-1 truncate text-left', mode === 'rail' && 'sr-only')}>{item.label}</span>
              {mode === 'full' && item.count !== undefined && (
                <span className="rounded-md bg-background-subtle px-1.5 font-mono text-2xs leading-5 text-fg-muted tabular-nums">{item.count}</span>
              )}
              {item.alert && (
                <span
                  aria-label="Precisa de atenção"
                  className={cx('size-1.5 shrink-0 rounded-full bg-warning', mode === 'rail' && 'absolute top-1.5 right-1.5')}
                />
              )}
            </button>
          ))}
        </div>
      ))}
    </nav>
  )

  const workspace = (mode: 'rail' | 'full') => (
    <button
      type="button"
      className="flex h-11 shrink-0 items-center gap-2.5 border-b border-border px-3 text-left transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-md bg-primary text-2xs font-semibold text-primary-fg">N</span>
      {mode === 'rail' && <span className="sr-only">Northwind</span>}
      {mode === 'full' && (
        <>
          <span className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="truncate text-sm font-semibold">Northwind</span>
            <span className="truncate text-2xs text-fg-subtle">Pro · 14 membros</span>
          </span>
          <HugeiconsIcon icon={UnfoldMoreIcon} className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />
        </>
      )}
      <span className="sr-only">, trocar de espaço de trabalho</span>
    </button>
  )

  return (
    <div className="@container relative flex min-h-full flex-col bg-background text-fg">
      {/* At least 640 px, and the whole screen when there is more (full screen): the content scrolls inside. */}
      <div className="flex h-0 min-h-[640px] flex-1">
        {/* Desktop sidebar: a fixed-width slot; the panel inside may overlay the content while peeking. */}
        <aside
          aria-label="Barra lateral"
          className="relative hidden shrink-0 transition-[width] duration-200 ease-out @3xl:block"
          style={{ width: collapsed ? COLLAPSED : width }}
          onPointerEnter={onEnter}
          onPointerLeave={onLeave}
        >
          <div
            className={cx(
              'absolute inset-y-0 left-0 z-20 flex flex-col overflow-hidden border-r border-border bg-background-subtle transition-[width,box-shadow] duration-200 ease-out',
              collapsed && peek && 'shadow-xl',
            )}
            style={{ width: expanded ? width : COLLAPSED }}
          >
            {workspace(expanded ? 'full' : 'rail')}
            {nav(expanded ? 'full' : 'rail')}
            <div className="flex shrink-0 items-center gap-2 border-t border-border p-2">
              <button
                type="button"
                onClick={() => {
                  setCollapsed(!collapsed)
                  setPeek(false)
                }}
                aria-label={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
                aria-expanded={!collapsed}
                className="grid size-8 shrink-0 place-items-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
              >
                {/* Hugeicons names these by the panel's state: PanelLeftClose draws "›" (expand), PanelLeftOpen draws "‹" (collapse). */}
                <HugeiconsIcon icon={collapsed ? PanelLeftCloseIcon : PanelLeftOpenIcon} aria-hidden className="size-4" />
              </button>
              {expanded && <span className="truncate text-xs text-fg-subtle">{collapsed ? 'Clique para manter aberta' : 'Arraste a borda para ajustar'}</span>}
            </div>
          </div>
          {!collapsed && (
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Redimensionar barra lateral"
              aria-valuemin={MIN}
              aria-valuemax={MAX}
              aria-valuenow={Math.round(width)}
              tabIndex={0}
              onPointerDown={onResizeStart}
              onPointerMove={onResizeMove}
              onPointerUp={() => (drag.current = null)}
              onDoubleClick={() => setWidth(DEFAULT)}
              onKeyDown={onResizeKey}
              className="absolute inset-y-0 -right-1 z-30 w-2 cursor-col-resize touch-none outline-none after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2 after:transition-colors hover:after:bg-primary focus-visible:after:w-0.5 focus-visible:after:bg-ring"
            />
          )}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border px-4">
            <button
              ref={menuButton}
              type="button"
              onClick={() => setDrawer(true)}
              aria-label="Abrir navegação"
              aria-expanded={drawer}
              className="-ml-1 grid size-8 place-items-center rounded-md text-fg-muted hover:bg-muted hover:text-fg @3xl:hidden"
            >
              <HugeiconsIcon icon={Menu01Icon} aria-hidden className="size-4" />
            </button>
            <nav aria-label="Trilha de navegação" className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
              <span className="hidden text-fg-subtle @md:inline">Northwind</span>
              <span className="hidden text-fg-subtle @md:inline" aria-hidden>
                /
              </span>
              <span aria-current="page" className="truncate font-medium">
                {current.label}
              </span>
            </nav>
            <span className="hidden h-8 w-56 items-center gap-2 rounded-md border border-border bg-surface px-2.5 text-sm text-fg-subtle @2xl:flex">
              <HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5" /> Buscar
              <kbd className="ml-auto font-mono text-2xs">Ctrl K</kbd>
            </span>
            <span className="relative grid size-8 place-items-center rounded-md text-fg-muted">
              <HugeiconsIcon icon={Notification01Icon} aria-hidden className="size-4" />
              <span aria-hidden className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-warning" />
            </span>
            <Avatar name="Ana Souza" src="/fotos/pessoas/ana.webp" />
          </header>

          <main className="min-h-0 flex-1 overflow-y-auto p-4 @3xl:p-6">
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">{current.label}</h1>
                  <p className="text-sm text-fg-muted">A estrutura fica parada; só esta área muda de uma página para outra.</p>
                </div>
                <span className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-fg">Novo projeto</span>
              </div>
              <div className="grid grid-cols-1 gap-3 @xl:grid-cols-2 @5xl:grid-cols-3">
                {['Site institucional', 'Serviço de cobrança', 'App para celular', 'Tokens de design', 'Portal de documentação', 'Página de status'].map((p, i) => (
                  <div key={p} className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">{p}</span>
                      <span className={cx('size-2 rounded-full', i % 4 === 2 ? 'bg-warning' : 'bg-success')} aria-hidden />
                    </div>
                    <span className="text-xs text-fg-subtle">Publicado há {i + 2} h · main</span>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                      <span className="block h-full rounded-full bg-primary/70" style={{ width: `${40 + ((i * 17) % 55)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Narrow frames: the same navigation as an off-canvas drawer inside the frame. */}
      {drawer && (
        <div className="absolute inset-0 z-40 @3xl:hidden">
          <button type="button" aria-label="Fechar navegação" className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navegação"
            onKeyDown={(e) => e.key === 'Escape' && setDrawer(false)}
            className="absolute inset-y-0 left-0 flex w-[min(280px,85%)] flex-col border-r border-border-strong bg-background-subtle shadow-xl">
            <div className="flex items-center">
              <div className="min-w-0 flex-1">{workspace('full')}</div>
              <button
                type="button"
                onClick={() => setDrawer(false)}
                aria-label="Fechar navegação"
                className="mr-2 grid size-8 place-items-center rounded-md text-fg-muted hover:bg-muted hover:text-fg"
                autoFocus
              >
                <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-4" />
              </button>
            </div>
            {nav('full')}
          </div>
        </div>
      )}
    </div>
  )
}
