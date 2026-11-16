import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ImageNotFound01Icon } from '@hugeicons/core-free-icons'
import { useAssetUrl } from '~/data/stores/references'
import type { Reference } from '~/data/types'
import { cn, hashString, hostname } from '~/lib/utils'

const tones = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5']

/** Screenshot when available; otherwise a typographic cover derived from the URL. */
export function ReferenceCover({ reference, className }: { reference: Pick<Reference, 'image' | 'url' | 'title'>; className?: string }) {
  const asset = useAssetUrl(reference.image?.kind === 'asset' ? reference.image.assetId : undefined)
  const [failed, setFailed] = useState(false)
  const src = reference.image?.kind === 'asset' ? asset.url : reference.image?.kind === 'url' ? reference.image.src : null
  const host = hostname(reference.url)
  const tone = tones[hashString(host) % tones.length]

  if (reference.image?.kind === 'asset' && asset.status === 'loading') {
    return <div className={cn('skeleton', className)} aria-hidden />
  }
  if (src && !failed) {
    return <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} className={cn('object-cover object-top', className)} />
  }
  return (
    <div className={cn('relative flex flex-col justify-between overflow-hidden bg-construction p-4', className)} aria-hidden>
      <span className={cn('h-1 w-10 rounded-full', tone)} />
      <div className="flex flex-col gap-1">
        <span className="text-3xl leading-none font-semibold tracking-tight text-fg">{host.charAt(0).toUpperCase()}</span>
        <span className="truncate font-mono text-xs text-fg-subtle">{host}</span>
      </div>
      {(failed || asset.status === 'missing') && (
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 text-2xs text-fg-subtle">
          <HugeiconsIcon icon={ImageNotFound01Icon} aria-hidden className="size-3" /> imagem indisponível
        </span>
      )}
    </div>
  )
}
