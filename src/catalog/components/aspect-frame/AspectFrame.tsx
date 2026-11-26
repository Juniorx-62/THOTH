import type { ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export const aspectRatios = {
  '1:1': 1,
  '4:3': 4 / 3,
  '3:2': 3 / 2,
  '16:9': 16 / 9,
  '21:9': 21 / 9,
  '3:4': 3 / 4,
  '9:16': 9 / 16,
} as const

export type AspectName = keyof typeof aspectRatios

export interface AspectFrameProps {
  /** Shape of the frame, as "largura:altura". */
  ratio?: AspectName
  /** `cover` crops to fill; `contain` shows the whole image with margins. */
  fit?: 'cover' | 'contain'
  rounded?: 'none' | 'md' | 'xl'
  /** Image address; when omitted, `children` fill the frame. */
  src?: string
  /** Describes the image. Use "" only when the image is purely decorative. */
  alt?: string
  /** Shown as a small tag over the frame, e.g. the ratio. */
  caption?: string
  children?: ReactNode
  className?: string
}

const radius = { none: 'rounded-none', md: 'rounded-md', xl: 'rounded-xl' }

/**
 * Keeps media at a fixed shape whatever the width, so grids do not jump while images load.
 * Uses the CSS aspect-ratio property: nothing is measured in JavaScript.
 */
export function AspectFrame({ ratio = '16:9', fit = 'cover', rounded = 'xl', src, alt = '', caption, children, className }: AspectFrameProps) {
  return (
    <div className={cx('relative w-full overflow-hidden bg-muted', radius[rounded], className)} style={{ aspectRatio: String(aspectRatios[ratio]) }}>
      {src ? (
        <img src={src} alt={alt} loading="lazy" decoding="async" className={cx('size-full', fit === 'cover' ? 'object-cover' : 'object-contain')} />
      ) : (
        children
      )}
      {caption && <span className="absolute bottom-2 left-2 rounded-md bg-surface/85 px-1.5 py-0.5 text-xs font-medium text-fg tabular-nums">{caption}</span>}
    </div>
  )
}
