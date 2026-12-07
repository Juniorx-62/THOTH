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
    defaultViewTransition: true,
    defaultErrorComponent: RouteError,
    defaultNotFoundComponent: NotFound,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
