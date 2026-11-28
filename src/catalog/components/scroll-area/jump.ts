/**
 * Pure helpers of the "go to the end" button of the scroll area: when the
 * button shows, what it is called and what its badge says.
 */

/** Distance in px from the end beyond which the button shows. */
export const JUMP_THRESHOLD = 120

export interface ScrollMetrics {
  scrollHeight: number
  scrollTop: number
  clientHeight: number
}

/** Pixels between the bottom of the view and the end of the content (never negative). */
export const distanceFromEnd = ({ scrollHeight, scrollTop, clientHeight }: ScrollMetrics) =>
  Math.max(0, scrollHeight - scrollTop - clientHeight)

/** Whether the view is far enough from the end to offer the jump. */
export const isAwayFromEnd = (metrics: ScrollMetrics, threshold: number = JUMP_THRESHOLD) =>
  distanceFromEnd(metrics) > threshold

/** Default wording for the new items: "1 novo item", "3 novos itens". */
export const defaultNewLabel = (count: number) => `${count} ${count === 1 ? 'novo item' : 'novos itens'}`

/** Accessible name of the button: the label, plus how many new items arrived (if any). */
export function jumpName(label: string, count: number, describe: (count: number) => string = defaultNewLabel) {
  return count > 0 ? `${label}, ${describe(count)}` : label
}

/** Text of the badge: the number, or "99+" when it would not fit. */
export const badgeText = (count: number, max = 99) => (count > max ? `${max}+` : String(count))
