/**
 * The indexable pages of the site, read from the catalogue, and the files that
 * announce them to crawlers (sitemap.xml and robots.txt). Pages built from the
 * visitor's own data (favorites, settings, inspiration) and the Área de testes,
 * a tool view of pages already listed here, stay out: they carry `noindex`.
 */
import { catalog } from '~/catalog'
import { guides } from '~/catalog/guides'
import { ideaTopics } from '~/catalog/ideas'
import { absoluteUrl } from '~/lib/site'

export function indexablePaths(): string[] {
  return [
    '/',
    '/components',
    ...catalog.components.map((c) => `/components/${c.id}`),
    ...catalog.kit.map((k) => `/kit/${k.id}`),
    '/animations',
    ...catalog.animations.map((a) => `/animations/${a.id}`),
    '/layouts',
    ...catalog.layouts.map((l) => `/layouts/${l.id}`),
    '/guides',
    ...guides.map((g) => `/guides/${g.id}`),
    '/novidades',
    '/ideias',
    ...ideaTopics.map((t) => `/ideias/${t.id}`),
    '/code',
    '/design-system',
    '/studio',
  ]
}

const escapeXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function sitemapXml() {
  const urls = indexablePaths()
    .map((path) => `  <url><loc>${escapeXml(absoluteUrl(path))}</loc></url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export function robotsTxt() {
  return ['User-agent: *', 'Allow: /', '', `Sitemap: ${absoluteUrl('/sitemap.xml')}`, ''].join('\n')
}

/** Crawlers re-read these at most daily; a deploy publishes fresh copies anyway. */
export const crawlerFileHeaders = (type: string) => ({
  'content-type': type,
  'cache-control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
})
