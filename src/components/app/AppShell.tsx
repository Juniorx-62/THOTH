import { useEffect, type ReactNode } from 'react'
import { useRouter, useRouterState } from '@tanstack/react-router'
import { Drawer, ToastProvider, useToast } from '~/components/ui'
import { dataEvents } from '~/data/events'
import { getBackend } from '~/data/persistence'
import { updateSettings, settingsStore } from '~/data/stores/settings'
import { useHotkeys } from '~/lib/hotkeys'
import { CommandPalette } from './CommandPalette'
import { Header } from './Header'
import { allNavItems } from './navigation'
import { PreferencesProvider, useResolvedTheme } from './preferences'
import { ShellProvider, useShell } from './shell-context'
import { ShortcutsDialog } from './ShortcutsDialog'
import { Sidebar, SidebarContent } from './Sidebar'

/** Surfaces data-layer problems (quota, blocked storage) as toasts. */
function DataNotifications() {
  const { toast } = useToast()
  useEffect(() => {
    const off = dataEvents.on('error', ({ message }) => toast({ title: message, variant: 'error' }))
    void getBackend().then((b) => {
      if (b.driver.name === 'memory')
        toast({
          title: 'O navegador está bloqueando o armazenamento',
          description: 'O que você fizer aqui será perdido ao fechar esta aba. Nas configurações do navegador, permita que este site guarde dados.',
          variant: 'warning',
          duration: 0,
        })
    })
    return () => {
      off()
    }
  }, [toast])
  return null
}

function GlobalHotkeys() {
  const router = useRouter()
  const { setPaletteOpen, setShortcutsOpen, paletteOpen } = useShell()
  const theme = useResolvedTheme()
  const nav = Object.fromEntries(allNavItems.map((n) => [n.shortcut, () => router.history.push(n.to)]))
  useHotkeys(
    {
      'mod+k': () => setPaletteOpen(!paletteOpen),
      '/': () => setPaletteOpen(true),
      '?': () => setShortcutsOpen(true),
      t: () => updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' }),
      '[': () => updateSettings({ sidebarCollapsed: !settingsStore.getSnapshot().data.sidebarCollapsed }),
      ...nav,
    },
    { allowInInputs: ['mod+k'] },
  )
  return null
}

function MobileNav() {
  const { mobileNavOpen, setMobileNavOpen } = useShell()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  useEffect(() => setMobileNavOpen(false), [pathname, setMobileNavOpen])
  return (
    <Drawer open={mobileNavOpen} onOpenChange={setMobileNavOpen} side="left" title="Navegação" hideHeader className="w-[min(288px,86vw)]!">
      <SidebarContent onNavigate={() => setMobileNavOpen(false)} onClose={() => setMobileNavOpen(false)} />
    </Drawer>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <PreferencesProvider>
      <ToastProvider>
        <ShellProvider>
          <a
            href="#main"
            className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-sm text-primary-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Pular para o conteúdo
          </a>
          <div className="flex min-h-dvh">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
              <Header />
              <main id="main" tabIndex={-1} className="flex min-w-0 flex-1 flex-col outline-none">
                {children}
              </main>
            </div>
          </div>
          <MobileNav />
          <CommandPalette />
          <ShortcutsDialog />
          <GlobalHotkeys />
          <DataNotifications />
        </ShellProvider>
      </ToastProvider>
    </PreferencesProvider>
  )
}
