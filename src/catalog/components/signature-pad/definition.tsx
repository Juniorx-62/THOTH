import { useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { SignaturePad } from './SignaturePad'

interface SignaturePadDemoProps {
  label: string
  height: number
  allowTyped: boolean
  disabled: boolean
}

function SignaturePadDemo({ label, height, allowTyped, disabled }: SignaturePadDemoProps) {
  const [value, setValue] = useState<string | null>(null)
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <SignaturePad label={label} height={height} allowTyped={allowTyped} disabled={disabled} onChange={setValue} />
      <p className="text-xs text-fg-subtle" aria-live="polite">
        {value ? (value.startsWith('texto:') ? 'Assinatura digitada pronta para enviar.' : 'Assinatura desenhada pronta para enviar.') : 'Nenhuma assinatura ainda.'}
      </p>
    </div>
  )
}

export const signaturePadDefinition = defineComponent<SignaturePadDemoProps>({
  id: 'signature-pad',
  name: 'Campo de assinatura',
  term: 'Signature pad',
  description: 'Área para assinar com o mouse, o dedo ou a caneta, com botão de limpar e a opção de digitar o nome no lugar. Entrega a imagem da assinatura em PNG.',
  category: 'inputs',
  tags: ['assinatura', 'desenhar', 'canvas', 'contrato', 'signature', 'sign'],
  addedAt: '2026-11-26T13:00:00Z',
  files: [{ name: 'SignaturePad.tsx', path: 'components/signature-pad/SignaturePad.tsx' }],
  reference: { label: 'WCAG 2.2: alternativa a gestos de arrastar', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html' },
  defaultProps: { label: 'Assinatura', height: 160, allowTyped: true, disabled: false },
  controls: {
    label: { type: 'text', label: 'Rótulo' },
    height: { type: 'number', label: 'Altura', min: 100, max: 280, step: 10, unit: 'px' },
    allowTyped: { type: 'boolean', label: 'Permitir digitar o nome', description: 'Alternativa para quem não desenha' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Padrão', props: {} },
    { name: 'Alta', description: 'Mais espaço para assinaturas grandes', props: { height: 240 } },
  ],
  states: [
    { name: 'Só desenhar', props: { allowTyped: false } },
    { name: 'Desativado', props: { disabled: true } },
  ],
  layout: 'center',
  Preview: (props) => <SignaturePadDemo {...props} />,
  usage: (p) =>
    `import { SignaturePad } from './SignaturePad'\n\n` +
    jsx('SignaturePad', { label: p.label, height: p.height, allowTyped: p.allowTyped, disabled: p.disabled, onChange: raw('(valor) => console.log(valor)') }, { defaults: { label: 'Assinatura', height: 160, allowTyped: true, disabled: false } }),
  a11y: [
    'Desenhar exige ponteiro, então há sempre a alternativa "Digitar o nome": um campo de texto comum, que o teclado e o leitor de tela usam normalmente.',
    'A área de desenho é uma imagem com nome e descrição; o resultado ("Assinatura desenhada pronta para enviar") é anunciado numa região de aviso.',
    'Limpar e Digitar o nome são botões comuns do Tab. Não há animação.',
  ],
})
