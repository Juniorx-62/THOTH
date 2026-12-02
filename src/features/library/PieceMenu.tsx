import { useNavigate } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, ArrowLeftRightIcon, DashboardSquare01Icon, MoreHorizontalIcon, SparklesIcon } from '@hugeicons/core-free-icons'
import { Button, DropdownMenu, useToast, type MenuEntry } from '~/components/ui'
import { addToBench, MAX_ITEMS } from '~/data/stores/bench'
import { reportUrl, type PieceKind } from '~/features/feedback/ReportProblem'
import { copyText } from '~/lib/utils'

/**
 * As ações de apoio de uma peça num menu só ("Mais ações"), para o cabeçalho ficar limpo: o que a pessoa mais
 * faz (pegar o código, testar, favoritar) fica à vista; copiar o prompt, levar à bancada, comparar e reportar
 * um problema ficam um toque adiante. Cada item faz o que o botão separado fazia.
 */
export function PieceMenu({
  kind,
  id,
  name,
  prompt,
  bench = false,
  compare = false,
}: {
  kind: PieceKind
  id: string
  name: string
  /** Quando há, o primeiro item copia a especificação da peça como prompt (Markdown). */
  prompt?: { getText: () => string | Promise<string>; target?: 'react' | 'html'; what: string }
  /** Mostra "Adicionar à bancada" (só componentes). */
  bench?: boolean
  /** Mostra "Comparar" (só componentes). */
  compare?: boolean
}) {
  const { toast } = useToast()
  const navigate = useNavigate()

  const copyPrompt = async () => {
    if (!prompt) return
    try {
      await copyText(await prompt.getText())
      toast({ title: 'Prompt copiado', description: `Cole numa IA (Claude, ChatGPT…) para implementar${prompt.target === 'html' ? ' em HTML, CSS e JavaScript puro' : prompt.target === 'react' ? ' em React' : ''}.`, variant: 'success' })
    } catch {
      toast({ title: 'Não foi possível copiar', description: 'O navegador bloqueou a área de transferência. Abra a aba "Prompt para IA" do painel de código e copie o texto de lá.', variant: 'error' })
    }
  }

  const items: MenuEntry[] = [
    ...(prompt ? [{ label: 'Copiar prompt', icon: <HugeiconsIcon icon={SparklesIcon} aria-hidden />, onSelect: () => void copyPrompt() }] : []),
    ...(bench
      ? [
          {
            label: 'Adicionar à bancada',
            icon: <HugeiconsIcon icon={DashboardSquare01Icon} aria-hidden />,
            onSelect: () =>
              toast(addToBench(id) ? { title: 'Na bancada', description: `${name} foi para a bancada.`, variant: 'success' } : { title: 'Bancada cheia', description: `A bancada aceita até ${MAX_ITEMS} peças.`, variant: 'error' }),
          },
        ]
      : []),
    ...(compare ? [{ label: 'Comparar com outras peças', icon: <HugeiconsIcon icon={ArrowLeftRightIcon} aria-hidden />, onSelect: () => void navigate({ to: '/compare', search: { ids: id } }) }] : []),
    { type: 'separator' as const },
    { label: 'Reportar problema', icon: <HugeiconsIcon icon={Alert02Icon} aria-hidden />, onSelect: () => window.open(reportUrl(kind, id, name), '_blank', 'noopener,noreferrer') },
  ]

  return (
    <DropdownMenu align="end" items={items}>
      <Button variant="ghost" size="icon" aria-label={`Mais ações para ${name}`} title="Mais ações: copiar prompt, bancada, comparar, reportar problema">
        <HugeiconsIcon icon={MoreHorizontalIcon} aria-hidden />
      </Button>
    </DropdownMenu>
  )
}
