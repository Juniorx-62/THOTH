import { createFileRoute } from '@tanstack/react-router'
import { pieceMarkdownResponse } from '~/features/seo/piece-markdown'

/** /animations/<id>.md: the full specification of the piece in Markdown (see ~/features/seo/piece-markdown). */
export const Route = createFileRoute('/animations/{$animationId}.md')({
  server: {
    handlers: {
      GET: ({ params }) => pieceMarkdownResponse('animation', params.animationId),
    },
  },
})
