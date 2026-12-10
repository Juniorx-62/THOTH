import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, CheckmarkCircle02Icon } from '@hugeicons/core-free-icons'
import { getIdeaTopic, ideaTopics } from '~/catalog/ideas'
import { ItemPager } from '~/components/app/ItemPager'
import { Page, PageHeader, SectionHeader } from '~/components/app/PageHeader'
import { ChoiceGuide } from '~/features/ideas/ChoiceGuide'
import { PiecePreview } from '~/features/ideas/PiecePreview'
import { ideaPiece, KIND_LABEL } from '~/features/ideas/pieces'
import { ideaTopicHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/ideias/$topicId')({
  loader: ({ params }) => {
    const topic = getIdeaTopic(params.topicId)
    if (!topic) throw notFound()
    return { topicId: topic.id, crumb: `Ideias para ${topic.title}` }
  },
  head: ({ params }) => ideaTopicHead(params.topicId),
  staticData: { trail: [{ label: 'Ideias para…', to: '/ideias' }] },
  component: IdeaTopicPage,
})

function IdeaTopicPage() {
  const { topicId } = Route.useLoaderData()
  const topic = getIdeaTopic(topicId)!
  const index = ideaTopics.indexOf(topic)
  const prev = ideaTopics[index - 1]
  const next = ideaTopics[index + 1]
  return (
    <Page>
      <PageHeader title={`Ideias para ${topic.title}`} description={topic.question} />
      <ChoiceGuide criterion={topic.criterion} />

      <section aria-labelledby="ideias-variacoes" className="mb-12">
        <div className="mb-5 flex flex-col gap-1">
          <h2 id="ideias-variacoes" className="font-display text-xl text-fg">
            {topic.variations.length} jeitos de resolver
          </h2>
          <p className="text-sm text-fg-muted">Cada um diz quando é a escolha certa. Abra para ver ao vivo e copiar o código.</p>
        </div>
        <ul className="m-0 grid list-none gap-x-5 gap-y-8 p-0 sm:grid-cols-2 xl:grid-cols-3">
          {topic.variations.map((v, i) => {
            const p = ideaPiece(v.kind, v.id)
            return (
              <li key={`${v.kind}:${v.id}`}>
                <article className="group relative flex h-full flex-col gap-3">
                  <PiecePreview
                    src={p.image}
                    stage={p.stage}
                    eager={i < 3}
                    className="rounded-lg border border-border transition-colors group-hover:border-border-strong group-has-[a:focus-visible]:outline-2 group-has-[a:focus-visible]:outline-offset-2 group-has-[a:focus-visible]:outline-ring"
                  />
                  <div className="flex flex-col gap-1.5">
                    <p className="text-xs text-fg-subtle">{KIND_LABEL[v.kind]}</p>
                    <h3 className="text-base font-medium text-fg">
                      <Link to={p.href as never} className="outline-none after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">
                        {p.name}
                      </Link>
                    </h3>
                    <p className="text-sm text-fg-muted text-pretty">
                      <span className="sr-only">Use quando: </span>
                      {v.when}
                    </p>
                    {v.avoid && (
                      <p className="mt-1 border-t border-border pt-2 text-sm text-fg-subtle text-pretty">
                        <span className="font-medium text-fg-muted">Evite: </span>
                        {v.avoid}
                      </p>
                    )}
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      </section>

      <div className="mb-10 grid gap-6 md:grid-cols-2">
        <section aria-labelledby="ideias-estados">
          <SectionHeader id="ideias-estados" title="O que toda versão precisa ter" />
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {topic.mustHave.map((m) => (
              <li key={m} className="flex gap-2 text-sm text-fg-muted">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                {m}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="ideias-erros">
          <SectionHeader id="ideias-erros" title="Erros comuns" />
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {topic.mistakes.map((m) => (
              <li key={m} className="flex gap-2 text-sm text-fg-muted">
                <HugeiconsIcon icon={Alert02Icon} className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                {m}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <ItemPager
        label="Outros tópicos de Ideias para…"
        context="Ideias para…"
        position={`${index + 1} de ${ideaTopics.length}`}
        prev={prev && { href: `/ideias/${prev.id}`, name: prev.title, context: 'Ideias para' }}
        next={next && { href: `/ideias/${next.id}`, name: next.title, context: 'Ideias para' }}
      />
    </Page>
  )
}
