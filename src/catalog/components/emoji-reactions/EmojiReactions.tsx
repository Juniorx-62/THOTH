import { useId, useState } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface Reaction {
  /** The emoji itself, e.g. "👍". */
  emoji: string
  /** Spoken name, e.g. "joinha". Used in the accessible label. */
  name: string
  /** How many people reacted. */
  count: number
  /** Whether the current person reacted. */
  mine?: boolean
}

export interface EmojiReactionsProps {
  reactions: Reaction[]
  /** Called with the emoji that was toggled (react or take it back). */
  onToggle?: (emoji: string) => void
  /** Emojis offered by the "+" button; leave empty to hide it. */
  palette?: Array<{ emoji: string; name: string }>
  /** Show the counts beside each emoji. */
  showCounts?: boolean
  size?: 'sm' | 'md'
  disabled?: boolean
  className?: string
}

const sizes = { sm: 'h-7 text-xs', md: 'h-8 text-sm' }

/**
 * Row of reaction chips. Each chip is a toggle button (aria-pressed) whose name says
 * the emoji, how many people reacted and whether you did. The "+" button opens a small
 * list of emojis; Esc closes it and returns focus to the button.
 */
export function EmojiReactions({ reactions, onToggle, palette = [], showCounts = true, size = 'md', disabled = false, className }: EmojiReactionsProps) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const missing = palette.filter((p) => !reactions.some((r) => r.emoji === p.emoji && r.count > 0))

  return (
    <div className={cx('relative flex flex-wrap items-center gap-1.5', className)} role="group" aria-label="Reações">
      {reactions
        .filter((r) => r.count > 0)
        .map((r) => (
          <button
            key={r.emoji}
            type="button"
            disabled={disabled}
            aria-pressed={!!r.mine}
            aria-label={`${r.name}: ${r.count} ${r.count === 1 ? 'pessoa' : 'pessoas'}${r.mine ? ', inclusive você' : ''}`}
            onClick={() => onToggle?.(r.emoji)}
            className={cx(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 pointer-coarse:min-h-11',
              sizes[size],
              r.mine ? 'border-primary/60 bg-primary/12 text-primary-emphasis' : 'border-border bg-surface text-fg-muted hover:border-border-strong hover:text-fg',
            )}
          >
            <span aria-hidden>{r.emoji}</span>
            {showCounts && <span className="tabular-nums">{r.count}</span>}
          </button>
        ))}
      {missing.length > 0 && (
        <div className="relative">
          <button
            type="button"
            disabled={disabled}
            aria-haspopup="true"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label="Adicionar reação"
            onClick={() => setOpen((v) => !v)}
            className={cx(
              'inline-grid aspect-square place-items-center rounded-full border border-dashed border-border text-fg-subtle hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 pointer-coarse:min-h-11',
              sizes[size],
            )}
          >
            <span aria-hidden>+</span>
          </button>
          {open && (
            <div
              id={menuId}
              role="group"
              aria-label="Escolher reação"
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setOpen(false)
                  ;(e.currentTarget.previousElementSibling as HTMLElement | null)?.focus()
                }
              }}
              className="absolute top-full left-0 z-20 mt-1.5 flex gap-1 rounded-xl border border-border-strong bg-surface p-1.5 shadow-lg"
            >
              {missing.map((p) => (
                <button
                  key={p.emoji}
                  type="button"
                  aria-label={p.name}
                  onClick={() => {
                    onToggle?.(p.emoji)
                    setOpen(false)
                  }}
                  className="grid size-8 place-items-center rounded-lg text-base hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:size-11"
                >
                  <span aria-hidden>{p.emoji}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
