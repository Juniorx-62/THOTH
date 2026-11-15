import { createFileRoute, notFound } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { getLayout } from '~/catalog'
import { useSources } from '~/catalog/sources'
import type { LayoutDefinition } from '~/catalog/types'
import { Page, SectionHeader } from '~/components/app/PageHeader'
import { useResolvedTheme } from '~/components/app/preferences'
import { CodePanel } from '~/components/code/CodePanel'
import { PreviewToolbar, type PreviewTheme, type PreviewViewport } from '~/components/preview/PreviewCanvas'
import { Badge, Skeleton } from '~/components/ui'
import { recordView } from '~/data/stores/history'
import { updateSettings, useSettings } from '~/data/stores/settings'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { LayoutFrame } from '~/features/layouts/LayoutFrame'
import { cn } from '~/lib/utils'

export const Route = createFileRoute('/layouts/$layoutId')({
  loader: ({ params }) => {
    const def = getLayout(params.layoutId)
    if (!def) throw notFound()
    return { id: def.id, crumb: def.name }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.crumb ?? 'Modelo de tela'} · Modelos de tela · THOTH` }] }),
  staticData: { trail: [{ label: 'Modelos de tela', to: '/layouts' }] },
  component: LayoutDetail,
})

const bgClass = { grid: 'bg-construction', plain: 'bg-background', checker: 'bg-checker' }

function LayoutDetail() {
  const { id } = Route.useLoaderData()
  const def = getLayout(id)!
  const appTheme = useResolvedTheme()
  const { data: settings } = useSettings()
  const [theme, setTheme] = useState<PreviewTheme | null>(null)
  const [viewport, setViewport] = useState<PreviewViewport>('full')
  useEffect(() => recordView('layout', def.id), [def.id])
  // Phones and tablets open the screen at their own width: the 1280 px frame scaled down would be unreadable.
  useEffect(() => {
    if (window.matchMedia('(max-width: 639px)').matches) setViewport('mobile')
    else if (window.matchMedia('(max-width: 1023px)').matches) setViewport('tablet')
  }, [def.id])

  return (
    <Page wide className="max-w-[1600px]">
      <header className="flex flex-wrap items-start justify-between gap-4 pb-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <span className="inscription text-fg-subtle">{def.category}</span>
          <h1 className="text-xl font-semibold tracking-tight text-fg">{def.name}</h1>
          <p className="text-base text-fg-muted">{def.description}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {def.tags.map((t) => (
              <Badge key={t} tone="outline">
                {t}
              </Badge>
            ))}
          </div>
        </div>
        <FavoriteButton kind="layout" id={def.id} name={def.name} withLabel hotkey />
      </header>

      <PreviewToolbar
        className="mb-3"
        theme={theme ?? appTheme}
        onThemeChange={setTheme}
        background={settings.previewBackground}
        onBackgroundChange={(b) => updateSettings({ previewBackground: b })}
        viewport={viewport}
        onViewportChange={setViewport}
      >
        <span className="ml-auto font-mono text-xs text-fg-subtle">{viewport === 'full' ? 1280 : viewport === 'tablet' ? 768 : 375} px · dados de exemplo</span>
      </PreviewToolbar>
      <div className={cn('rounded-xl border border-border p-2 sm:p-6', bgClass[settings.previewBackground])}>
        <LayoutFrame Component={def.Component} theme={theme ?? appTheme} viewport={viewport} height={720} />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <section className="min-w-0">
          <SectionHeader title="Estrutura" />
          <p className="mb-4 font-mono text-xs text-fg-muted">{def.grid}</p>
          <ol className="flex flex-col gap-3">
            {def.structure.map((r, i) => (
              <li key={r.name} className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-md border border-border-strong font-mono text-2xs text-fg-muted">{i + 1}</span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-fg">{r.name}</span>
                  <span className="text-sm text-fg-muted">{r.detail}</span>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="min-w-0">
          <SectionHeader title="Código-fonte" />
          <LayoutCode def={def} />
        </section>
      </div>
    </Page>
  )
}

/** Source files of the screen; the text loads when the page opens, outside the main bundle. */
function LayoutCode({ def }: { def: LayoutDefinition }) {
  const sources = useSources(def.files)
  if (!sources) return <Skeleton height={320} />
  return <CodePanel files={sources.map((f) => ({ name: f.name, code: f.source }))} maxHeight="560px" />
}
