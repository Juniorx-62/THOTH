import { createFileRoute } from '@tanstack/react-router'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Bench } from '~/features/bench/Bench'
import { privateHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/bench')({
  head: () => privateHead('Bancada', '/bench', 'Uma mesa para juntar componentes vivos lado a lado, arrastar, travar no lugar e ampliar, guardada neste navegador.'),
  staticData: { crumb: 'Bancada', trail: [{ label: 'Ferramentas' }] },
  component: BenchPage,
})

function BenchPage() {
  return (
    <Page>
      <PageHeader eyebrow="Ferramentas" title="Bancada" description="Junte componentes vivos no mesmo lugar para ver como ficam lado a lado. Arraste pelo título, trave no lugar e use o zoom. Fica guardada neste navegador." />
      <Bench />
    </Page>
  )
}
