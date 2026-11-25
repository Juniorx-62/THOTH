import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo } from 'react'
import { decodeState } from '~/features/studio/model'
import { TestSite } from '~/features/studio/TestSite'
import { pageHead } from '~/lib/seo'
import { SITE_NAME } from '~/lib/site'

/** The studio's test site on its own, full window (opened in a new tab). Outside the app shell, noindex. */
export const Route = createFileRoute('/studio/ver')({
  validateSearch: (s: Record<string, unknown>): { d?: string } => ({ d: typeof s.d === 'string' ? s.d : undefined }),
  head: () => pageHead({ title: `Prévia do estúdio · ${SITE_NAME}`, description: 'Prévia em tela cheia de um fundo criado no estúdio.', path: '/studio/ver', noindex: true }),
  component: StudioPreview,
})

function StudioPreview() {
  const { d } = Route.useSearch()
  const state = useMemo(() => decodeState(d), [d])
  return (
    <div className="h-dvh bg-black">
      <TestSite state={state} />
      <Link to="/studio" className="fixed right-3 bottom-3 z-50 rounded-full border border-border-strong bg-surface/95 px-3 py-1.5 text-xs text-fg-muted shadow-lg outline-none backdrop-blur hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
        ← Estúdio
      </Link>
    </div>
  )
}
