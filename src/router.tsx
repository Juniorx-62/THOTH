import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { RouteError, reloadOnStaleChunks } from '~/components/app/route-states'
import { NotFound } from '~/components/app/route-states'
import { quietSkippedViewTransitions } from '~/lib/view-transitions'

export function getRouter() {
  reloadOnStaleChunks()
  quietSkippedViewTransitions()
  return createRouter({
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
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
