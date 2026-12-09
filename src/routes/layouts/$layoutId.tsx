import { createFileRoute, notFound } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { FullScreenIcon } from '@hugeicons/core-free-icons'
import { getLayout, layouts } from '~/catalog/layouts-catalog'
import { neighbours } from '~/catalog/neighbours'
import { findLayoutMeta } from '~/catalog/catalog-index'
import { useSources } from '~/catalog/sources'
import { ItemPager, RelatedItems } from '~/components/app/ItemPager'
import { Page, SectionHeader } from '~/components/app/PageHeader'
import { useResolvedTheme } from '~/components/app/preferences'
import { PreviewToolbar, type PreviewTheme, type PreviewViewport } from '~/components/preview/PreviewCanvas'
import { Badge, Select } from '~/components/ui'
import { segmentTokenSets } from '~/data/models/segment-themes'
import { BRAND_TOKEN_SET_ID, tokenSetToVars } from '~/data/models/token-set'
import { allTokenSets, getTokenSet, useTokenSets } from '~/data/stores/token-sets'
import { recordView } from '~/data/stores/history'
import { updateSettings, useSetting } from '~/data/stores/settings'
import { ExportDetails } from '~/features/export/ExportDetails'
import { ExportPanel } from '~/features/export/ExportPanel'
import { useExportState } from '~/features/export/use-export'
import { PieceActions } from '~/features/library/PieceActions'
import { RelatedIdeas } from '~/features/ideas/RelatedIdeas'
import { LayoutFrame } from '~/features/layouts/LayoutFrame'
import { LayoutOnPage } from '~/features/layouts/LayoutOnPage'
import { useMediaQuery } from '~/lib/use-media-query'
import { componentsUsedBy } from '~/features/layouts/parts-used'
import { useMediaMatch } from '~/lib/use-media-query'
import { cn } from '~/lib/utils'
import { layoutHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/layouts/$layoutId')({
  loader: ({ params }) => {
    const def = findLayoutMeta(params.layoutId)
    if (!def) throw notFound()
    return { id: def.id, crumb: def.name }
  },
  head: ({ loaderData }) => layoutHead(loaderData?.id),
  staticData: { trail: [{ label: 'Modelos de tela', to: '/layouts' }] },
  component: LayoutDetail,
})

const bgClass = { grid: 'bg-construction', plain: 'bg-background', checker: 'bg-checker' }

