import { createFileRoute, redirect } from '@tanstack/react-router'
import { catalogIndex } from '~/catalog/catalog-index'

/** /playground opens the first component; the in-page switcher changes it. */
export const Route = createFileRoute('/playground/')({
  beforeLoad: () => {
    throw redirect({ to: '/playground/$componentId', params: { componentId: catalogIndex.components[0].id }, replace: true })
  },
})
