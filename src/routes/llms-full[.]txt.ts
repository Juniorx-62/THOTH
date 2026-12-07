import { createFileRoute } from '@tanstack/react-router'
import { llmsFullHeaders, llmsFullTxt } from '~/features/seo/piece-markdown'

/** /llms-full.txt: the summary of every piece, for AI assistants (see ~/features/seo/piece-markdown). */
export const Route = createFileRoute('/llms-full.txt')({
  server: {
    handlers: {
      GET: async () => new Response(await llmsFullTxt(), { headers: llmsFullHeaders() }),
    },
  },
})
