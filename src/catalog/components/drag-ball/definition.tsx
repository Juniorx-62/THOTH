import { useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { DragBall, type Corner } from './DragBall'

interface DragBallDemoProps {
  label: string
  corner: Corner
  size: number
  inset: number
  disabled: boolean
}

function DragBallDemo({ label, corner, size, inset, disabled }: DragBallDemoProps) {
  return <Keyed key={corner} label={label} corner={corner} size={size} inset={inset} disabled={disabled} />
}

function Keyed({ label, corner, size, inset, disabled }: DragBallDemoProps) {
  const [at, setAt] = useState<Corner>(corner)
  return (
    <div className="h-56 w-full max-w-sm">
      <DragBall label={label} corner={at} onCornerChange={setAt} size={size} inset={inset} disabled={disabled} />
    </div>
  )
}

export const dragBallDefinition = defineComponent<DragBallDemoProps>({
  id: 'drag-ball',
  name: 'Bola arrastável',
  term: 'Draggable ball',
  description: 'Botão flutuante que a pessoa arrasta e que se acomoda no canto mais próximo ao soltar. As setas do teclado levam a bola de um canto ao outro.',
  category: 'buttons',
  tags: ['bola', 'flutuante', 'arrastar', 'canto', 'assistente', 'drag', 'floating button'],
  addedAt: '2026-11-26T17:10:00Z',
  files: [{ name: 'DragBall.tsx', path: 'components/drag-ball/DragBall.tsx' }],
  reference: { label: 'WCAG 2.2: alternativa a arrastar (2.5.7)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html' },
  defaultProps: { label: 'Assistente', corner: 'bottom-right', size: 48, inset: 12, disabled: false },
  controls: {
    label: { type: 'text', label: 'Nome para leitores de tela' },
    corner: {
      type: 'select',
      label: 'Canto inicial',
      options: [
        { value: 'top-left', label: 'Superior esquerdo' },
        { value: 'top-right', label: 'Superior direito' },
        { value: 'bottom-left', label: 'Inferior esquerdo' },
        { value: 'bottom-right', label: 'Inferior direito' },
      ],
    },
    size: { type: 'number', label: 'Diâmetro', min: 36, max: 72, step: 2, unit: 'px' },
    inset: { type: 'number', label: 'Distância da borda', min: 0, max: 32, step: 2, unit: 'px' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Canto inferior', props: {} },
    { name: 'Canto superior', props: { corner: 'top-left', label: 'Ajuda' } },
    { name: 'Grande', props: { size: 64 } },
  ],
  states: [{ name: 'Desativado', props: { disabled: true } }],
  layout: 'center',
  Preview: (props) => <DragBallDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { DragBall, type Corner } from './DragBall'\n\nconst [canto, setCanto] = useState<Corner>('${p.corner}')\n\n// O pai precisa ter altura definida: a bola se move dentro dele.\n` +
    jsx('DragBall', { label: p.label, corner: raw('canto'), onCornerChange: raw('setCanto'), size: p.size, inset: p.inset, disabled: p.disabled }, { defaults: { size: 48, inset: 12, disabled: false } }),
  a11y: [
    'Arrastar nunca é o único caminho: com a bola em foco, as setas levam ao próximo canto, e o canto novo é anunciado ("canto superior esquerdo").',
    'O nome do botão diz onde a bola está e como mudá-la.',
    'Com movimento reduzido, a bola pula para o canto em vez de deslizar.',
  ],
})
