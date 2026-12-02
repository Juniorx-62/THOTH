import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useEffect } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight02Icon,
  SourceCodeIcon,
} from '@hugeicons/core-free-icons'
import { neighbours } from '~/catalog/neighbours'
import { findKitGroup, getKitItem, kitItems, loadKitDetail } from '~/catalog/kit'
import { ItemPager, RelatedItems, relatedActionClass } from '~/components/app/ItemPager'
import { Page } from '~/components/app/PageHeader'
import { Badge, Button, buttonClasses, EmptyState } from '~/components/ui'
import { recordView } from '~/data/stores/history'
import { useExportState } from '~/features/export/use-export'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { CopyPrompt } from '~/features/library/CopyPrompt'
import { useKitDetail } from '~/features/kit/use-kit-detail'
import { kitItemHead } from '~/features/seo/page-heads'
import { KitDocs, KitWorkbench, type KitDocsData } from '~/features/kit/KitDetailParts'

export const Route = createFileRoute('/kit/$kitId')({
  loader: async ({ params }) => {
    const item = getKitItem(params.kitId)
    if (!item) throw notFound()
    // Loaded here so the guide is in the server HTML (search engines and AI crawlers read it without running
    // the page). The heavy part (demo and code) still loads in the browser; on failure the page loads it all there.
    const detail = await loadKitDetail(item.id).catch(() => undefined)
    const docs: KitDocsData | undefined = detail && { guide: detail.guide, api: detail.api, a11y: detail.a11y, ref: detail.ref, cssOnly: detail.cssOnly }
    return { id: item.id, crumb: item.name, docs }
  },
  head: ({ loaderData }) => kitItemHead(loaderData?.id),
  staticData: { trail: [{ label: 'Componentes', to: '/components' }] },
  component: KitDetailPage,
})


function KitDetailPage() {
  const { id, docs: loadedDocs } = Route.useLoaderData()
  const item = getKitItem(id)!
  const group = findKitGroup(item.group)
  const { prev, next } = neighbours(kitItems, id)
  const siblings = kitItems.filter((k) => k.group === item.group)
  const groupName = (g: string) => findKitGroup(g)?.name ?? g
  const { status, detail, retry } = useKitDetail(id)
  const docs: KitDocsData | undefined = detail ?? loadedDocs
  const exp = useExportState({ kind: 'kit', id }, { defaultTech: 'html' })

  useEffect(() => recordView('kit', id), [id])

  return (
    <Page>
      <header className="flex flex-col gap-4 pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-2xl min-w-0 flex-col gap-2">
            <Link
              to="/components"
              search={{ tech: 'html', group: item.group }}
              className="inscription inline-flex min-h-6 w-fit items-center gap-1.5 text-fg-subtle hover:text-fg"
            >
              {group && <HugeiconsIcon icon={group.icon} className="size-3" aria-hidden />}
              Orthos UI · {group?.name ?? item.group}
            </Link>
            <h1 className="text-2xl font-semibold tracking-tight text-fg">{item.name}</h1>
            {item.aka && (
              <p className="text-sm text-fg-subtle">
                Em inglês: <span className="font-mono text-fg-muted">{item.aka}</span>
              </p>
            )}
            <p className="text-base text-fg-muted">{item.description}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <Badge tone="outline">HTML + CSS + JS puro</Badge>
              {docs && <Badge tone="outline">{docs.cssOnly ? 'Só CSS: o JS é opcional' : 'Usa o orthos.js'}</Badge>}
              {item.usesPhotos && <Badge tone="outline">{item.id === 'video' ? 'Vídeo de exemplo' : 'Fotos de exemplo'}</Badge>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Always present, so the buttons beside it don't move when the details arrive; a click before that waits for them. */}
            <CopyPrompt getText={() => exp.markdown()} target={exp.tech} what="a especificação e o código deste item do Orthos UI" />
            <FavoriteButton kind="kit" id={item.id} name={item.name} withLabel hotkey />
            <Link to="/code" search={{ kit: item.id }} className={buttonClasses('primary', 'md')}>
              <HugeiconsIcon icon={SourceCodeIcon} className="size-4" aria-hidden />
              Editar no editor
            </Link>
          </div>
        </div>
      </header>

      {status === 'error' ? (
        <EmptyState
          variant="dashed"
          title="Não foi possível carregar este componente"
          description="Verifique a conexão e tente de novo."
          actions={<Button onClick={retry}>Tentar de novo</Button>}
        />
      ) : (
        <KitWorkbench item={item} detail={detail} exp={exp} />
      )}

      {docs && <KitDocs item={item} docs={docs} exp={exp} />}

      {siblings.length > 1 && (
        <RelatedItems
          title={`Mais em ${groupName(item.group)}`}
          items={siblings.filter((k) => k.id !== item.id).map((k) => ({ href: `/kit/${k.id}`, name: k.name }))}
          action={
            <Link to="/components" search={{ tech: 'html', group: item.group }} className={relatedActionClass}>
              Ver o grupo <HugeiconsIcon icon={ArrowRight02Icon} className="size-3.5" aria-hidden />
            </Link>
          }
        />
      )}

      <ItemPager
        label="Componentes vizinhos do Orthos UI"
        context={groupName(item.group)}
        position={`${siblings.findIndex((k) => k.id === item.id) + 1} de ${siblings.length} em ${groupName(item.group)}`}
        prev={prev && { href: `/kit/${prev.id}`, name: prev.name, context: groupName(prev.group) }}
        next={next && { href: `/kit/${next.id}`, name: next.name, context: groupName(next.group) }}
      />
    </Page>
  )
}

/* ------------------------------------------------------------ preview + código */
