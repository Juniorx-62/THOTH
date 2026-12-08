import { createFileRoute, notFound } from '@tanstack/react-router'
import { MotionGlobalConfig } from 'motion/react'
import { useEffect, useMemo, useState, type ComponentType } from 'react'
import { getComponent } from '~/catalog/components-catalog'
import { getLayout } from '~/catalog/layouts-catalog'
import { staticSourceHash } from '~/features/export/static'
import { staticAllowed } from '~/features/export/static-policy'
import { pageHead } from '~/lib/seo'
import { SITE_NAME } from '~/lib/site'

/**
 * Captura do HTML estático (decisão 0027, etapas 6 e 7): a peça pura, sem a moldura da página, com as
 * animações do Motion instantâneas, para scripts/export-static.mjs ler a marcação no estado final.
 * Ferramenta interna: fora do sitemap (sitemap.ts só lista as páginas do catálogo) e com noindex.
 * Modelos de tela e os componentes que a política (static-policy.ts) libera para o estático.
 */
function lookup(kind: string, id: string) {
  if (kind === 'layout') {
    const def = getLayout(id)
    return def && { id: def.id, name: def.name, files: def.files, Screen: def.Component as ComponentType, layout: 'fill' as const }
  }
  if (kind === 'component' && staticAllowed(id)) {
    const def = getComponent(id)
    if (!def) return undefined
    const Preview = def.Preview
    return { id: def.id, name: def.name, files: def.files, Screen: () => <Preview {...def.defaultProps} />, layout: def.layout ?? 'center' }
  }
  return undefined
}

export const Route = createFileRoute('/estatico/$kind/$id')({
  loader: ({ params }) => {
    const def = lookup(params.kind, params.id)
    if (!def) throw notFound()
    return { kind: params.kind, id: def.id, name: def.name, crumb: def.name }
  },
  head: ({ loaderData, params }) =>
    pageHead({
      title: `Captura estática: ${loaderData?.name ?? params.id} · ${SITE_NAME}`,
      description: 'Ferramenta interna da exportação: a peça no estado inicial, para gerar o HTML estático.',
      path: `/estatico/${params.kind}/${params.id}`,
      noindex: true,
    }),
  component: StaticCapture,
})

/** Invólucro de um componente: o espaço em volta da prévia, como na página da peça. */
const COMPONENT_FRAME = {
  center: 'flex flex-col items-center justify-center gap-4 p-8',
  top: 'flex flex-col items-center gap-4 p-8',
  fill: 'mx-auto w-full max-w-4xl p-6',
} as const

function StaticCapture() {
  const { kind, id } = Route.useLoaderData()
  // Uma vez por peça: a prévia de um componente é uma função nova a cada chamada, e trocar de função remontaria a peça.
  const def = useMemo(() => lookup(kind, id)!, [kind, id])
  const [ready, setReady] = useState(false)
  const [hash, setHash] = useState<string>()

  // Só no navegador e só enquanto esta página está aberta: as animações terminam no primeiro quadro.
  // A peça monta depois de ligar a opção, para nenhuma animação começar do jeito normal.
  useEffect(() => {
    const before = MotionGlobalConfig.instantAnimations
    MotionGlobalConfig.instantAnimations = true
    setReady(true)
    return () => {
      MotionGlobalConfig.instantAnimations = before
    }
  }, [])

  const files = def.files
  useEffect(() => {
    let live = true
    void staticSourceHash(files.map((f) => f.path)).then((h) => live && setHash(h))
    return () => {
      live = false
    }
  }, [files])

  const Screen = def.Screen
  return (
    <div id="static-capture" data-kind={kind} data-id={def.id} data-name={def.name} data-source-hash={hash} data-ready={ready && !!hash}>
      {ready && (
        <div className="bg-background font-sans text-fg">
          {kind === 'component' ? (
            <div className={COMPONENT_FRAME[def.layout]}>
              <Screen />
            </div>
          ) : (
            <Screen />
          )}
        </div>
      )}
    </div>
  )
}
