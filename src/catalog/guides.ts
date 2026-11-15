/**
 * Pattern guides — documentation pages with live examples built from the
 * catalogue. Metadata only; the pages live in src/features/guides.
 */
export interface Guide {
  id: 'feedback-hierarchy' | 'data-states'
  title: string
  summary: string
  tags: string[]
  addedAt: string
}

export const guides: Guide[] = [
  {
    id: 'feedback-hierarchy',
    title: 'Feedback Hierarchy',
    summary:
      'Which message for which situation — from an account-wide banner down to a status badge — so every piece of feedback uses the smallest level that still reaches the person.',
    tags: ['alerts', 'toasts', 'banners', 'confirm', 'badges', 'ux writing'],
    addedAt: '2026-11-15T16:00:00Z',
  },
  {
    id: 'data-states',
    title: 'Four Data States',
    summary:
      'Loading, empty, error and error-with-data — one card in every state, with the rules that keep a failure from ever looking like an empty list.',
    tags: ['loading', 'empty state', 'errors', 'skeleton', 'retry'],
    addedAt: '2026-11-15T16:10:00Z',
  },
]

export const getGuide = (id: string) => guides.find((g) => g.id === id)
