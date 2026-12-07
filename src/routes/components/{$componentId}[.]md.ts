import { createFileRoute } from '@tanstack/react-router'
import { pieceMarkdownResponse } from '~/features/seo/piece-markdown'

/** /components/<id>.md: the full specification of the piece in Markdown (see ~/features/seo/piece-markdown). */
export const Route = createFileRoute('/components/{$componentId}.md')({
  server: {
    handlers: {
      GET: ({ params }) => pieceMarkdownResponse('component', params.componentId),
    },
  },
})
