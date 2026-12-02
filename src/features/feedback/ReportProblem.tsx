import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon } from '@hugeicons/core-free-icons'
import { buttonClasses } from '~/components/ui'
import { REPO_URL } from '~/lib/site'

export type PieceKind = 'componente' | 'animação' | 'modelo de tela' | 'Orthos UI'

/** Endereço da issue já preenchida com o tipo e o id da peça. Nada é enviado pelo app. */
export function reportUrl(kind: PieceKind, id: string, name: string) {
  const title = `Problema em ${kind}: ${name}`
  const body = `**Peça:** ${kind} \`${id}\`\n**Página:** (cole o endereço aqui)\n\n**O que aconteceu:**\n\n**O que você esperava:**\n\n**Navegador e tela (opcional):**\n`
  return `${REPO_URL}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`
}

/** Link "Reportar problema" (abre uma issue pré-preenchida no repositório). */
export function ReportProblem({ kind, id, name }: { kind: PieceKind; id: string; name: string }) {
  return (
    <a href={reportUrl(kind, id, name)} target="_blank" rel="noopener noreferrer" className={buttonClasses('ghost', 'md')}>
      <HugeiconsIcon icon={Alert02Icon} className="size-4" aria-hidden />
      Reportar problema
      <span className="sr-only"> em {name} (abre o GitHub em outra aba)</span>
    </a>
  )
}
