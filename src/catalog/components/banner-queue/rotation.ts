/**
 * The rules behind the automatic mode of BannerQueue, kept free of React so
 * they can be read, copied and tested on their own.
 */

/** Shortest time a banner stays on screen, even a very short one (ms). */
export const MIN_READING_MS = 6000
/** Longest time: a banner that needs more than this is too long to rotate (ms). */
export const MAX_READING_MS = 20000
/** Time for the eyes to find the banner before reading starts (ms). */
const SETTLE_MS = 2000
/** Calm reading speed, about 200 words a minute (ms per word). */
const WORD_MS = 300

/**
 * How long a banner stays visible: the time to read it calmly plus a moment
 * to find it, kept between `min` and `max`. A `max` below `min` is raised to it.
 */
export function readingTime(text: string, min: number = MIN_READING_MS, max: number = MAX_READING_MS): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  const top = Math.max(min, max)
  return Math.min(top, Math.max(min, SETTLE_MS + words * WORD_MS))
}

/** The plain text inside a React node (strings, numbers, arrays and the children of elements). */
export function nodeText(node: unknown): string {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(nodeText).join('')
  if (typeof node === 'object' && 'props' in node) return nodeText((node as { props?: { children?: unknown } }).props?.children)
  return ''
}

/** Stable sort by urgency: the lower number comes first and ties keep the caller's order. */
export function sortByUrgency<T extends { tone: string }>(items: readonly T[], urgency: Record<string, number>): T[] {
  return items
    .map((item, position) => ({ item, position }))
    .sort((a, b) => (urgency[a.item.tone] ?? 99) - (urgency[b.item.tone] ?? 99) || a.position - b.position)
    .map((x) => x.item)
}

/** The next index in a loop of `count` items (`dir` is 1 or -1). */
export function stepIndex(index: number, count: number, dir: 1 | -1 = 1): number {
  if (count <= 0) return 0
  return (((index + dir) % count) + count) % count
}

/** Keeps an index inside 0 … count - 1. */
export function clampIndex(index: number, count: number): number {
  return Math.min(Math.max(0, index), Math.max(0, count - 1))
}

/**
 * Where to look after the list changed. A banner that arrived sends the queue
 * back to the first one (the most urgent). When banners only left, the one on
 * screen stays; if it was the one that left, its place is taken by the banner
 * that now sits there.
 */
export function indexAfterChange(prevIds: readonly string[], prevIndex: number, nextIds: readonly string[]): number {
  if (nextIds.length === 0) return 0
  const arrived = nextIds.some((id) => !prevIds.includes(id))
  if (arrived) return 0
  const kept = nextIds.indexOf(prevIds[prevIndex] ?? '')
  return kept >= 0 ? kept : clampIndex(prevIndex, nextIds.length)
}

export interface RotationState {
  /** How many banners are in the queue. */
  count: number
  /** The automatic mode is on. */
  auto: boolean
  /** The person asked for fewer animations: nothing changes by itself. */
  reducedMotion: boolean
  /** A mouse is over the queue. */
  hovering: boolean
  /** Keyboard focus is inside the queue. */
  focusWithin: boolean
  /** The queue was tapped, and the tap outside has not happened yet. */
  touched: boolean
  /** The browser tab is hidden. */
  tabHidden: boolean
  /** The pause button was pressed. */
  paused: boolean
}

/** True when the queue should be counting down to the next banner. */
export function shouldRotate(s: RotationState): boolean {
  if (!s.auto || s.count < 2 || s.reducedMotion) return false
  return !(s.hovering || s.focusWithin || s.touched || s.tabHidden || s.paused)
}

/**
 * Time still owed to the banner on screen after a pause: what was left minus
 * what already ran since the countdown started. Never below zero.
 */
export function remainingAfterPause(remaining: number, startedAt: number, now: number): number {
  return Math.max(0, remaining - Math.max(0, now - startedAt))
}
