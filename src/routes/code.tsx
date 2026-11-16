import { createFileRoute } from '@tanstack/react-router'
import { PageLoader } from '~/components/app/route-states'
import { codeHead } from '~/features/seo/page-heads'

export interface CodeSearch {
  component?: string
  example?: string
  /** Componente do Kit HTML para abrir no editor. */
  kit?: string
  new?: number
}

/** Route config only — the editor (CodeMirror + sucrase) lives in code.lazy.tsx. */
export const Route = createFileRoute('/code')({
  validateSearch: (s: Record<string, unknown>): CodeSearch => ({
    component: typeof s.component === 'string' ? s.component : undefined,
    example: typeof s.example === 'string' ? s.example : undefined,
    kit: typeof s.kit === 'string' ? s.kit : undefined,
    new: s.new ? 1 : undefined,
  }),
  head: () => codeHead(),
  staticData: { crumb: 'Editor de código', trail: [{ label: 'Ferramentas' }] },
  pendingComponent: () => <PageLoader label="Carregando o editor" />,
})
