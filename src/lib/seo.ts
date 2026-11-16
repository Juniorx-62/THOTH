/**
 * Builds the <head> of a page for search engines and link previews: title,
 * description, canonical URL, robots, Open Graph, Twitter card and JSON-LD.
 *
 * TanStack merges `head()` from the root to the leaf: the deepest route wins
 * for `title` and for any meta with the same `name` / `property`, but links are
 * concatenated. So only leaf routes call `pageHead` (one canonical per page),
 * and the root keeps just the site-wide tags.
 */
import type { JSX } from 'react'
import { SITE_IMAGE, SITE_LANGUAGE, SITE_LOCALE, SITE_NAME, SITE_URL, absoluteUrl } from './site'

type JsonLd = Record<string, unknown>
type MetaTag = JSX.IntrinsicElements['meta']
type LinkTag = JSX.IntrinsicElements['link']

/**
 * TanStack renders a `{ 'script:ld+json': data }` meta entry as an escaped
 * <script type="application/ld+json"> in the head (router-core, headContentUtils),
 * but the `head()` option's type only lists <meta> attributes.
 */
const ldJson = (data: JsonLd) => ({ 'script:ld+json': data }) as unknown as MetaTag

export interface PageSeo {
  /** Full document title, already with the site name. */
  title: string
  /** 50–160 characters: what the page offers, in plain Portuguese. */
  description: string
  /** Canonical path of the page, without query string ("/components/button"). */
  path: string
  /** Pages that only make sense with the visitor's own data (favorites, settings). */
  noindex?: boolean
  type?: 'website' | 'article'
  image?: { url: string; width: number; height: number; alt: string }
  jsonLd?: JsonLd[]
}

/** Shortens text to `max` characters on a word boundary, for meta descriptions. */
export function clip(text: string, max = 160) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const at = cut.lastIndexOf(' ')
  return `${(at > max * 0.6 ? cut.slice(0, at) : cut).replace(/[\s,;:.(–-]+$/, '')}…`
}

export function pageHead({ title, description, path, noindex, type = 'website', image = SITE_IMAGE, jsonLd = [] }: PageSeo): {
  meta: MetaTag[]
  links: LinkTag[]
} {
  const url = absoluteUrl(path)
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { name: 'robots', content: noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large' },
      { property: 'og:type', content: type },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:locale', content: SITE_LOCALE },
      { property: 'og:url', content: url },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:image', content: image.url },
      { property: 'og:image:width', content: String(image.width) },
      { property: 'og:image:height', content: String(image.height) },
      { property: 'og:image:alt', content: image.alt },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image.url },
      { name: 'twitter:image:alt', content: image.alt },
      ...(noindex ? [] : jsonLd.map(ldJson)),
    ],
    links: noindex ? [] : [{ rel: 'canonical', href: url }],
  }
}

/* ------------------------------------------------------------- JSON-LD */

const WEBSITE_ID = `${SITE_URL}/#website`

export function websiteLd(description: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    alternateName: `${SITE_NAME}, laboratório de design de interfaces`,
    url: `${SITE_URL}/`,
    description,
    inLanguage: SITE_LANGUAGE,
  }
}

/** A tool that runs in the browser, free to use (no price or ratings are claimed). */
export function webAppLd({ name, description, path }: { name: string; description: string; path: string }): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url: absoluteUrl(path),
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Navegador',
    inLanguage: SITE_LANGUAGE,
    isAccessibleForFree: true,
    isPartOf: { '@id': WEBSITE_ID },
  }
}

export interface Crumb {
  name: string
  path: string
}

/** Mirrors the breadcrumb shown in the page header (Início › Seção › Página). */
export function breadcrumbLd(crumbs: Crumb[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  }
}

/** A section page that lists catalogue items, with the list it shows. */
export function collectionLd({ name, description, path, items }: { name: string; description: string; path: string; items: Crumb[] }): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: absoluteUrl(path),
    inLanguage: SITE_LANGUAGE,
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        url: absoluteUrl(item.path),
      })),
    },
  }
}
