import { useEffect, useState } from 'react'
import { Link, useMatches } from '@tanstack/react-router'
import { cn } from '~/lib/utils'
import { HugeiconsIcon } from '@hugeicons/react'
import { Home01Icon, KeyboardIcon, Menu01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { Breadcrumbs, Tooltip } from '~/components/ui'
import { ThothSymbol } from '~/components/brand/Logo'
import { useShell } from './shell-context'

export interface CrumbData {
  label: string
  to?: string
}

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    /** Parent trail shown before the page title. */
    trail?: CrumbData[]
    /** Page title in the breadcrumb (static routes). */
    crumb?: string
    /** Hide the global header breadcrumb (full-bleed tools manage their own). */
    fullBleed?: boolean
  }
}

function useBreadcrumbs(): CrumbData[] {
  const matches = useMatches()
  const leaf = matches[matches.length - 1]
  if (!leaf) return []
  const data = leaf.loaderData as { crumb?: string } | undefined
  const title = data?.crumb ?? leaf.staticData?.crumb
  const trail = leaf.staticData?.trail ?? []
  return [...trail, ...(title ? [{ label: title }] : [])]
}

export function Header() {
  const { setPaletteOpen, setShortcutsOpen, mobileNavOpen, setMobileNavOpen } = useShell()
  const crumbs = useBreadcrumbs()
  // Separate the sticky header from content only once something scrolls under it.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex h-(--layout-header) shrink-0 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md transition-shadow duration-200 sm:px-6',
        scrolled && 'shadow-sm',
      )}
    >
      <button
        type="button"
        onClick={() => setMobileNavOpen(true)}
        aria-label="Abrir navegação"
        aria-expanded={mobileNavOpen}
        className="-ml-1.5 grid size-8 pointer-coarse:size-11 place-items-center rounded-md text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring lg:hidden"
      >
        <HugeiconsIcon icon={Menu01Icon} className="size-4" aria-hidden />
      </button>
      <Link to="/" aria-label="THOTH: início" className="grid size-8 pointer-coarse:size-11 place-items-center rounded-md focus-visible:outline-2 focus-visible:outline-ring lg:hidden">
        <ThothSymbol size={20} />
      </Link>

      {/* One line always; on a phone the level above › current page (the way back), truncated if long; the
          logo beside it already leads home, so the Início icon steps aside.
          A group name that is not a link ("Biblioteca") and its separator are hidden there by CSS, so the
          server render (which can't know the width) never shows it for a moment. */}
      <Breadcrumbs
        className="min-w-0 flex-1 [&_ol]:flex-nowrap [&_ol>li:not(:last-child)]:shrink-0 max-sm:[&_ol>li:nth-child(-n+2):not(:last-child)]:hidden max-sm:[&_ol>li:not(:nth-child(-n+2)):not(:nth-last-child(-n+3))]:hidden max-sm:[&_ol>li:not([aria-hidden]):not(:has(a)):not(:last-child)]:hidden max-sm:[&_ol>li:not([aria-hidden]):not(:has(a)):not(:last-child)+li]:hidden"
        maxItems={3}
        items={[{ label: 'Início', href: '/', icon: <HugeiconsIcon icon={Home01Icon} aria-hidden /> }, ...crumbs.map((c) => ({ label: c.label, href: c.to }))]}
        renderLink={(crumb, className) => (
          <Link
            to={crumb.href!}
            className={cn(className, 'relative after:absolute after:-inset-x-1.5 after:-inset-y-2')}
            aria-label={crumb.label === 'Início' ? 'Início' : undefined}
          >
            {crumb.icon}
            {crumb.label !== 'Início' && crumb.label}
          </Link>
        )}
      />

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          aria-label="Buscar"
          className="grid size-8 pointer-coarse:size-11 place-items-center rounded-md text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring lg:hidden"
        >
          <HugeiconsIcon icon={Search01Icon} className="size-4" aria-hidden />
        </button>
        <Tooltip content="Atalhos de teclado" shortcut="?" side="bottom">
          <button
            type="button"
            onClick={() => setShortcutsOpen(true)}
            aria-label="Atalhos de teclado"
            className="hidden size-8 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring sm:pointer-fine:grid"
          >
            <HugeiconsIcon icon={KeyboardIcon} className="size-4" aria-hidden />
          </button>
        </Tooltip>
      </div>
    </header>
  )
}
