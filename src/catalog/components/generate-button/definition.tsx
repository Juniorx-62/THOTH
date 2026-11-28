import { useEffect, useState } from 'react'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { GenerateButton, type GenerateStatus } from './GenerateButton'

interface GenerateButtonDemoProps {
  idleLabel: string
  generatingLabel: string
  doneLabel: string
  duration: number
  size: 'sm' | 'md' | 'lg'
  cancelable: boolean
  disabled: boolean
}

function GenerateButtonDemo({ idleLabel, generatingLabel, doneLabel, duration, size, cancelable, disabled }: GenerateButtonDemoProps) {
  const [status, setStatus] = useState<GenerateStatus>('idle')
  useEffect(() => {
    if (status !== 'generating') return
    const t = window.setTimeout(() => setStatus('done'), duration)
    return () => window.clearTimeout(t)
  }, [status, duration])
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <GenerateButton
        status={status}
        idleLabel={idleLabel}
        generatingLabel={generatingLabel}
        doneLabel={doneLabel}
        subject="O resumo"
        size={size}
        disabled={disabled}
        onGenerate={() => setStatus('generating')}
        onCancel={cancelable ? () => setStatus('idle') : undefined}
      />
      <p className="min-h-5 text-center text-sm text-fg-muted">{status === 'done' ? 'Resumo: três pontos principais, um prazo e um responsável.' : ''}</p>
    </div>
  )
}

export const generateButtonDefinition = defineComponent<GenerateButtonDemoProps>({
  id: 'generate-button',
  name: 'Botão de gerar',
  term: 'Generate button',
  description: 'Botão para trabalhos demorados, como gerar um texto ou uma imagem: passa por pronto, gerando e concluído, vira Cancelar enquanto trabalha e avisa quando termina.',
  category: 'buttons',
  tags: ['gerar', 'ia', 'carregando', 'cancelar', 'generate', 'loading', 'assistente'],
  addedAt: '2026-11-26T14:20:00Z',
  files: [{ name: 'GenerateButton.tsx', path: 'components/generate-button/GenerateButton.tsx' }],
  reference: { label: 'WAI-ARIA: aria-busy', url: 'https://www.w3.org/TR/wai-aria-1.2/#aria-busy' },
  defaultProps: { idleLabel: 'Gerar resumo', generatingLabel: 'Gerando…', doneLabel: 'Gerar de novo', duration: 2500, size: 'md', cancelable: true, disabled: false },
  controls: {
    idleLabel: { type: 'text', label: 'Texto inicial' },
    generatingLabel: { type: 'text', label: 'Texto gerando' },
    doneLabel: { type: 'text', label: 'Texto ao concluir' },
    duration: { type: 'number', label: 'Tempo de geração', min: 500, max: 8000, step: 250, unit: 'ms' },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    cancelable: { type: 'boolean', label: 'Pode cancelar' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Resumo', props: {} },
    { name: 'Imagem', description: 'Trabalho mais longo', props: { idleLabel: 'Gerar imagem', generatingLabel: 'Criando a imagem…', doneLabel: 'Criar outra', duration: 5000, size: 'lg' } },
  ],
  states: [
    { name: 'Sem cancelar', props: { cancelable: false } },
    { name: 'Desativado', props: { disabled: true } },
  ],
  layout: 'center',
  Preview: (props) => <GenerateButtonDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { GenerateButton, type GenerateStatus } from './GenerateButton'\n\nconst [estado, setEstado] = useState<GenerateStatus>('idle')\n\n` +
    jsx('GenerateButton', { status: raw('estado'), idleLabel: p.idleLabel, generatingLabel: p.generatingLabel, doneLabel: p.doneLabel, size: p.size, disabled: p.disabled, onGenerate: raw("() => setEstado('generating')"), onCancel: p.cancelable ? raw("() => setEstado('idle')") : undefined }, { defaults: { idleLabel: 'Gerar resumo', generatingLabel: 'Gerando…', doneLabel: 'Gerar de novo', size: 'md', disabled: false } }),
  a11y: [
    'É um botão comum: Tab, Enter e Espaço. O foco fica nele o tempo todo; ao gerar, ele vira Cancelar (se houver cancelamento) e fica marcado como ocupado.',
    'O início e o fim do trabalho são anunciados numa região de aviso ("Gerando…", "O resumo está pronto."), sem tirar o foco do botão.',
    'O botão pulsa só enquanto gera e para com movimento reduzido; o texto continua dizendo o estado.',
  ],
})
