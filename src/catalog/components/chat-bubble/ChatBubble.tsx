import { useId, useRef, useState, type ReactElement, type ReactNode, type Ref } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { AlertCircleIcon } from '@hugeicons/core-free-icons'
import { Tooltip } from '../tooltip/Tooltip'
import {
  bubbleCorners,
  bubbleSpacing,
  reactionsLabel,
  type BubbleReaction,
  type BubbleSide,
  type GroupPosition,
} from './bubble-group'

export type { BubbleReaction, BubbleSide, GroupPosition } from './bubble-group'
export { groupPositions } from './bubble-group'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type ChatBubbleVariant = 'sent' | 'received' | 'soft' | 'outline' | 'ghost' | 'error'

// Every colour is a token. Lime (primary) carries the message you sent, with dark text (AA).
const variants: Record<ChatBubbleVariant, string> = {
  sent: 'border-transparent bg-primary text-primary-fg ring-1 ring-black/15 ring-inset',
  received: 'border-border bg-muted text-fg',
  soft: 'border-primary/30 bg-primary/20 text-fg',
  outline: 'border-border-strong bg-surface text-fg',
  ghost: 'border-transparent bg-transparent p-0! text-fg',
  // Light tint so the red text keeps 4.5:1 on every surface.
  error: 'border-error/30 bg-error/8 text-error',
}

export interface ChatBubbleProps {
  children: ReactNode
  /** Which edge of the thread the bubble hugs. `end` is the message you sent. */
  side?: BubbleSide
  /** Look of the bubble. By default `sent` on the end side and `received` on the start side. */
  variant?: ChatBubbleVariant
  /** Place inside a run from the same author (see `groupPositions`): smaller inner corners and tight spacing. */
  position?: GroupPosition
  /** Who wrote it, read by screen readers before the text ("Rafael Lima: ..."). */
  author?: string
  /**
   * Time shown below the bubble. When set, the bubble becomes a button: click,
   * tap, Enter, Space or keyboard focus open it, and it slides in. Do not put
   * links or buttons inside such a bubble.
   */
  time?: ReactNode
  /** Machine-readable time for the `<time>` element, e.g. "2026-11-26T14:32". */
  dateTime?: string
  /** Reactions, shown as a small badge pinned to the bottom edge. */
  reactions?: BubbleReaction[]
  /** Actions under the bubble (copy, retry...). Use `BubbleAction`. */
  actions?: ReactNode
  /** Spoken before the text of an `error` bubble. */
  errorLabel?: string
  className?: string
}

/**
 * One chat bubble. Put bubbles inside a `ChatThread`. Corners, spacing and
 * alignment follow `side` and `position`; colours come from `variant`.
 */
