/**
 * Novidades: the pieces in the order they arrived, from each piece's own `addedAt`, so the list and the
 * RSS feed (/novidades.xml) never need a hand-kept changelog.
 */
import { catalogIndex } from '~/catalog/catalog-index'
import { kitItems } from '~/catalog/kit'
import { SITE_NAME, absoluteUrl } from '~/lib/site'

export type NewsKind = 'component' | 'kit' | 'animation' | 'layout'

export interface NewsItem {
  kind: NewsKind
  id: string
  name: string
  description: string
  /** ISO date. */
  addedAt: string
  path: string
}

export const NEWS_KIND_LABEL: Record<NewsKind, string> = {
  component: 'Componente React',
  kit: 'Orthos UI (HTML)',
  animation: 'Animação',
  layout: 'Modelo de tela',
}

function allNews(): NewsItem[] {
  return [
    ...catalogIndex.components.map((c) => ({ kind: 'component' as const, id: c.id, name: c.name, description: c.description, addedAt: c.addedAt ?? '', path: `/components/${c.id}` })),
    ...kitItems.map((k) => ({ kind: 'kit' as const, id: k.id, name: k.name, description: k.description, addedAt: k.addedAt ?? '', path: `/kit/${k.id}` })),
    ...catalogIndex.animations.map((a) => ({ kind: 'animation' as const, id: a.id, name: a.name, description: a.description, addedAt: a.addedAt ?? '', path: `/animations/${a.id}` })),
    ...catalogIndex.layouts.map((l) => ({ kind: 'layout' as const, id: l.id, name: l.name, description: l.description, addedAt: l.addedAt ?? '', path: `/layouts/${l.id}` })),
  ]
}

const ORDER: NewsKind[] = ['component', 'kit', 'animation', 'layout']
const dated = (i: NewsItem) => !Number.isNaN(Date.parse(i.addedAt))
const byKindThenName = (a: NewsItem, b: NewsItem) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || a.name.localeCompare(b.name, 'pt-BR')

/** Every piece with a date, newest first (same day: by kind, then name). */
export function newsItems(): NewsItem[] {
  return allNews()
    .filter(dated)
    .sort((a, b) => b.addedAt.slice(0, 10).localeCompare(a.addedAt.slice(0, 10)) || byKindThenName(a, b))
}

/**
 * Pieces with no `addedAt` (they came before the dates were kept, or from an import that has none): /novidades
 * lists them at the end, by kind and name, instead of dropping them. The RSS feed keeps only dated pieces.
 */
export function undatedNewsItems(): NewsItem[] {
  return allNews()
    .filter((i) => !dated(i))
    .map((i) => ({ ...i, addedAt: '' }))
    .sort(byKindThenName)
}

const escapeXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** RSS 2.0 with the 60 newest pieces. */
export function newsRss() {
  const items = newsItems().slice(0, 60)
  const updated = items[0] ? new Date(items[0].addedAt).toUTCString() : new Date(0).toUTCString()
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '<channel>',
    `  <title>${escapeXml(`${SITE_NAME}: novidades`)}</title>`,
    `  <link>${absoluteUrl('/novidades')}</link>`,
    `  <atom:link href="${absoluteUrl('/novidades.xml')}" rel="self" type="application/rss+xml" />`,
    '  <description>Componentes, peças em HTML, animações e modelos de tela que chegaram ao THOTH.</description>',
    '  <language>pt-BR</language>',
    `  <lastBuildDate>${updated}</lastBuildDate>`,
    ...items.map((i) =>
      [
        '  <item>',
        `    <title>${escapeXml(`${i.name} (${NEWS_KIND_LABEL[i.kind]})`)}</title>`,
        `    <link>${absoluteUrl(i.path)}</link>`,
        `    <guid isPermaLink="true">${absoluteUrl(i.path)}</guid>`,
        `    <category>${escapeXml(NEWS_KIND_LABEL[i.kind])}</category>`,
        `    <pubDate>${new Date(i.addedAt).toUTCString()}</pubDate>`,
        `    <description>${escapeXml(i.description)}</description>`,
        '  </item>',
      ].join('\n'),
    ),
    '</channel>',
    '</rss>',
    '',
  ].join('\n')
}
