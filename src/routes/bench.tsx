import { createFileRoute } from '@tanstack/react-router'
import { Bench } from '~/features/bench/Bench'
import { privateHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/bench')({
  head: () => privateHead('Bancada', '/bench', 'Uma mesa infinita para juntar componentes vivos lado a lado: arraste, redimensione, alinhe, organize em camadas e dê zoom. Fica guardada neste navegador.'),
  staticData: { crumb: 'Bancada', trail: [{ label: 'Ferramentas' }] },
  // The bench is a full-height workspace with its own slim header and title.
  component: Bench,
})
