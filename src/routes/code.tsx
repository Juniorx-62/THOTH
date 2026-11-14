import { createFileRoute } from '@tanstack/react-router'
import { PageLoader } from '~/components/app/route-states'

export interface CodeSearch {
  component?: string
  example?: string
  new?: number
}

/** Route config only — the editor (CodeMirror + sucrase) lives in code.lazy.tsx. */
export const Route = createFileRoute('/code')({
  validateSearch: (s: Record<string, unknown>): CodeSearch => ({
    component: typeof s.component === 'string' ? s.component : undefined,
    example: typeof s.example === 'string' ? s.example : undefined,
    new: s.new ? 1 : undefined,
  }),
  head: () => ({ meta: [{ title: 'Code Playground · THOTH' }] }),
  staticData: { crumb: 'Code Playground', trail: [{ label: 'Systems' }] },
  pendingComponent: () => <PageLoader label="Loading editor" />,
})
