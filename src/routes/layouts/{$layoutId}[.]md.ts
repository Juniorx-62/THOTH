import { createFileRoute } from '@tanstack/react-router'
import { pieceMarkdownResponse } from '~/features/seo/piece-markdown'

/** /layouts/<id>.md: the full specification of the piece in Markdown (see ~/features/seo/piece-markdown). */
export const Route = createFileRoute('/layouts/{$layoutId}.md')({
  server: {
    handlers: {
      GET: ({ params }) => pieceMarkdownResponse('layout', params.layoutId),
    },
  },
})
