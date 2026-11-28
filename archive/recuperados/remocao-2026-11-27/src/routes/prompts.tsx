import { createFileRoute } from '@tanstack/react-router'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { PromptHub } from '~/features/prompts/PromptHub'
import { privateHead } from '~/features/seo/page-heads'

interface PromptsSearch {
  id: string
  q: string
}

export const Route = createFileRoute('/prompts')({
  validateSearch: (s: Record<string, unknown>): PromptsSearch => ({
    id: typeof s.id === 'string' ? s.id.slice(0, 60) : '',
    q: typeof s.q === 'string' ? s.q.slice(0, 120) : '',
  }),
  head: () => privateHead('Central de Prompts', '/prompts', 'Modelos de prompt para criar, revisar, converter e animar peças, com variáveis que você preenche e versões salvas neste navegador.'),
  staticData: { crumb: 'Prompts', trail: [{ label: 'Ferramentas' }] },
  component: PromptsPage,
})

function PromptsPage() {
  const { id, q } = Route.useSearch()
  return (
    <Page>
      <PageHeader eyebrow="Ferramentas" title="Central de Prompts" description="Modelos prontos com variáveis para preencher. Copie o resultado ou salve uma versão para reutilizar. Cada modelo diz em que nível está: cadastrado, testado ou validado." />
      <PromptHub id={id} q={q} />
    </Page>
  )
}
