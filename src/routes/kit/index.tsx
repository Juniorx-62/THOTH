import { createFileRoute, redirect } from '@tanstack/react-router'
import { parseBrowseParams } from '~/features/browse/use-browse'

/**
 * A lista do Orthos UI (antes chamada Kit HTML) foi juntada à de Componentes, com o filtro de tecnologia
 * (ADR 0025). Os links antigos (`/kit`, `/kit?group=…`) seguem valendo e abrem a lista já filtrada.
 */
export const Route = createFileRoute('/kit/')({
  validateSearch: (s: Record<string, unknown>) => parseBrowseParams(s, ['group']),
  beforeLoad: ({ search }) => {
    throw redirect({ to: '/components', search: { tech: 'html', ...(search.group ? { group: search.group } : {}), ...(search.q ? { q: search.q } : {}) }, replace: true })
  },
})
