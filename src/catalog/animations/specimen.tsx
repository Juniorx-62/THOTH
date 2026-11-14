import { forwardRef, type HTMLAttributes } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/** Neutral subject for animation demos: a small card with a stylus mark and text lines. */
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
          <path d="M23.5 11.75V16.25H15C11.8 16.25 9.55 16.62 7.95 17.35C8.85 13.8 11.4 11.75 15 11.75Z" className="fill-primary-emphasis" />
          <path fillRule="evenodd" d="M14 1.5a12.5 12.5 0 1 1 0 25a12.5 12.5 0 0 1 0-25Zm0 4.5a8 8 0 1 0 0 16a8 8 0 0 0 0-16Z" className="fill-fg" />
        </svg>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="h-2 w-4/5 rounded-full bg-fg/80" />
        <span className="h-1.5 w-1/2 rounded-full bg-fg-subtle/60" />
      </span>
    </div>
  )
})
