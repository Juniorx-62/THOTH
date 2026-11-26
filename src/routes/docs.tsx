import { createFileRoute } from '@tanstack/react-router'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { DocsHub } from '~/features/docs/DocsHub'
import { privateHead } from '~/features/seo/page-heads'

interface DocsSearch {
  q: string
  group: string
  doc: string
}

export const Route = createFileRoute('/docs')({
  validateSearch: (s: Record<string, unknown>): DocsSearch => ({
    q: typeof s.q === 'string' ? s.q.slice(0, 120) : '',
    group: typeof s.group === 'string' ? s.group.slice(0, 80) : '',
    doc: typeof s.doc === 'string' ? s.doc.slice(0, 200) : '',
  }),
  head: () => privateHead('Documentação', '/docs', 'Toda a documentação do projeto num lugar só, com busca: arquitetura, decisões, auditorias, identidade visual e recuperação.'),
  staticData: { crumb: 'Documentação', trail: [{ label: 'Referência' }] },
  component: DocsPage,
})

function DocsPage() {
  const { q, group, doc } = Route.useSearch()
  return (
    <Page>
      <PageHeader eyebrow="Referência" title="Documentação" description="Tudo o que está em docs/, num lugar só e com busca: arquitetura, decisões, auditorias, identidade visual e recuperação. Os documentos são lidos aqui mesmo." />
      <DocsHub q={q} group={group} doc={doc} />
    </Page>
  )
}
