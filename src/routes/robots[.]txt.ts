import { createFileRoute } from '@tanstack/react-router'
import { crawlerFileHeaders, robotsTxt } from '~/features/seo/sitemap'

/** /robots.txt: everything may be crawled; private pages opt out with a noindex meta instead. */
export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () => new Response(robotsTxt(), { headers: crawlerFileHeaders('text/plain; charset=utf-8') }),
    },
  },
})
