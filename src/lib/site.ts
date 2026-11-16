/**
 * Public identity of the site: the production address used in canonical URLs,
 * the sitemap, robots.txt and Open Graph tags. Set VITE_SITE_URL to move the
 * site to another domain (e.g. a custom one); every absolute URL follows it.
 */
const envUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim()

export const SITE_URL = (envUrl || 'https://thoth-lab.vercel.app').replace(/\/+$/, '')
export const SITE_NAME = 'THOTH'
export const SITE_LANGUAGE = 'pt-BR'
export const SITE_LOCALE = 'pt_BR'
export const SITE_TAGLINE = 'Laboratório de design de interfaces'
export const SITE_DESCRIPTION =
  'Componentes React e em HTML puro, animações e modelos de tela com prévia ao vivo, código pronto para copiar e explicações em português.'

/** Default share image (1200 × 630), used by every page that has no image of its own. */
export const SITE_IMAGE = {
  url: `${SITE_URL}/og/thoth.jpg`,
  width: 1200,
  height: 630,
  alt: 'THOTH, laboratório de design de interfaces: componentes, animações e modelos de tela com código pronto',
}

/** Absolute URL for a path of this site. */
export function absoluteUrl(path: string) {
  return SITE_URL + (path.startsWith('/') ? path : `/${path}`)
}
