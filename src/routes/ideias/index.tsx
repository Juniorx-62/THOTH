import { createFileRoute, Link } from '@tanstack/react-router'
import { ideaTopics } from '~/catalog/ideas'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { PiecePreview } from '~/features/ideas/PiecePreview'
import { ideaPiece } from '~/features/ideas/pieces'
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
      <ul className="m-0 grid list-none gap-x-5 gap-y-10 p-0 sm:grid-cols-2 xl:grid-cols-3">
        {ideaTopics.map((t, i) => {
          // Three pieces of the topic, as a glimpse of how different the answers are.
          const shots = t.variations.map((v) => ideaPiece(v.kind, v.id)).filter((p) => p.image).slice(0, 3)
          return (
            <li key={t.id}>
              <article className="group relative flex h-full flex-col gap-3">
                <div className="grid grid-cols-[2fr_1fr] grid-rows-2 gap-px overflow-hidden rounded-lg border border-border bg-border transition-colors group-hover:border-border-strong group-has-[a:focus-visible]:outline-2 group-has-[a:focus-visible]:outline-offset-2 group-has-[a:focus-visible]:outline-ring">
                  <PiecePreview src={shots[0]?.image} stage={shots[0]?.stage} eager={i < 3} className="row-span-2 aspect-auto h-full" />
                  <PiecePreview src={shots[1]?.image} stage={shots[1]?.stage} eager={i < 3} />
                  <PiecePreview src={shots[2]?.image} stage={shots[2]?.stage} eager={i < 3} />
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <h2 className="text-base font-medium text-fg">
                    <Link
                      to="/ideias/$topicId"
                      params={{ topicId: t.id }}
                      className="outline-none after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4"
                    >
                      <span className="text-fg-subtle">Ideias para </span>
                      {t.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-fg-muted text-pretty">{t.question}</p>
                  <p className="mt-auto pt-1 text-xs text-fg-subtle">{t.variations.length} jeitos de resolver</p>
                </div>
              </article>
            </li>
          )
        })}
      </ul>
    </Page>
  )
}
