import type { Reference } from '../types'

/**
 * Starter references so the Inspiration Board is useful on first run.
 * Flagged `seeded` — Settings → Data can remove them in one click.
 */
const seed: Array<Omit<Reference, 'createdAt' | 'updatedAt' | 'seeded'>> = [
  {
    id: 'seed-linear',
    title: 'Linear — product interface',
    url: 'https://linear.app',
    category: 'product-ui',
    tags: ['dark ui', 'density', 'keyboard-first'],
    description: 'Issue tracker whose interface is a benchmark for dense, keyboard-driven SaaS UI.',
    notes: 'Study how secondary text, hairline borders and 13px type stay legible at high density.',
  },
  {
    id: 'seed-geist',
    title: 'Geist Design System',
    url: 'https://vercel.com/geist/introduction',
    category: 'design-system',
    tags: ['tokens', 'typography', 'documentation'],
    description: 'Vercel’s public design system: colour scales, typography and component guidelines.',
    notes: 'Good model for documenting token scales next to live components.',
  },
  {
    id: 'seed-raycast',
    title: 'Raycast — command palette',
    url: 'https://www.raycast.com',
    category: 'product-ui',
    tags: ['command palette', 'search', 'shortcuts'],
    description: 'Launcher built around a command palette; strong reference for search-first navigation.',
    notes: 'Reference for result grouping, shortcut hints and empty-query states in ⌘K.',
  },
  {
    id: 'seed-stripe-docs',
    title: 'Stripe Docs',
    url: 'https://docs.stripe.com',
    category: 'documentation',
    tags: ['docs', 'code samples', 'navigation'],
    description: 'Documentation with side-by-side prose and code, language switchers and deep linking.',
    notes: 'Copy the pattern of sticky code panels that follow the prose on desktop.',
  },
  {
    id: 'seed-motion',
    title: 'Motion documentation',
    url: 'https://motion.dev/docs/react',
    category: 'motion',
    tags: ['animation', 'springs', 'react'],
    description: 'Official docs for the animation library THOTH uses — springs, layout and gestures.',
    notes: 'Check before adding a new Animation Lab entry: transition options and reduced-motion APIs.',
  },
  {
    id: 'seed-apg',
    title: 'WAI-ARIA Authoring Practices',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/',
    category: 'accessibility',
    tags: ['a11y', 'keyboard', 'patterns'],
    description: 'W3C patterns for accessible widgets: menus, tabs, comboboxes, dialogs, listboxes.',
    notes: 'Source of truth for keyboard interaction in every THOTH component.',
  },
  {
    id: 'seed-supabase',
    title: 'Supabase Dashboard',
    url: 'https://supabase.com/dashboard',
    category: 'product-ui',
    tags: ['tables', 'admin', 'dark ui'],
    description: 'Database admin UI with data grids, side panels and complex settings forms.',
    notes: 'Reference for table editors and settings pages with many grouped fields.',
  },
  {
    id: 'seed-framer',
    title: 'Framer — site motion',
    url: 'https://www.framer.com',
    category: 'motion',
    tags: ['scroll', 'entrance', 'landing'],
    description: 'Marketing site with restrained scroll-linked reveals and section transitions.',
    notes: 'Note the easing and stagger timing: fast in, no bounce.',
  },
]

export function referenceSeed(): Reference[] {
  const base = Date.parse('2026-11-01T09:00:00.000Z')
  return seed.map((r, i) => {
    const stamp = new Date(base - i * 36e5 * 7).toISOString()
    return { ...r, createdAt: stamp, updatedAt: stamp, seeded: true }
  })
}