export function ChatBubble({
  children,
  side = 'start',
  variant,
  position = 'single',
  author,
  time,
  dateTime,
  reactions,
  actions,
  errorLabel = 'Não enviada.',
  className,
}: ChatBubbleProps) {
  const look = variant ?? (side === 'end' ? 'sent' : 'received')
  const timeId = useId()
  const [open, setOpen] = useState(false)
  // Opened by keyboard focus (not by a click): closes again when focus leaves.
  const openedByFocus = useRef(false)
  const hasTime = time != null && time !== false
  const hasReactions = !!reactions && reactions.length > 0

  const body = (
    <>
      {author && <span className="sr-only">{author}: </span>}
      {look === 'error' && (
        <>
          <HugeiconsIcon icon={AlertCircleIcon} className="me-1.5 inline size-4 align-text-bottom" aria-hidden />
          <span className="sr-only">{errorLabel} </span>
        </>
      )}
      {children}
    </>
  )
  const shape = cx(
    'block w-fit max-w-full min-w-0 border px-3.5 py-2 text-start text-sm leading-snug [overflow-wrap:anywhere]',
    look === 'ghost' ? 'rounded-none' : bubbleCorners(side, position),
    variants[look],
    side === 'end' && 'self-end',
  )

  return (
    <div
      data-side={side}
      data-position={position}
      className={cx(
        'flex w-fit min-w-0 flex-col',
        look === 'ghost' ? 'max-w-full' : 'max-w-[80%]',
        side === 'end' ? 'ms-auto items-end' : 'me-auto items-start',
        bubbleSpacing(position),
        className,
      )}
    >
      <div className={cx('relative flex max-w-full min-w-0 flex-col', hasReactions && 'mb-3.5')}>
        {hasTime ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={timeId}
            onClick={() => {
              openedByFocus.current = false
              setOpen((v) => !v)
            }}
            onFocus={(e) => {
              if (e.currentTarget.matches(':focus-visible')) {
                openedByFocus.current = true
                setOpen(true)
              }
            }}
            onBlur={() => {
              if (openedByFocus.current) setOpen(false)
              openedByFocus.current = false
            }}
            className={cx(shape, 'cursor-pointer outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring')}
          >
            {body}
          </button>
        ) : (
          <div className={shape}>{body}</div>
        )}
        {hasReactions && (
          <span
            role="img"
            aria-label={reactionsLabel(reactions)}
            className={cx(
              'absolute bottom-0 flex translate-y-3/4 items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-xs leading-none text-fg-muted ring-3 ring-surface',
              side === 'end' ? 'end-3' : 'start-3',
            )}
          >
            {reactions.map((r) => (
              <span key={r.emoji} className="inline-flex items-center gap-0.5">
                <span aria-hidden>{r.emoji}</span>
                {r.count && r.count > 1 ? <span className="tabular-nums">{r.count}</span> : null}
              </span>
            ))}
          </span>
        )}
      </div>

      {hasTime && (
        // 0fr to 1fr slides the time open without measuring anything; `invisible`
        // takes it out of the reading order while it is closed.
        <div
          id={timeId}
          className={cx(
            'grid transition-[grid-template-rows,visibility] duration-200 ease-emphasized motion-reduce:transition-none',
            open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]',
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <time dateTime={dateTime} className={cx('block px-3.5 pt-1 text-xs text-fg-subtle', side === 'end' && 'text-end')}>
              {time}
            </time>
          </div>
        </div>
      )}

      {actions && <div className={cx('mt-1 flex items-center gap-0.5', side === 'end' && 'justify-end')}>{actions}</div>}
    </div>
  )
}

export interface ChatThreadProps {
  children: ReactNode
  /** Names the conversation for screen readers, e.g. "Conversa com Rafael Lima". */
  label?: string
  className?: string
  ref?: Ref<HTMLDivElement>
}

/**
 * The list of bubbles. It is a live log: a screen reader announces each new
 * message once, without re-reading the ones already there.
 */
export function ChatThread({ children, label = 'Conversa', className, ref }: ChatThreadProps) {
  return (
    <div ref={ref} role="log" aria-label={label} className={cx('flex min-w-0 flex-col [&>:first-child]:mt-0', className)}>
      {children}
    </div>
  )
}

export interface BubbleActionProps {
  /** Name of the action: read aloud and shown as a tip. */
  label: string
  icon: IconSvgElement
  onClick?: () => void
  /** For on/off actions (like "Ajudou"): true when it is on. */
  pressed?: boolean
  disabled?: boolean
}

/** Small icon button for the `actions` of a bubble. */
export function BubbleAction({ label, icon, onClick, pressed, disabled }: BubbleActionProps): ReactElement {
  return (
    <Tooltip content={label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        disabled={disabled}
        onClick={onClick}
        className={cx(
          'grid size-7 place-items-center rounded-md transition-colors duration-150 ease-standard outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:size-10 disabled:opacity-50',
          pressed ? 'bg-muted text-fg' : 'text-fg-subtle hover:bg-muted hover:text-fg',
        )}
      >
        <HugeiconsIcon icon={icon} className="size-4" aria-hidden />
      </button>
    </Tooltip>
  )
}