function LayoutDetail() {
  const { id } = Route.useLoaderData()
  const def = getLayout(id)!
  const appTheme = useResolvedTheme()
  const previewBackground = useSetting('previewBackground')
  const [theme, setTheme] = useState<PreviewTheme | null>(null)
  // Phones and tablets open the screen at their own width: the 1280 px frame scaled down would be unreadable.
  // The device is only known in the browser (undefined on the server and while hydrating): until then the
  // preview keeps an empty box sized by CSS for the same breakpoints, so the page below never jumps.
  const phone = useMediaMatch('(max-width: 639px)')
  const tablet = useMediaMatch('(max-width: 1023px)')
  const deviceViewport: PreviewViewport | undefined = phone === undefined ? undefined : phone ? 'mobile' : tablet ? 'tablet' : 'full'
  // The width picked in the toolbar, for this screen only: moving to another screen starts from the device width again.
  const [picked, setPicked] = useState<{ id: string; viewport: PreviewViewport } | null>(null)
  const viewport = (picked?.id === def.id ? picked.viewport : undefined) ?? deviceViewport
  const setViewport = (v: PreviewViewport) => setPicked({ id: def.id, viewport: v })
  const stage = useRef<HTMLDivElement>(null)
  // In full screen the screen fills the whole display (no frame, padding or fixed 720 px height).
  const [isFull, setIsFull] = useState(false)
  // Full screen on a screen barely wider than the device picked (a phone showing the 375 px one): the screen
  // takes the whole width instead of leaving thin margins (the same rule as LayoutFrame's fill).
  const narrowForPhone = useMediaQuery('(max-width: 534px)')
  const narrowForTablet = useMediaQuery('(max-width: 927px)')
  const wholeWidth = !viewport || viewport === 'full' || (viewport === 'mobile' && narrowForPhone) || (viewport === 'tablet' && narrowForTablet)
  useEffect(() => {
    const sync = () => setIsFull(document.fullscreenElement !== null && document.fullscreenElement === stage.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  // Marca da prévia: o conjunto de tokens do Sistema de design (cor, fonte e cantos) aplicado só a esta tela.
  const { data: tokenData } = useTokenSets()
  const [brandId, setBrandId] = useState(BRAND_TOKEN_SET_ID)
  const segmentSets = useMemo(() => segmentTokenSets(), [])
  const brandSets = [...allTokenSets(tokenData), ...segmentSets]
  const brand = segmentSets.find((x) => x.id === brandId) ?? getTokenSet(tokenData, brandId)
  // Safari on the iPhone has no Fullscreen API for elements, and the browser may also refuse it: then the
  // preview is brought into view and focused instead, so the button still does something useful.
  const fullscreen = () => {
    const el = stage.current
    if (!el) return
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
      return
    }
    const showInPage = () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      // Focus first: focusing during a smooth scroll stops it halfway.
      el.focus({ preventScroll: true })
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    }
    if (typeof el.requestFullscreen !== 'function' || document.fullscreenEnabled === false) showInPage()
    else el.requestFullscreen().catch(showInPage)
  }
  // Loaded once for both the code panel and the list of library parts.
  const sources = useSources(def.files)
  const parts = useMemo(() => (sources ? componentsUsedBy(def.files, sources) : []), [def.files, sources])
  const { index, prev, next } = neighbours(layouts, def.id)
  const exp = useExportState({ kind: 'layout', id: def.id }, { defaultTech: 'react' })
  useEffect(() => recordView('layout', def.id), [def.id])

  const brandVars = brand.id === BRAND_TOKEN_SET_ID ? undefined : tokenSetToVars(brand, theme ?? appTheme)

  return (
    <Page wide className="max-w-[1600px]">
      <header className="flex flex-wrap items-start justify-between gap-4 pb-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <span className="inscription text-fg-subtle">{def.category}</span>
          <h1 className="text-2xl font-semibold tracking-tight text-fg">{def.name}</h1>
          <p className="text-base text-fg-muted">{def.description}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {def.tags.map((t) => (
              <Badge key={t} tone="outline">
                {t}
              </Badge>
            ))}
          </div>
        </div>
        <PieceActions
          kind="modelo de tela"
          favoriteKind="layout"
          id={def.id}
          name={def.name}
          exp={exp}
          what="esta tela"
          test={{ onClick: fullscreen, hint: 'Abre a tela em tela cheia para clicar, digitar e navegar como num produto de verdade.' }}
        />
      </header>

      <PreviewToolbar
        className="mb-3"
        theme={theme ?? appTheme}
        onThemeChange={setTheme}
        background={previewBackground}
        onBackgroundChange={(b) => updateSettings({ previewBackground: b })}
        viewport={viewport ?? 'full'}
        onViewportChange={setViewport}
      >
        {(
          <Select
            aria-label="Marca da prévia (do Sistema de design e por segmento)"
            className="w-44"
            value={brand.id}
            onValueChange={setBrandId}
            options={brandSets.map((b) => ({ value: b.id, label: b.id === BRAND_TOKEN_SET_ID ? 'Marca: THOTH' : segmentSets.some((x) => x.id === b.id) ? `Segmento: ${b.name}` : `Marca: ${b.name}` }))}
          />
        )}
        <button
          type="button"
          onClick={fullscreen}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:h-11"
        >
          <HugeiconsIcon icon={FullScreenIcon} className="size-3.5" aria-hidden />
          Tela cheia
        </button>
        <span className="ml-auto font-mono text-xs text-fg-subtle">
          {viewport ? `${viewport === 'full' ? 1280 : viewport === 'tablet' ? 768 : 375} px · ` : ''}dados de exemplo
        </span>
      </PreviewToolbar>
      <div ref={stage} tabIndex={-1} aria-label={`Prévia: ${def.name}`} role="region" className={cn(
          'scroll-mt-4 focus-visible:outline-2 focus-visible:outline-ring',
          isFull ? 'h-dvh w-dvw overflow-y-auto' : 'rounded-xl border border-border p-2 sm:p-6',
          bgClass[previewBackground],
        )}
      >
        {isFull && !def.inline ? (
          <LayoutFrame fill Component={def.Component} theme={theme ?? appTheme} viewport={viewport ?? 'full'} vars={brandVars} />
        ) : def.inline ? (
          <LayoutOnPage
            Component={def.Component}
            theme={theme ?? appTheme}
            viewport={viewport ?? 'full'}
            vars={brandVars}
            bare={isFull && wholeWidth}
            className={isFull ? 'flex min-h-dvh flex-col [&>*]:flex-1' : undefined}
          />
        ) : viewport ? (
          <LayoutFrame Component={def.Component} theme={theme ?? appTheme} viewport={viewport} height={720} vars={brandVars} />
        ) : (
          // Same box as LayoutFrame at 720 px of height: 375 wide on phones, 768 on tablets, 1280 above.
          <div aria-hidden className="aspect-[375/720] max-h-[720px] w-full sm:aspect-[768/720] lg:aspect-[1280/720]" />
        )}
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
          <SectionHeader title="Código" />
          <ExportPanel state={exp} maxHeight="560px" />
        </section>
      </div>

      {/* The whole width: it lays itself out in columns instead of leaving the right side empty. */}
      <div className="mt-10">
        <ExportDetails state={exp} />
      </div>

      <RelatedIdeas kind="layout" id={def.id} />

      <RelatedItems
        title="Peças da biblioteca usadas nesta tela"
        items={parts.map((c) => ({ href: `/components/${c.id}`, name: c.name }))}
      />

      <ItemPager
        label="Modelos de tela vizinhos"
        context={def.category}
        position={`${index + 1} de ${layouts.length} modelos de tela`}
        prev={prev && { href: `/layouts/${prev.id}`, name: prev.name, context: prev.category }}
        next={next && { href: `/layouts/${next.id}`, name: next.name, context: next.category }}
      />
    </Page>
  )
}
