import { createFileRoute } from '@tanstack/react-router'
import { StudioPage } from '~/features/studio/StudioPage'
import { pageHead, webAppLd } from '~/lib/seo'
import { SITE_NAME } from '~/lib/site'

const DESCRIPTION = 'Crie degradês e shaders, veja atrás de um site de teste, confira o contraste do texto e copie o código.'

export const Route = createFileRoute('/studio/')({
  head: () =>
    pageHead({
      title: `Estúdio de shaders e degradês · ${SITE_NAME}`,
      description: DESCRIPTION,
      path: '/studio',
      jsonLd: [webAppLd({ name: `Estúdio de shaders do ${SITE_NAME}`, description: DESCRIPTION, path: '/studio' })],
    }),
  staticData: { crumb: 'Estúdio de shaders', trail: [{ label: 'Ferramentas' }] },
  component: StudioPage,
})
