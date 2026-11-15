import { createFileRoute, notFound } from '@tanstack/react-router'
import { getGuide } from '~/catalog/guides'
import { Page, PageHeader, SectionHeader } from '~/components/app/PageHeader'
import { Badge } from '~/components/ui'
import { DataStatesGuide } from '~/features/guides/DataStatesGuide'
import { FeedbackGuide } from '~/features/guides/FeedbackGuide'
import { SourceEquivalents } from '~/features/sources/SourceParts'

export const Route = createFileRoute('/guides/$guideId')({
  loader: ({ params }) => {
    const guide = getGuide(params.guideId)
    if (!guide) throw notFound()
    return { id: guide.id, crumb: guide.title }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.crumb ?? 'Guide'} · Guides · THOTH` }] }),
  staticData: { trail: [{ label: 'Guides', to: '/guides' }] },
  component: GuideDetail,
})

function GuideDetail() {
  const { id } = Route.useLoaderData()
  const guide = getGuide(id)!
  return (
    <Page>
      <PageHeader eyebrow="Guide" title={guide.title} description={guide.summary}>
        <div className="flex flex-wrap gap-1.5">
          {guide.tags.map((t) => (
            <Badge key={t} tone="outline">
              {t}
            </Badge>
          ))}
        </div>
      </PageHeader>
      {guide.id === 'feedback-hierarchy' ? <FeedbackGuide /> : <DataStatesGuide />}
      <section className="mt-12 max-w-xl border-t border-border pt-6">
        <SectionHeader title="In the source projects" />
        <SourceEquivalents kind="guide" id={guide.id} />
      </section>
    </Page>
  )
}
