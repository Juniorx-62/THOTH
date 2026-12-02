import { createFileRoute } from '@tanstack/react-router'
import { parseBrowseParams } from '~/features/browse/use-browse'
import { InspirationBoard } from '~/features/inspiration/InspirationBoard'
import { privateHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/inspiration')({
  validateSearch: (s: Record<string, unknown>) => ({
    ...parseBrowseParams(s, ['category', 'source', 'tag']),
    /** The reference open in the side panel. */
    ref: typeof s.ref === 'string' ? s.ref : undefined,
    /** ?new=1 from the command palette: open the form. */
    new: s.new ? (1 as const) : undefined,
  }),
  head: () => privateHead('Inspirações', '/inspiration', 'Guarde sites, capturas de tela e anotações que inspiram você e consulte enquanto cria. As referências ficam salvas neste navegador.'),
  staticData: { crumb: 'Inspirações', trail: [{ label: 'Referência' }] },
  component: InspirationBoard,
})
