import { createFileRoute } from '@tanstack/react-router'
import { pieceMarkdownResponse } from '~/features/seo/piece-markdown'

/** /kit/<id>.md: the full specification of the piece in Markdown (see ~/features/seo/piece-markdown). */
export const Route = createFileRoute('/kit/{$kitId}.md')({
  server: {
    handlers: {
      GET: ({ params }) => pieceMarkdownResponse('kit', params.kitId),
    },
  },
})
