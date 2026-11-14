import type { CSSProperties } from 'react'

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
      <div role="status" aria-label="Loading profile" className="flex items-center gap-3">
        <Skeleton shape="circle" width={40} animation={a} />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton shape="text" width="40%" animation={a} />
          <Skeleton shape="text" width="65%" animation={a} />
        </div>
      </div>
    )
  if (preset === 'list')
    return (
      <div role="status" aria-label="Loading list" className="flex flex-col divide-y divide-border">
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
      <div role="status" aria-label="Loading table" className="flex flex-col gap-3">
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
    <div role="status" aria-label="Loading card" className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4">
      <Skeleton height={120} animation={a} className="rounded-lg" />
      <SkeletonText lines={3} animation={a} />
      <div className="flex gap-2">
        <Skeleton width={72} height={28} animation={a} />
        <Skeleton width={72} height={28} animation={a} />
      </div>
    </div>
  )
}
