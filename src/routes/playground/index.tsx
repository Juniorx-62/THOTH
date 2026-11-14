import { createFileRoute, redirect } from '@tanstack/react-router'
import { catalog } from '~/catalog'

/** /playground opens the first component; the in-page switcher changes it. */
export const Route = createFileRoute('/playground/')({
  beforeLoad: () => {
    throw redirect({ to: '/playground/$componentId', params: { componentId: catalog.components[0].id }, replace: true })
  },
})
