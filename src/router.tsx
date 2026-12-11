import { createRouter, type AnyRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { RouteError, reloadOnStaleChunks } from '~/components/app/route-states'
import { NotFound } from '~/components/app/route-states'
import { quietSkippedViewTransitions } from '~/lib/view-transitions'

/**
 * Gallery cards skip off-screen rendering (cv-auto in app.css) only after a page has laid
 * them all out once, so each card's real height is remembered. Off while a navigation
 * lands; back on two frames after it, past the scroll restoration.
 */
function settleCardsAfterNavigation(router: Pick<AnyRouter, 'subscribe'>) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const settle = () => requestAnimationFrame(() => requestAnimationFrame(() => (root.dataset.cardsSettled = '')))
  router.subscribe('onBeforeNavigate', () => delete root.dataset.cardsSettled)
  router.subscribe('onResolved', settle)
  // The first page comes from the server with every card already laid out: no navigation event.
  settle()
}

export function getRouter() {
  reloadOnStaleChunks()
  quietSkippedViewTransitions()
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: 'intent',
    // No cross-fade between pages: the old page and the new one faded at the same time, one over the
    // other, and leaving a piece looked like its big preview shrinking into the card. The new page
    // still comes in with its own entrance (.page-enter), with nothing of the old one on top.
    defaultViewTransition: false,
    defaultErrorComponent: RouteError,
    defaultNotFoundComponent: NotFound,
  })
  settleCardsAfterNavigation(router)
  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
