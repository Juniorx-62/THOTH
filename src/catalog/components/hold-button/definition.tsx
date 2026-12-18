import { defineComponent, toneOptions } from '../../define'
import { HoldButton } from './HoldButton'

interface HoldDemoProps {
  tone: 'primary' | 'danger'
  duration: number
  label: string
  holdingLabel: string
}

export const holdButtonDefinition = defineComponent<HoldDemoProps>({
  id: 'hold-button',
  name: 'Botão de segurar',
  term: 'Hold button',
  description:
    'Em vez de abrir uma janela de confirmação, o botão pede que você segure: um preenchimento corre por ele e, ao chegar ao fim, a ação acontece. Soltar antes cancela. Serve para excluir, enviar ou sair de algo difícil de desfazer.',
  category: 'buttons',
  tags: ['segurar', 'confirmar', 'excluir', 'destrutivo', 'pressionar e segurar', 'hold', 'press and hold'],
  addedAt: '2026-11-24T22:00:00Z',
  files: [{ name: 'HoldButton.tsx', path: 'components/hold-button/HoldButton.tsx' }],
  reference: { label: 'WCAG 2.2: cancelamento do ponteiro (soltar antes do fim cancela)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html' },
  defaultProps: { tone: 'danger', duration: 1200, label: 'Segure para excluir', holdingLabel: 'Segure…' },
  controls: {
    tone: { type: 'color', label: 'Cor', options: toneOptions('danger', 'primary') },
    duration: { type: 'number', label: 'Tempo de segurar', min: 400, max: 3000, step: 100, unit: 'ms' },
    label: { type: 'text', label: 'Texto do botão' },
    holdingLabel: { type: 'text', label: 'Texto enquanto segura' },
  },
  variants: [
    { name: 'Excluir', props: {} },
    { name: 'Rápido', description: 'Meio segundo, para ações menos graves', props: { duration: 500, tone: 'primary', label: 'Segure para enviar' } },
    { name: 'Demorado', description: 'Três segundos para o que não tem volta', props: { duration: 3000, label: 'Segure para apagar a conta' } },
  ],
  layout: 'center',
  Preview: ({ tone, duration, label, holdingLabel }) => (
    <HoldButton tone={tone} duration={duration} holdingLabel={holdingLabel} onConfirm={() => undefined}>
      {label}
    </HoldButton>
  ),
  usage: (p) => `import { HoldButton } from './HoldButton'

<HoldButton${p.tone !== 'danger' ? `\n  tone="${p.tone}"` : ''}${p.duration !== 1200 ? `\n  duration={${p.duration}}` : ''}
  onConfirm={() => excluirProjeto()}
>
  ${p.label}
</HoldButton>`,
  a11y: [
    'Funciona com mouse, toque e teclado: segure Espaço ou Enter para preencher; soltar antes do fim cancela.',
    'O leitor de tela é avisado quando a pessoa começa a segurar e quando a ação é confirmada.',
    'Um toque rápido não faz nada, e isso é o que protege contra o clique por engano. Para quem não consegue segurar, ofereça também a janela de confirmação.',
    'Perder o foco ou arrastar para fora cancela a ação.',
  ],
})
