import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ImageNotFound01Icon } from '@hugeicons/core-free-icons'
import { useAssetUrl } from '~/data/stores/references'
import type { Reference } from '~/data/types'
import { cn, hashString, hostname } from '~/lib/utils'

const tones = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5']

/** Second-level labels that come before a country code: globo.com.br, bbc.co.uk. */
const SECOND_LEVEL = /^(com|co|org|net|gov|edu|ac)$/

/**
 * The name a site goes by, from its address: "Linear" (linear.app), "Stripe"
 * (docs.stripe.com), "Globo" (g1.globo.com.br). Falls back to the host.
 */
export function siteName(url: string): string {
  const host = hostname(url)
  const parts = host.split('.')
  if (parts.length < 2 || parts.every((p) => /^\d+$/.test(p))) return host
  let i = parts.length - 2
  if (i > 0 && SECOND_LEVEL.test(parts[i]) && parts[parts.length - 1].length === 2) i--
  const label = parts[i]
  return label.charAt(0).toUpperCase() + label.slice(1)
}

/**
 * Screenshot when there is one; otherwise a typographic cover: the site's name
 * set large over the construction grid, with a coloured rule picked from the
 * host (the same site always gets the same colour). `compact` is the small
 * version for list rows.
 */
export function ReferenceCover({
  reference,
  compact,
  className,
}: {
  reference: Pick<Reference, 'image' | 'url' | 'title'>
  compact?: boolean
  className?: string
}) {
  const asset = useAssetUrl(reference.image?.kind === 'asset' ? reference.image.assetId : undefined)
  const [failed, setFailed] = useState(false)
  const src = reference.image?.kind === 'asset' ? asset.url : reference.image?.kind === 'url' ? reference.image.src : null
  const host = hostname(reference.url)
  const tone = tones[hashString(host) % tones.length]

  if (reference.image?.kind === 'asset' && asset.status === 'loading') {
    return <div className={cn('skeleton', className)} aria-hidden />
  }
  if (src && !failed) {
    return (
      <div className={cn('overflow-hidden bg-construction', className)} aria-hidden>
        <img src={src} alt="" width={1280} height={800} loading="lazy" decoding="async" onError={() => setFailed(true)} className="size-full object-cover object-top" />
      </div>
    )
  }
  const missing = failed || asset.status === 'missing'
  return (
    <div className={cn('relative flex flex-col justify-between overflow-hidden bg-construction', compact ? 'p-2' : 'p-4', className)} aria-hidden>
      <span className={cn('rounded-full', compact ? 'h-0.5 w-5' : 'h-1 w-10', tone)} />
      <span className={cn('font-semibold tracking-tight text-fg', compact ? 'truncate text-xs' : 'line-clamp-2 text-2xl leading-tight')}>{siteName(reference.url)}</span>
      {missing && !compact && (
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 text-2xs text-fg-subtle">
          <HugeiconsIcon icon={ImageNotFound01Icon} aria-hidden className="size-3" /> imagem indisponível
        </span>
      )}
    </div>
  )
}
