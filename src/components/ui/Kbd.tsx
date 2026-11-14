import { cn } from '~/lib/utils'
import { formatShortcut } from '~/lib/hotkeys'

/** Keyboard key chip. "mod" renders as ⌘ on Apple platforms and Ctrl elsewhere. */
export function Kbd({ keys, className }: { keys: string; className?: string }) {
  const parts = formatShortcut(keys)
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)}>
      {parts.map((p, i) => (
        <kbd
          key={i}
          className="inline-grid h-[18px] min-w-[18px] place-items-center rounded-[4px] border border-border-strong bg-surface-elevated px-1 font-mono text-[10px] leading-none font-medium text-fg-muted shadow-[0_1px_0_var(--color-border-strong)]"
        >
          {p}
        </kbd>
      ))}
    </span>
  )
}
