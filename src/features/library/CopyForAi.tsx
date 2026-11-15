import { useState } from 'react'
import { Check, Sparkles } from 'lucide-react'
import { Button, Tooltip, useToast } from '~/components/ui'
import { copyText } from '~/lib/utils'

/**
 * Copies a Markdown description of the item (what it is, how to use it and the
 * code) to paste into an AI assistant such as ChatGPT or Claude, or into docs.
 */
export function CopyForAi({ getText, className }: { getText: () => string | Promise<string>; className?: string }) {
  const { toast } = useToast()
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await copyText(await getText())
      setDone(true)
      setTimeout(() => setDone(false), 2000)
      toast({ title: 'Copiado para colar numa IA', description: 'Descrição, modo de usar e código, em Markdown.', variant: 'success' })
    } catch {
      toast({ title: 'Não foi possível copiar', description: 'O navegador bloqueou a área de transferência.', variant: 'error' })
    }
  }
  return (
    <Tooltip content="Copia a descrição, o modo de usar e o código num texto pronto para colar num assistente de IA">
      <Button variant="ghost" leftIcon={done ? <Check /> : <Sparkles />} onClick={copy} className={className}>
        {done ? 'Copiado' : 'Copiar para IA'}
      </Button>
    </Tooltip>
  )
}
