import { useState, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type AvatarStatus = 'online' | 'away' | 'busy' | 'offline'

const sizes: Record<AvatarSize, string> = {
  xs: 'size-6 text-2xs',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-12 text-base',
  xl: 'size-16 text-lg',
}

/* Rendered size in CSS pixels, given to the <img> so the layout never shifts while it loads. */
const pixels: Record<AvatarSize, number> = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64 }

const statusSize: Record<AvatarSize, string> = {
  xs: 'size-1.5',
  sm: 'size-2',
  md: 'size-2.5',
  lg: 'size-3',
  xl: 'size-3.5',
}

const statusColor: Record<AvatarStatus, string> = {
  online: 'bg-success',
  away: 'bg-warning',
  busy: 'bg-error',
  offline: 'bg-fg-subtle',
}

const statusLabel: Record<AvatarStatus, string> = {
  online: 'online',
  away: 'ausente',
  busy: 'ocupado',
  offline: 'offline',
}

/* Fallback colours come from the chart palette so they follow the theme. */
const palette = [
  'bg-chart-1/20 text-chart-1',
  'bg-chart-2/20 text-chart-2',
  'bg-chart-3/20 text-chart-3',
  'bg-chart-4/20 text-chart-4',
  'bg-chart-5/20 text-chart-5',
]

/** "Ada Lovelace" → "AL"; "ada@lab.dev" → "AD". */
export function initials(name: string): string {
  const words = name.replace(/@.*/, '').split(/[\s._-]+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

/** Stable colour per name, so the same person keeps the same fallback. */
function colourFor(name: string) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0
  return palette[Math.abs(h) % palette.length]
}

export interface AvatarProps {
  name: string
  src?: string
  size?: AvatarSize
  shape?: 'circle' | 'square'
  status?: AvatarStatus
  /** Ring that separates stacked avatars from each other. */
  ring?: boolean
  className?: string
}

/**
 * Image avatar with an initials fallback that also covers broken image URLs.
 * The accessible name is the person's name; the status is appended to it.
 */
export function Avatar({ name, src, size = 'md', shape = 'circle', status, ring, className }: AvatarProps) {
  const [failed, setFailed] = useState<string | null>(null)
  const showImage = src && failed !== src
  const radius = shape === 'circle' ? 'rounded-full' : 'rounded-lg'
  return (
    <span
      role="img"
      aria-label={status ? `${name} (${statusLabel[status]})` : name}
      className={cx('relative inline-flex shrink-0', sizes[size], className)}
    >
      <span
        className={cx(
          'grid size-full place-items-center overflow-hidden font-semibold tracking-tight select-none',
          radius,
          ring && 'ring-2 ring-background',
          showImage ? 'bg-muted' : colourFor(name),
        )}
      >
        {showImage ? (
          <img
            src={src}
            alt=""
            width={pixels[size]}
            height={pixels[size]}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
            onError={() => setFailed(src)}
            draggable={false}
          />
        ) : (
          <span aria-hidden>{initials(name)}</span>
        )}
      </span>
      {status && (
        <span
          aria-hidden
          className={cx(
            'absolute right-0 bottom-0 rounded-full ring-2 ring-background',
            shape === 'square' && 'translate-x-1/4 translate-y-1/4',
            statusSize[size],
            statusColor[status],
          )}
        />
      )}
    </span>
  )
}

export interface AvatarStackProps {
  people: Array<{ name: string; src?: string }>
  /** Avatars shown before collapsing the rest into "+N". */
  max?: number
  size?: AvatarSize
  /** Rendered as a button when provided (e.g. open the full member list). */
  onMore?: () => void
  className?: string
  label?: ReactNode
}

/** Overlapping avatars with a "+N" overflow chip. */
export function AvatarStack({ people, max = 4, size = 'sm', onMore, className, label }: AvatarStackProps) {
  const shown = people.slice(0, max)
  const rest = people.length - shown.length
  const chip = cx(
    'relative grid shrink-0 place-items-center rounded-full bg-muted font-medium text-fg-muted ring-2 ring-background tabular-nums',
    sizes[size],
  )
  return (
    <div className={cx('flex items-center gap-2', className)}>
      <ul aria-label={`${people.length} ${people.length === 1 ? 'pessoa' : 'pessoas'}`} className="flex items-center -space-x-2">
        {shown.map((p) => (
          <li key={p.name} className="flex">
            <Avatar name={p.name} src={p.src} size={size} ring />
          </li>
        ))}
        {rest > 0 && (
          <li className="flex">
            {onMore ? (
              <button type="button" onClick={onMore} aria-label={`Mostrar mais ${rest}`} className={cx(chip, 'transition-colors hover:bg-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring')}>
                +{rest}
              </button>
            ) : (
              <span className={chip} aria-label={`e mais ${rest}`} role="img">
                +{rest}
              </span>
            )}
          </li>
        )}
      </ul>
      {label && <span className="text-sm text-fg-muted">{label}</span>}
    </div>
  )
}
