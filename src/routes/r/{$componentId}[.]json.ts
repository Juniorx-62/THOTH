import { createFileRoute } from '@tanstack/react-router'
import { registryIndexResponse, registryItemResponse } from '~/features/seo/registry'

/** /r/<id>.json: one React component as a shadcn registry item; /r/registry.json lists them (see ~/features/seo/registry). */
export const Route = createFileRoute('/r/{$componentId}.json')({
  server: {
    handlers: {
      GET: ({ params }) => (params.componentId === 'registry' ? registryIndexResponse() : registryItemResponse(params.componentId)),
    },
  },
})
