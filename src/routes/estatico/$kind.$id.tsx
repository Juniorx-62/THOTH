import { createFileRoute, notFound } from '@tanstack/react-router'
import { MotionGlobalConfig } from 'motion/react'
import { useEffect, useState } from 'react'
import { getLayout } from '~/catalog/layouts-catalog'
import { staticSourceHash } from '~/features/export/static'
import { pageHead } from '~/lib/seo'
import { SITE_NAME } from '~/lib/site'

/**
 * Captura do HTML estático (decisão 0027, etapa 6): a peça pura, sem a moldura da página, com as
 * animações do Motion instantâneas, para scripts/export-static.mjs ler a marcação no estado final.
 * Ferramenta interna: fora do sitemap (sitemap.ts só lista as páginas do catálogo) e com noindex.
 * Por enquanto só modelos de tela (o piloto).
 */
export const Route = createFileRoute('/estatico/$kind/$id')({
  loader: ({ params }) => {
    const def = params.kind === 'layout' ? getLayout(params.id) : undefined
    if (!def) throw notFound()
    return { id: def.id, name: def.name, crumb: def.name }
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

function StaticCapture() {
  const { id } = Route.useLoaderData()
  const def = getLayout(id)!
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

  useEffect(() => {
    let live = true
    void staticSourceHash(def.files.map((f) => f.path)).then((h) => live && setHash(h))
    return () => {
      live = false
    }
  }, [def])

  const Screen = def.Component
  return (
    <div id="static-capture" data-kind="layout" data-id={def.id} data-name={def.name} data-source-hash={hash} data-ready={ready && !!hash}>
      {ready && (
        <div className="bg-background font-sans text-fg">
          <Screen />
        </div>
      )}
    </div>
  )
}
