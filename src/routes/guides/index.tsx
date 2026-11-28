import { createFileRoute, Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, CheckListIcon, Layers01Icon, Motion02Icon, Rocket01Icon } from '@hugeicons/core-free-icons'
import { guides } from '~/catalog/guides'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Badge } from '~/components/ui'
import { guidesHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/guides/')({
  head: () => guidesHead(),
  staticData: { crumb: 'Guias', trail: [{ label: 'Referência' }] },
  component: GuidesPage,
})

const icons = { 'use-in-project': Rocket01Icon, 'feedback-hierarchy': Layers01Icon, 'data-states': CheckListIcon, 'avaliar-uma-peca': CheckListIcon, 'animacoes-css-waapi-motion': Motion02Icon }

function GuidesPage() {
  return (
    <Page>
      <PageHeader
        title="Guias"
        description="Como combinar componentes numa tela, com exemplos ao vivo."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {guides.map((g) => {
          const Icon = icons[g.id]
          return (
            <article
              key={g.id}
              className="surface-card relative flex flex-col gap-3 rounded-xl p-5 transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-lg bg-primary/14 text-primary-emphasis">
                  <HugeiconsIcon icon={Icon} className="size-4" aria-hidden />
                </span>
                <h2 className="min-w-0 flex-1 text-md font-semibold tracking-tight">
                  <Link to="/guides/$guideId" params={{ guideId: g.id }} className="outline-none after:absolute after:inset-0">
                    {g.title}
                  </Link>
                </h2>
                <HugeiconsIcon icon={ArrowRight02Icon} className="size-4 text-fg-subtle" aria-hidden />
              </div>
              <p className="text-sm text-fg-muted">{g.summary}</p>
              <div className="flex flex-wrap gap-1.5">
                {g.tags.map((t) => (
                  <Badge key={t} tone="outline">
                    {t}
                  </Badge>
                ))}
              </div>
            </article>
          )
        })}
      </div>
    </Page>
  )
}
