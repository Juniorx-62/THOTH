import { createFileRoute, Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon } from '@hugeicons/core-free-icons'
import { ideaTopics } from '~/catalog/ideas'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { ideasHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/ideias/')({
  head: () => ideasHead(),
  staticData: { crumb: 'Ideias para…', trail: [{ label: 'Referência' }] },
  component: IdeasIndex,
})

function IdeasIndex() {
  return (
    <Page>
      <PageHeader
        title="Ideias para…"
        description="Precisa mudar uma tela ou um componente e não sabe por onde começar? Escolha o que vai fazer: cada tópico mostra jeitos diferentes de resolver, com peças prontas do catálogo, e quando usar cada um."
      />
      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3">
        {ideaTopics.map((t) => (
          <li key={t.id}>
            <Link
              to="/ideias/$topicId"
              params={{ topicId: t.id }}
              className="group flex h-full flex-col gap-2 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="text-xs text-fg-subtle">Ideias para</span>
              <span className="text-base font-medium text-fg first-letter:uppercase">{t.title}</span>
              <span className="text-sm text-fg-muted">{t.question}</span>
              <span className="mt-auto inline-flex items-center gap-1 pt-1 text-xs text-fg-subtle group-hover:text-fg">
                {t.variations.length} jeitos de resolver
                <HugeiconsIcon icon={ArrowRight02Icon} className="size-3.5" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  )
}
