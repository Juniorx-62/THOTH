import { createFileRoute, notFound } from '@tanstack/react-router'
import { getComponent } from '~/catalog/components-catalog'
import { neighbours } from '~/catalog/neighbours'
import { getGuide, guides } from '~/catalog/guides'
import { ItemPager, RelatedItems } from '~/components/app/ItemPager'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Badge } from '~/components/ui'
import { DataStatesGuide } from '~/features/guides/DataStatesGuide'
import { FeedbackGuide } from '~/features/guides/FeedbackGuide'
import { TextGuide } from '~/features/guides/TextGuide'
import { textGuides } from '~/features/guides/text-guides'
import { UseInProjectGuide } from '~/features/guides/UseInProjectGuide'
import { guideHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/guides/$guideId')({
  loader: ({ params }) => {
    const guide = getGuide(params.guideId)
    if (!guide) throw notFound()
    return { id: guide.id, crumb: guide.title }
  },
  head: ({ loaderData }) => guideHead(loaderData?.id),
  staticData: { trail: [{ label: 'Guias', to: '/guides' }] },
  component: GuideDetail,
})

function GuideDetail() {
  const { id } = Route.useLoaderData()
  const guide = getGuide(id)!
  const { index, prev, next } = neighbours(guides, guide.id)
  const parts = (guide.components ?? []).map(getComponent).filter((c) => !!c)
  return (
    <Page>
      <PageHeader title={guide.title} description={guide.summary}>
        <div className="flex flex-wrap gap-1.5">
          {guide.tags.map((t) => (
            <Badge key={t} tone="outline">
              {t}
            </Badge>
          ))}
        </div>
      </PageHeader>
      {guide.id in textGuides ? <TextGuide id={guide.id} /> : guide.id === 'use-in-project' ? <UseInProjectGuide /> : guide.id === 'feedback-hierarchy' ? <FeedbackGuide /> : <DataStatesGuide />}

      <RelatedItems title="Componentes usados neste guia" items={parts.map((c) => ({ href: `/components/${c.id}`, name: c.name }))} />

      <ItemPager
        label="Outros guias"
        position={`Guia ${index + 1} de ${guides.length}`}
        prev={prev && { href: `/guides/${prev.id}`, name: prev.title }}
        next={next && { href: `/guides/${next.id}`, name: next.title }}
      />
    </Page>
  )
}
