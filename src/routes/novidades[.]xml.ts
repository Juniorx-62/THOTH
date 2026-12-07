import { createFileRoute } from '@tanstack/react-router'
import { newsRss } from '~/features/seo/news'
import { crawlerFileHeaders } from '~/features/seo/sitemap'

/** /novidades.xml: RSS of the newest pieces (see ~/features/seo/news). */
export const Route = createFileRoute('/novidades.xml')({
  server: {
    handlers: {
      GET: () => new Response(newsRss(), { headers: crawlerFileHeaders('application/rss+xml; charset=utf-8') }),
    },
  },
})
