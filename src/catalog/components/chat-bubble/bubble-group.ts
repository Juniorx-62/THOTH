/**
 * Pure helpers of the chat bubble: which messages belong together, how the
 * corners of each bubble are drawn and how labels are spoken. No React here,
 * so the rules can be tested on their own.
 */

/** Which edge of the thread a bubble hugs: `start` for the other person, `end` for you. */
export type BubbleSide = 'start' | 'end'

/** Where a bubble sits inside a run of messages from the same author. */
export type GroupPosition = 'single' | 'first' | 'middle' | 'last'

export interface GroupItem {
  side: BubbleSide
  /** Messages by different authors never join, even on the same side (group chats). */
  author?: string
  /** Starts a new run here, e.g. after a long pause or a change of day. */
  breakBefore?: boolean
}

const continues = (previous: GroupItem, next: GroupItem) =>
  previous.side === next.side && previous.author === next.author && !next.breakBefore

/** Position of every message in its run: one message alone, or the first, the middle and the last of several. */
export function groupPositions(items: readonly GroupItem[]): GroupPosition[] {
  return items.map((item, i) => {
    const joinsPrevious = i > 0 && continues(items[i - 1], item)
    const joinsNext = i < items.length - 1 && continues(item, items[i + 1])
    if (joinsPrevious && joinsNext) return 'middle'
    if (joinsPrevious) return 'last'
    if (joinsNext) return 'first'
    return 'single'
  })
}

/**
 * Corner classes. The bottom corner on the speaker's side is always small (the
 * "tail"); the top corner on that side also gets small when the bubble follows
 * another one from the same author, so the run reads as one block.
 */
export function bubbleCorners(side: BubbleSide, position: GroupPosition): string {
  const joinedAbove = position === 'middle' || position === 'last'
  if (side === 'end') return joinedAbove ? 'rounded-xl rounded-ee-sm rounded-se-sm' : 'rounded-xl rounded-ee-sm'
  return joinedAbove ? 'rounded-xl rounded-es-sm rounded-ss-sm' : 'rounded-xl rounded-es-sm'
}

/** Space above a bubble: a little between bubbles of one run, more between runs. */
export const bubbleSpacing = (position: GroupPosition): string =>
  position === 'middle' || position === 'last' ? 'mt-0.5' : 'mt-3'

export interface BubbleReaction {
  /** The emoji itself, e.g. "👍". */
  emoji: string
  /** Spoken name, e.g. "Joinha". */
  name: string
  /** How many people reacted; shown next to the emoji when above 1. */
  count?: number
}

/** Text read by screen readers for the reaction badge: "Reações: Joinha (3), Coração". */
export function reactionsLabel(reactions: readonly BubbleReaction[]): string {
  const parts = reactions.map((r) => (r.count && r.count > 1 ? `${r.name} (${r.count})` : r.name))
  return `Reações: ${parts.join(', ')}`
}
