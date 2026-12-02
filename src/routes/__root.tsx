/// <reference types="vite/client" />
import { HeadContent, Outlet, ScriptOnce, Scripts, createRootRoute, useLocation } from '@tanstack/react-router'
import { useEffect, type ReactNode } from 'react'
import { colors } from '@brand/tokens/source'
import { AppShell } from '~/components/app/AppShell'
import { PreferencesProvider, themeBootScript } from '~/components/app/preferences'
import { NotFound } from '~/components/app/route-states'
import { rootTitle } from '~/lib/not-found-title'
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from '~/lib/site'
import appCss from '~/styles/app.css?url'
import geistLatin from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url'
import geistMonoLatin from '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2?url'

export const Route = createRootRoute({
  head: (ctx) => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      // Fallbacks for pages without their own head (e.g. "not found"); every page sets its own via ~/features/seo.
      { title: rootTitle(ctx, `${SITE_NAME} · ${SITE_TAGLINE}`) },
      { name: 'description', content: SITE_DESCRIPTION },
      { name: 'theme-color', content: colors.dark.background },
      { name: 'color-scheme', content: 'dark light' },
    ],
    links: [
      // Both interface fonts start downloading with the page instead of after the stylesheet is parsed: a late
      // swap re-wraps text (labels and code use the mono one) and pushes the content below.
      { rel: 'preload', href: geistLatin, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'preload', href: geistMonoLatin, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: appCss },
      // 48 × 48: search engines want favicons in multiples of 48 px; /favicon.ico is also what browsers ask for by default.
      { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'icon', href: '/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'manifest', href: '/manifest.webmanifest' },
    ],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootLayout() {
  // Suporte offline (ADR 0026): só em produção, para o servidor de desenvolvimento não ser interceptado.
  useEffect(() => {
    if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js').catch(() => {})
  }, [])
  // The full-window site preview (opened in a new tab) is the site alone: no sidebar, no header.
  const bare = useLocation({ select: (l) => l.pathname === '/studio/ver' })
  if (bare) {
    return (
      <PreferencesProvider>
        <Outlet />
      </PreferencesProvider>
    )
  }
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* Server-only: paints the saved theme before the first frame, then removes itself. */}
        <ScriptOnce>{themeBootScript}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
