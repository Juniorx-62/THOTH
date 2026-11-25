import { useState } from 'react'
import type { Reference } from '~/data/types'
import { cn } from '~/lib/utils'
import { siteIconCandidates } from './logo'
import { resolveReferenceLogo } from './logo-files'

const SIZES = {
  sm: { box: 'size-8 rounded-md', px: 32, text: 'text-sm', pad: 'p-1' },
  md: { box: 'size-11 rounded-lg', px: 44, text: 'text-lg', pad: 'p-1.5' },
  lg: { box: 'size-[4.5rem] rounded-2xl', px: 72, text: 'text-3xl', pad: 'p-2.5' },
} as const

const TONES = ['bg-chart-1/15 border-chart-1/40', 'bg-chart-2/15 border-chart-2/40', 'bg-chart-3/15 border-chart-3/40', 'bg-chart-4/15 border-chart-4/40', 'bg-chart-5/15 border-chart-5/40']

/**
 * The site's mark on a fixed-size plate (no layout shift). Brand logos are drawn
 * for white or for dark grounds, so the plate is a constant light or dark one in
 * both themes, picked per logo when the files were fetched. Without a logo, or
 * if it fails to load, a monogram: the site's initial on a tint of its colour.
 */
export function SiteLogo({ reference, size = 'md', className }: { reference: Pick<Reference, 'id' | 'url' | 'logo'>; size?: keyof typeof SIZES; className?: string }) {
  const logo = resolveReferenceLogo(reference)
  const [step, setStep] = useState(0)
  const s = SIZES[size]
  const src = logo.kind === 'file' ? logo.src : logo.kind === 'url' ? (step === 0 ? logo.src : siteIconCandidates(reference.url)[1]) : null
  const failed = logo.kind === 'url' && step > 1
  if (src && !failed) {
    const dark = logo.kind === 'file' && logo.plate === 'dark'
    return (
      <span
        aria-hidden
        className={cn('inline-flex shrink-0 items-center justify-center overflow-hidden border border-black/10 shadow-xs', s.box, s.pad, dark ? 'bg-[oklch(0.22_0.01_270)] border-white/15' : 'bg-white', className)}
      >
        <img
          key={src}
          src={src}
          alt=""
          width={s.px}
          height={s.px}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => (logo.kind === 'url' ? setStep((n) => n + 1) : setStep(9))}
          className="size-full object-contain"
        />
      </span>
    )
  }
  const mono = logo.kind === 'monogram' ? logo : (resolveReferenceLogo({ ...reference, logo: { kind: 'monogram' } }) as { letter: string; tone: number })
  const m = mono
  const tone = mono.tone
  return (
    <span aria-hidden translate="no" className={cn('inline-flex shrink-0 items-center justify-center border font-semibold text-fg', s.box, s.text, TONES[tone], className)}>
      {m.letter}
    </span>
  )
}
