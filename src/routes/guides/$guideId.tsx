import { createFileRoute, notFound } from '@tanstack/react-router'
import { getGuide } from '~/catalog/guides'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Badge } from '~/components/ui'
import { DataStatesGuide } from '~/features/guides/DataStatesGuide'
import { FeedbackGuide } from '~/features/guides/FeedbackGuide'
import { UseInProjectGuide } from '~/features/guides/UseInProjectGuide'

export const Route = createFileRoute('/guides/$guideId')({
  loader: ({ params }) => {
    const guide = getGuide(params.guideId)
    if (!guide) throw notFound()
    return { id: guide.id, crumb: guide.title }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.crumb ?? 'Guia'} · Guias · THOTH` }] }),
  staticData: { trail: [{ label: 'Guias', to: '/guides' }] },
  component: GuideDetail,
})

function GuideDetail() {
  const { id } = Route.useLoaderData()
  const guide = getGuide(id)!
  return (
    <Page>
      <PageHeader eyebrow="Guia" title={guide.title} description={guide.summary}>
        <div className="flex flex-wrap gap-1.5">
          {guide.tags.map((t) => (
            <Badge key={t} tone="outline">
              {t}
            </Badge>
          ))}
        </div>
      </PageHeader>
      {guide.id === 'use-in-project' ? <UseInProjectGuide /> : guide.id === 'feedback-hierarchy' ? <FeedbackGuide /> : <DataStatesGuide />}
    </Page>
  )
}
