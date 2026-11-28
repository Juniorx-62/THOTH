/**
 * Ids of the "families" that grouped several effects in one card (ADR 0018 and 0020).
 * They no longer exist (ADR 0023): each effect is a piece of its own. An old link to
 * one of them opens the list of its category instead of a "not found" page.
 */
const retiredFamilies: Record<string, string> = {
  'entrance-exit': 'entrance',
  'hover-effects': 'hover',
  'click-effects': 'click',
  'menu-effects': 'menus',
  'loading-transition': 'loading',
  'text-effects': 'text',
  'scroll-effects': 'scroll',
  'depth-effects': 'depth',
  'ambient-effects': 'ambient',
}

/** The category an old family link now leads to, or undefined when the id was never a family. */
export const retiredFamilyCategory = (id: string): string | undefined => (Object.hasOwn(retiredFamilies, id) ? retiredFamilies[id] : undefined)
