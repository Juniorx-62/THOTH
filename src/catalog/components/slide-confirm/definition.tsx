import { useState } from 'react'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { SlideConfirm } from './SlideConfirm'

interface SlideConfirmDemoProps {
  label: string
  doneLabel: string
  threshold: number
  size: 'sm' | 'md' | 'lg'
  tone: 'primary' | 'danger'
  disabled: boolean
}

function SlideConfirmDemo({ label, doneLabel, threshold, size, tone, disabled }: SlideConfirmDemoProps) {
  const [done, setDone] = useState(false)
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SlideConfirm label={label} doneLabel={doneLabel} threshold={threshold} size={size} tone={tone} disabled={disabled} confirmed={done} onConfirm={() => setDone(true)} />
      <button
        type="button"
        onClick={() => setDone(false)}
        disabled={!done}
        className="self-start rounded-md px-2 py-1 text-xs font-medium text-fg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:invisible"
      >
        Refazer
      </button>
    </div>
  )
}

export const slideConfirmDefinition = defineComponent<SlideConfirmDemoProps>({
  id: 'slide-confirm',
  name: 'Deslizar para confirmar',
  term: 'Slide to confirm',
  description: 'Barra com alça que a pessoa arrasta até o fim para confirmar uma ação que não pode acontecer por engano, como pagar, apagar ou enviar. Também funciona só com o teclado.',
  category: 'buttons',
  tags: ['deslizar', 'confirmar', 'arrastar', 'pagamento', 'segurança', 'slide to confirm', 'swipe'],
  addedAt: '2026-11-26T10:00:00Z',
  files: [{ name: 'SlideConfirm.tsx', path: 'components/slide-confirm/SlideConfirm.tsx' }],
  reference: { label: 'WAI-ARIA APG: controle deslizante', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/slider/' },
  defaultProps: { label: 'Deslize para pagar', doneLabel: 'Pagamento enviado', threshold: 90, size: 'md', tone: 'primary', disabled: false },
  controls: {
    label: { type: 'text', label: 'Texto da barra' },
    doneLabel: { type: 'text', label: 'Texto depois de confirmar' },
    threshold: { type: 'number', label: 'Até onde arrastar', min: 50, max: 100, step: 5, unit: '%', description: 'Soltar antes disso volta ao começo' },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    tone: {
      type: 'segmented',
      label: 'Cor',
      options: [
        { value: 'primary', label: 'Principal' },
        { value: 'danger', label: 'Perigo' },
      ],
    },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Pagar', props: {} },
    { name: 'Apagar conta', description: 'Ação destrutiva', props: { label: 'Deslize para apagar', doneLabel: 'Conta apagada', tone: 'danger', threshold: 100 } },
  ],
  states: [
    { name: 'Desativado', props: { disabled: true } },
    { name: 'Texto longo', props: { label: 'Deslize até o fim para confirmar a transferência' } },
  ],
  layout: 'center',
  Preview: (props) => <SlideConfirmDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { SlideConfirm } from './SlideConfirm'\n\nconst [pago, setPago] = useState(false)\n\n` +
    jsx(
      'SlideConfirm',
      { label: p.label, doneLabel: p.doneLabel, threshold: p.threshold, size: p.size, tone: p.tone, disabled: p.disabled, confirmed: raw('pago'), onConfirm: raw('() => setPago(true)') },
      { defaults: { threshold: 90, size: 'md', tone: 'primary', disabled: false } },
    ),
  a11y: [
    'A alça é um controle deslizante: o Tab chega nela, as setas movem de 10 em 10 por cento, Home volta ao começo e End ou Enter confirmam direto, sem precisar arrastar.',
    'O leitor de tela anuncia o texto da barra e a posição em porcentagem; depois de confirmar, anuncia o texto de conclusão.',
    'Com movimento reduzido, a alça pula para a posição em vez de deslizar.',
  ],
})
