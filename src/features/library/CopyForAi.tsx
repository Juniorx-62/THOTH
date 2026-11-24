import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { SparklesIcon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Button, Tooltip, useToast } from '~/components/ui'
import { copyText } from '~/lib/utils'

const TARGET = { react: 'React', html: 'HTML' } as const

/**
 * Copies the item's Markdown spec (objective, visual context, behaviour,
 * properties, accessibility, dependencies and reference code) to paste into
 * an AI assistant such as Claude or ChatGPT. The target technology follows
 * the one picked in the code panel; "Markdown para IA" there shows the text.
 */
export function CopyForAi({ getText, target, className, label = 'Copiar para IA', what = 'Especificação em Markdown' }: { getText: () => string | Promise<string>; target?: keyof typeof TARGET; className?: string; label?: string; what?: string }) {
  const { toast } = useToast()
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await copyText(await getText())
      setDone(true)
      setTimeout(() => setDone(false), 2000)
      toast({
        title: 'Copiado para colar numa IA',
        description: `${what}${target ? ` para implementar em ${TARGET[target]}` : ''}, com o código de referência.`,
        variant: 'success',
      })
    } catch {
      toast({ title: 'Não foi possível copiar', description: 'O navegador bloqueou a área de transferência.', variant: 'error' })
    }
  }
  return (
    <Tooltip
      content={`Copia uma especificação em Markdown${target ? ` (destino: ${TARGET[target]})` : ''} para colar no Claude, no ChatGPT ou em outra IA e pedir a implementação no seu projeto`}
    >
      <Button variant="ghost" leftIcon={done ? <HugeiconsIcon icon={Tick02Icon} aria-hidden /> : <HugeiconsIcon icon={SparklesIcon} aria-hidden />} onClick={copy} className={className}>
        {done ? 'Copiado' : label}
      </Button>
    </Tooltip>
  )
}
