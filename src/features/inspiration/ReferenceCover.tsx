import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ImageNotFound01Icon } from '@hugeicons/core-free-icons'
import { useAssetUrl } from '~/data/stores/references'
import type { Reference } from '~/data/types'
import { cn } from '~/lib/utils'
import { SiteLogo } from './SiteLogo'

import { siteName } from './logo'
export { siteName }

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
  reference: Pick<Reference, 'id' | 'image' | 'url' | 'title' | 'logo'>
  compact?: boolean
  className?: string
}) {
  const asset = useAssetUrl(reference.image?.kind === 'asset' ? reference.image.assetId : undefined)
  const [failed, setFailed] = useState(false)
  const src = reference.image?.kind === 'asset' ? asset.url : reference.image?.kind === 'url' ? reference.image.src : null

  if (reference.image?.kind === 'asset' && asset.status === 'loading') {
    return <div className={cn('skeleton', className)} aria-hidden />
  }
  if (src && !failed) {
    return (
      <div className={cn('relative overflow-hidden bg-construction', className)} aria-hidden>
        <img src={src} alt="" width={1280} height={800} loading="lazy" decoding="async" onError={() => setFailed(true)} className="size-full object-cover object-top" />
        {!compact && <SiteLogo reference={reference} size="sm" className="absolute bottom-2 left-2 shadow-sm" />}
      </div>
    )
  }
  const missing = failed || asset.status === 'missing'
  return (
    <div className={cn('relative flex flex-col items-center justify-center overflow-hidden bg-construction', compact ? 'gap-0' : 'gap-3 p-4', className)} aria-hidden>
      <SiteLogo reference={reference} size={compact ? 'sm' : 'lg'} />
      {!compact && <span className="max-w-full truncate text-sm font-medium tracking-tight text-fg">{siteName(reference.url)}</span>}
      {missing && !compact && (
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 text-2xs text-fg-subtle">
          <HugeiconsIcon icon={ImageNotFound01Icon} aria-hidden className="size-3" /> imagem indisponível
        </span>
      )}
    </div>
  )
}
