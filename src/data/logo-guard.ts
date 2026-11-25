import type { ReferenceLogo } from '~/data/types'

/** True for a valid saved reference logo: a monogram or an http(s) URL. */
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
