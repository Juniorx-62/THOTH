import { createFileRoute } from '@tanstack/react-router'
import { StudioPage } from '~/features/studio/StudioPage'
import { pageHead } from '~/lib/seo'
import { SITE_NAME } from '~/lib/site'

export const Route = createFileRoute('/studio/')({
  head: () =>
    pageHead({
      title: `Estúdio de shaders e degradês · ${SITE_NAME}`,
      description: 'Crie degradês e shaders, veja atrás de um site de teste, confira o contraste do texto e copie o código.',
      path: '/studio',
    }),
  staticData: { crumb: 'Estúdio de shaders', trail: [{ label: 'Ferramentas' }] },
  component: StudioPage,
})
