import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, CheckmarkCircle02Icon } from '@hugeicons/core-free-icons'
import { getIdeaTopic, ideaTopics } from '~/catalog/ideas'
import { ItemPager } from '~/components/app/ItemPager'
import { Page, PageHeader, SectionHeader } from '~/components/app/PageHeader'
import { Badge } from '~/components/ui'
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
      <p className="mb-8 max-w-3xl rounded-xl border border-primary/30 bg-primary/8 px-4 py-3 text-sm text-fg">
        <strong className="font-medium">Como escolher: </strong>
        {topic.criterion}
      </p>

      <section aria-labelledby="ideias-variacoes" className="mb-10">
        <SectionHeader id="ideias-variacoes" title="Jeitos de resolver" />
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
          {topic.variations.map((v) => {
            const p = ideaPiece(v.kind, v.id)
            return (
              <li key={`${v.kind}:${v.id}`}>
                <article className="relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring">
                  {p.image ? (
                    <img src={p.image} alt="" width={1200} height={630} loading="lazy" decoding="async" className="aspect-[1200/630] w-full border-b border-border object-cover" />
                  ) : (
                    <div aria-hidden className="aspect-[1200/630] w-full border-b border-border bg-construction" />
                  )}
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-medium text-fg">
                        <Link to={p.href as never} className="outline-none after:absolute after:inset-0">
                          {p.name}
                        </Link>
                      </h3>
                      <Badge tone="outline">{KIND_LABEL[v.kind]}</Badge>
                    </div>
                    <p className="text-sm text-fg-muted">
                      <span className="font-medium text-fg">Use quando: </span>
                      {v.when}
                    </p>
                    {v.avoid && (
                      <p className="text-sm text-fg-muted">
                        <span className="font-medium text-fg">Evite quando: </span>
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
