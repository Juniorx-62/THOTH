import { createFileRoute } from '@tanstack/react-router'
import { llmsTxt } from '~/features/seo/llms'
import { crawlerFileHeaders } from '~/features/seo/sitemap'

/** /llms.txt: plain-text map of the site for AI assistants (see ~/features/seo/llms). */
export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: () => new Response(llmsTxt(), { headers: crawlerFileHeaders('text/plain; charset=utf-8') }),
    },
  },
})
