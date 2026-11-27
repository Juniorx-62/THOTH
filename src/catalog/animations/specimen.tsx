import { forwardRef, type HTMLAttributes } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/** Neutral subject for animation demos: a small card with the brand mark and text lines. */
export const Specimen = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { compact?: boolean }>(function Specimen(
  { className, compact, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx(
        'flex items-center gap-3 rounded-xl border border-border-strong bg-surface-elevated shadow-md',
        compact ? 'w-40 p-2.5' : 'w-56 p-3.5',
        className,
      )}
      {...props}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/14">
        <svg viewBox="0 0 28 28" className="size-5" aria-hidden>
          <path d="M19.6 4L24 8.4L19.6 12.8L15.2 8.4Z" className="fill-accent" />
          <path fillRule="evenodd" d="M11.92 1.67A12.5 12.5 0 1 0 26.33 16.08A10.2 10.2 0 0 1 11.92 1.67Z" className="fill-fg" />
        </svg>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="h-2 w-4/5 rounded-full bg-fg/80" />
        <span className="h-1.5 w-1/2 rounded-full bg-fg-subtle/60" />
      </span>
    </div>
  )
})
