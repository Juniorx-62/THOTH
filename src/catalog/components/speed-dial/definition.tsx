import { useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { SpeedDial, type DialAction } from './SpeedDial'

const actions: DialAction[] = [
  { id: 'doc', label: 'Novo documento' },
  { id: 'folder', label: 'Nova pasta' },
  { id: 'upload', label: 'Enviar arquivo' },
]

interface SpeedDialDemoProps {
  label: string
  direction: 'up' | 'left'
  count: number
  disabled: boolean
}

function SpeedDialDemo({ label, direction, count, disabled }: SpeedDialDemoProps) {
  const [last, setLast] = useState('')
  return (
    <div className="relative flex h-64 w-full max-w-sm items-end justify-end rounded-xl border border-dashed border-border-strong bg-muted/30 p-4">
      <p aria-live="polite" className="absolute top-3 left-4 text-xs text-fg-muted">
        {last ? `Escolhido: ${last}` : 'Abra o botão e escolha uma ação.'}
      </p>
      <SpeedDial label={label} direction={direction} disabled={disabled} actions={actions.slice(0, count)} onAction={(id) => setLast(actions.find((a) => a.id === id)?.label ?? id)} />
    </div>
  )
}

export const speedDialDefinition = defineComponent<SpeedDialDemoProps>({
  id: 'speed-dial',
  name: 'Botão flutuante',
  term: 'Speed dial',
  description: 'Botão flutuante que abre uma lista curta de ações (novo documento, nova pasta, enviar arquivo). Esc fecha e devolve o foco ao botão.',
  category: 'buttons',
  tags: ['botão flutuante', 'fab', 'criar', 'ações', 'speed dial', 'adicionar', 'menu'],
  addedAt: '2026-11-26T18:20:00Z',
  files: [{ name: 'SpeedDial.tsx', path: 'components/speed-dial/SpeedDial.tsx' }],
  reference: { label: 'WAI-ARIA APG: padrão de divulgação', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/' },
  defaultProps: { label: 'Criar', direction: 'up', count: 3, disabled: false },
  controls: {
    label: { type: 'text', label: 'Nome do botão principal' },
    direction: {
      type: 'segmented',
      label: 'Direção',
      options: [
        { value: 'up', label: 'Para cima' },
        { value: 'left', label: 'Para a esquerda' },
      ],
    },
    count: { type: 'number', label: 'Quantidade de ações', min: 1, max: 3 },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Para cima', props: {} },
    { name: 'Para a esquerda', props: { direction: 'left', count: 2 } },
  ],
  states: [{ name: 'Desativado', props: { disabled: true } }],
  layout: 'center',
  Preview: (props) => <SpeedDialDemo {...props} />,
  usage: (p) =>
    `import { SpeedDial } from './SpeedDial'\n\nconst acoes = [{ id: 'doc', label: 'Novo documento' }, { id: 'folder', label: 'Nova pasta' }]\n\n// Posicione o botão no canto da tela (por exemplo, fixed bottom-4 right-4).\n` +
    jsx('SpeedDial', { label: p.label, direction: p.direction, actions: raw('acoes'), onAction: raw('(id) => console.log(id)'), disabled: p.disabled }, { defaults: { label: 'Criar', direction: 'up', disabled: false } }),
  a11y: [
    'O botão principal é um botão de divulgação (aria-expanded) com nome claro; as ações são botões comuns com texto visível, alcançados pelo Tab na ordem em que aparecem.',
    'Esc fecha a lista e devolve o foco ao botão principal; escolher uma ação também fecha. Fechada, a lista fica fora do Tab e do leitor de tela.',
    'O sinal de mais gira ao abrir e as ações deslizam; com movimento reduzido, tudo muda sem animar.',
  ],
})
