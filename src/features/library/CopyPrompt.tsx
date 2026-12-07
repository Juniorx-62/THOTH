import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { SparklesIcon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Button, Tooltip, useToast } from '~/components/ui'
import { copyText } from '~/lib/utils'

const TARGET = { react: 'React', html: 'HTML, CSS e JavaScript puro' } as const

/**
 * O botão "Copiar para IA" das páginas sem barra de ações de peça (Área de testes, Estúdio). Em toda página ele copia o MESMO texto
 * que a aba "Prompt para IA" do painel de código mostra: uma especificação em
 * Markdown (objetivo, visual, estrutura, comportamento, acessibilidade,
 * dependências e código de referência) para colar numa IA como o Claude ou o
 * ChatGPT. A aba serve só para ler esse texto; o botão copia sem abrir a aba.
 *
 * `target` diz para qual tecnologia o prompt pede a implementação; `what` diz,
 * na dica, o que será copiado (ex.: "a página Preços do modelo").
 */
export function CopyPrompt({
  getText,
  target,
  what = 'a especificação deste item',
  className,
  size,
}: {
  getText: () => string | Promise<string>
  target?: keyof typeof TARGET
  what?: string
  className?: string
  size?: 'sm' | 'md'
}) {
  const { toast } = useToast()
  const [done, setDone] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    try {
      await copyText(await getText())
      setDone(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setDone(false), 2000)
      toast({ title: 'Prompt copiado', description: `Cole numa IA (Claude, ChatGPT…) para implementar${target ? ` em ${TARGET[target]}` : ''}.`, variant: 'success' })
    } catch {
      toast({ title: 'Não foi possível copiar', description: 'O navegador bloqueou a área de transferência. Abra a aba "Prompt para IA" do painel de código e copie o texto de lá.', variant: 'error' })
    }
  }
  return (
    <Tooltip content={`Copia ${what} como um prompt em Markdown${target ? `, para implementar em ${TARGET[target]}` : ''}. É o mesmo texto da aba "Prompt para IA".`}>
      <Button variant="ghost" size={size} leftIcon={<HugeiconsIcon icon={done ? Tick02Icon : SparklesIcon} aria-hidden />} onClick={copy} className={className}>
        {done ? 'Copiado' : 'Copiar para IA'}
        <span role="status" className="sr-only">{done ? 'Prompt copiado para a área de transferência' : ''}</span>
      </Button>
    </Tooltip>
  )
}
