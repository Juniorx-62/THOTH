import type { CSSProperties, ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type SkeletonAnimation = 'shimmer' | 'pulse' | 'none'

export interface SkeletonProps {
  shape?: 'rect' | 'circle' | 'text'
  width?: number | string
  height?: number | string
  animation?: SkeletonAnimation
  className?: string
  style?: CSSProperties
}

const anim: Record<SkeletonAnimation, string> = {
  shimmer:
    'bg-[linear-gradient(90deg,var(--color-muted)_0%,color-mix(in_oklab,var(--color-muted)_50%,var(--color-surface-elevated))_50%,var(--color-muted)_100%)] bg-[length:200%_100%] animate-shimmer',
  pulse: 'bg-muted animate-pulse',
  none: 'bg-muted',
}

/** Placeholder block. Hidden from assistive tech — announce loading on the container. */
export function Skeleton({ shape = 'rect', width, height, animation = 'shimmer', className, style }: SkeletonProps) {
  return (
    <span
      aria-hidden
      className={cx(
        'block',
        anim[animation],
        shape === 'circle' ? 'rounded-full' : shape === 'text' ? 'h-3 rounded' : 'rounded-md',
        className,
      )}
      style={{ width, height: height ?? (shape === 'circle' ? width : undefined), ...style }}
    />
  )
}

export interface SkeletonTextProps {
  lines?: number
  animation?: SkeletonAnimation
  className?: string
}

export function SkeletonText({ lines = 3, animation = 'shimmer', className }: SkeletonTextProps) {
  return (
    <span className={cx('flex flex-col gap-2', className)} aria-hidden>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} shape="text" animation={animation} width={i === lines - 1 && lines > 1 ? '62%' : '100%'} />
      ))}
    </span>
  )
}

export interface SkeletonPresetProps {
  preset: 'card' | 'list' | 'profile' | 'table'
  animation?: SkeletonAnimation
  /** Rows for list/table presets. */
  rows?: number
}

/** Common loading layouts composed from the primitives. */
export function SkeletonPreset({ preset, animation = 'shimmer', rows = 4 }: SkeletonPresetProps) {
  const a = animation
  if (preset === 'profile')
    return (
      <div role="status" aria-label="Carregando perfil" className="flex items-center gap-3">
        <Skeleton shape="circle" width={40} animation={a} />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton shape="text" width="40%" animation={a} />
          <Skeleton shape="text" width="65%" animation={a} />
        </div>
      </div>
    )
  if (preset === 'list')
    return (
      <div role="status" aria-label="Carregando lista" className="flex flex-col divide-y divide-border">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-3 py-3">
            <Skeleton width={32} height={32} animation={a} />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton shape="text" width={`${55 - (i % 3) * 10}%`} animation={a} />
              <Skeleton shape="text" width="30%" animation={a} className="h-2.5" />
            </div>
            <Skeleton width={56} height={20} animation={a} />
          </div>
        ))}
      </div>
    )
  if (preset === 'table')
    return (
      <div role="status" aria-label="Carregando tabela" className="flex flex-col gap-3">
        <Skeleton height={28} animation={a} />
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="grid grid-cols-[2fr_1fr_1fr_80px] gap-4">
            <Skeleton shape="text" animation={a} />
            <Skeleton shape="text" animation={a} />
            <Skeleton shape="text" animation={a} />
            <Skeleton shape="text" animation={a} />
          </div>
        ))}
      </div>
    )
  return (
    <div role="status" aria-label="Carregando cartão" className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4">
      <Skeleton height={120} animation={a} className="rounded-lg" />
      <SkeletonText lines={3} animation={a} />
      <div className="flex gap-2">
        <Skeleton width={72} height={28} animation={a} />
        <Skeleton width={72} height={28} animation={a} />
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------------- */
/* Automatic skeleton                                                      */
/* ---------------------------------------------------------------------- */

const bones =
  ':where(:not(:has(*)):not(:empty), img, svg, video, canvas, input, textarea, select, button, [role="img"], [data-bone])'

// Scoped to [data-skeleton]; specificity stays at one attribute so the rules
// win over utilities only through !important on the properties they touch.
const autoCss = `
[data-skeleton] * { color: transparent !important; -webkit-text-fill-color: transparent; text-shadow: none !important; caret-color: transparent; }
/* Coloured inline wrappers (badges, pills) drop their fill so only the text bone shows. */
[data-skeleton] :where(span, a, small, strong, em, code, kbd, mark, label) { background: transparent !important; border-color: transparent !important; }
/* Atomic shapes (avatars, [data-bone]) become one bone: hide what is inside. */
[data-skeleton] :where([role="img"], [data-bone]) > * { visibility: hidden; }
[data-skeleton] ${bones} {
  background: var(--color-muted, #8883) !important;
  border-color: transparent !important;
  box-shadow: none !important;
}
/* Layered, so elements that already have a shape (rounded-full avatars,
   pill buttons) keep it; everything else gets a soft corner. */
@layer base { [data-skeleton] ${bones} { border-radius: 0.375rem; } }
[data-skeleton] :where(img, video) { object-position: -9999px 0; }
[data-skeleton] :where(svg *) { visibility: hidden; }
[data-skeleton] :where(input, textarea)::placeholder { color: transparent; }
[data-skeleton='shimmer'] ${bones} {
  background: linear-gradient(90deg, var(--color-muted, #8883) 0%, color-mix(in oklab, var(--color-muted, #8883) 50%, var(--color-surface-elevated, #fff3)) 50%, var(--color-muted, #8883) 100%) !important;
  background-size: 200% 100% !important;
  animation: skeleton-from-shimmer 1.6s linear infinite;
}
[data-skeleton='pulse'] ${bones} { animation: skeleton-from-pulse 1.4s ease-in-out infinite; }
@keyframes skeleton-from-shimmer { from { background-position: 150% 0; } to { background-position: -50% 0; } }
@keyframes skeleton-from-pulse { 50% { opacity: 0.55; } }
@media (prefers-reduced-motion: reduce) { [data-skeleton] * { animation: none !important; } }
`

export interface SkeletonFromProps {
  loading: boolean
  animation?: SkeletonAnimation
  /** Announced to screen readers while loading. */
  label?: string
  className?: string
  children: ReactNode
}

/**
 * Turns real content into its own skeleton: while `loading`, text is hidden
 * and every leaf element (text, images, icons, inputs, buttons) becomes a
 * bone of exactly its size — no separate placeholder layout to keep in sync.
 * Render it with placeholder data of realistic length. Mark extra shapes
 * with `data-bone`.
 */
export function SkeletonFrom({ loading, animation = 'shimmer', label = 'Carregando', className, children }: SkeletonFromProps) {
  return (
    <div data-skeleton={loading ? animation : undefined} aria-busy={loading || undefined} inert={loading || undefined} className={className}>
      <style>{autoCss}</style>
      {loading && (
        <span role="status" className="sr-only">
          {label}
        </span>
      )}
      {children}
    </div>
  )
}
