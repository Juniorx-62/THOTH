import { createFileRoute } from '@tanstack/react-router'
import { PageLoader } from '~/components/app/route-states'
import { codeHead } from '~/features/seo/page-heads'

export interface CodeSearch {
  component?: string
  example?: string
  /** Componente do Orthos UI para abrir no editor. */
  kit?: string
  new?: number
  /** Props changed in Propriedades (Área de testes): the editor starts from that configuration. */
  props?: Record<string, unknown>
}

/** Route config only — the editor (CodeMirror + sucrase) lives in code.lazy.tsx. */
export const Route = createFileRoute('/code')({
  validateSearch: (s: Record<string, unknown>): CodeSearch => ({
    component: typeof s.component === 'string' ? s.component : undefined,
    example: typeof s.example === 'string' ? s.example : undefined,
    kit: typeof s.kit === 'string' ? s.kit : undefined,
    new: s.new ? 1 : undefined,
    props: s.props && typeof s.props === 'object' && !Array.isArray(s.props) ? (s.props as Record<string, unknown>) : undefined,
  }),
  head: () => codeHead(),
  // The editor is the second mode of the Área de testes (the menu has one entry for both).
  staticData: { crumb: 'Editor de código', trail: [{ label: 'Área de testes', to: '/playground' }] },
  pendingComponent: () => <PageLoader label="Carregando o editor" />,
})
