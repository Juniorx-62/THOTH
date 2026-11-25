import type { Reference, ReferenceLogo } from '~/data/types'
import { hashString, hostname } from '~/lib/utils'

/** Logo files of the starter references: extension and which plate reads best (see scripts/fetch-logos.mjs). */
export type LogoEntry = { ext: 'webp' | 'svg'; plate: 'light' | 'dark' }
export type LogoManifest = Record<string, LogoEntry & { source?: string }>

export const LOGO_DIR = '/inspiration/logos'
const TONES = 5
/** Second-level labels that come before a country code: globo.com.br, bbc.co.uk. */
const SECOND_LEVEL = /^(com|co|org|net|gov|edu|ac)$/

/** "Linear" (linear.app), "Stripe" (docs.stripe.com), "Globo" (g1.globo.com.br). Falls back to the host. */
export function siteName(url: string): string {
  const host = hostname(url)
  const parts = host.split('.')
  if (parts.length < 2 || parts.every((p) => /^\d+$/.test(p))) return host
  let i = parts.length - 2
  if (i > 0 && SECOND_LEVEL.test(parts[i]) && parts[parts.length - 1].length === 2) i--
  const label = parts[i]
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export type ResolvedLogo =
  | { kind: 'file'; src: string; plate: 'light' | 'dark' }
  | { kind: 'url'; src: string }
  | { kind: 'monogram'; letter: string; tone: number }

export function monogram(url: string): { letter: string; tone: number } {
  const name = siteName(url)
  const letter = (name.match(/[\p{L}\p{N}]/u)?.[0] ?? '?').toUpperCase()
  return { letter, tone: hashString(hostname(url)) % TONES }
}

export function isReferenceLogo(v: unknown): v is ReferenceLogo {
  if (!v || typeof v !== 'object') return false
  const l = v as { kind?: unknown; src?: unknown }
  if (l.kind === 'monogram') return true
  if (l.kind !== 'url' || typeof l.src !== 'string') return false
  try {
    return /^https?:$/.test(new URL(l.src).protocol)
  } catch {
    return false
  }
}

/** What to draw for a reference: its own choice, else the starter file, else a monogram. */
export function resolveLogo(r: Pick<Reference, 'id' | 'url' | 'logo'>, files: LogoManifest): ResolvedLogo {
  if (r.logo?.kind === 'url' && isReferenceLogo(r.logo)) return { kind: 'url', src: r.logo.src }
  if (r.logo?.kind !== 'monogram') {
    const f = files[r.id]
    if (f) return { kind: 'file', src: `${LOGO_DIR}/${r.id}.${f.ext}`, plate: f.plate }
  }
  return { kind: 'monogram', ...monogram(r.url) }
}

/** Icon addresses tried in order for the opt-in "fetch the site's icon" (this contacts the site). */
export function siteIconCandidates(url: string): string[] {
  try {
    const o = new URL(url).origin
    return [`${o}/apple-touch-icon.png`, `${o}/favicon.ico`]
  } catch {
    return []
  }
}
