import { createFileRoute } from '@tanstack/react-router'
import { guideMarkdownResponse } from '~/features/seo/guide-markdown'

/** /guides/<id>.md: the guide in Markdown (see ~/features/seo/guide-markdown). */
export const Route = createFileRoute('/guides/{$guideId}.md')({
  server: {
    handlers: {
      GET: ({ params }) => guideMarkdownResponse(params.guideId),
    },
  },
})
