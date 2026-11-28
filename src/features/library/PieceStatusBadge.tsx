import { Badge } from '~/components/ui'
import data from './piece-status.json'

type Status = 'testada' | 'com-pendencia' | 'nao-avaliada'
const statuses = data.pieces as Record<string, Status>

const info: Record<Status, { label: string; tone: 'success' | 'warning' | 'outline'; text: string }> = {
  testada: { label: 'Testada', tone: 'success', text: 'Passou no inspetor de contratos e no QA automático no navegador (3 larguras, 2 temas). Não é o mesmo que validada por uma pessoa.' },
  'com-pendencia': { label: 'Com pendência', tone: 'warning', text: 'O inspetor de contratos ou o QA no navegador apontou algo. Rode `node scripts/evaluate-pieces.mjs` para ver o motivo.' },
  'nao-avaliada': { label: 'Não avaliada', tone: 'outline', text: 'Entrou depois da última rodada do QA automático.' },
}

export function pieceStatus(id: string): Status | undefined {
  return statuses[id]
}

/**
 * Automatic test status of a component. Shown only when the status file knows the piece; the
 * text says what "testada" means and what it does not, so nobody reads it as "validated by a person".
 */
export function PieceStatusBadge({ id, compact = false }: { id: string; compact?: boolean }) {
  const s = statuses[id]
  if (!s) return null
  // On a card only the exception speaks: "Testada" on almost every card said nothing.
  if (compact && s !== 'com-pendencia') return null
  const i = info[s]
  return (
    <span title={`${i.text}${data.date ? ` (avaliação de ${data.date})` : ''}`} className="inline-flex">
      <Badge tone={i.tone}>{i.label}</Badge>
    </span>
  )
}
