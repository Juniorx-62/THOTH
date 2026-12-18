import { defineComponent, options } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { AspectFrame, type AspectName } from './AspectFrame'

interface AspectFrameDemoProps {
  ratio: AspectName
  fit: 'cover' | 'contain'
  rounded: 'none' | 'md' | 'xl'
  showCaption: boolean
}

export const aspectFrameDefinition = defineComponent<AspectFrameDemoProps>({
  id: 'aspect-frame',
  name: 'Moldura de proporção',
  term: 'Aspect ratio',
  description: 'Mantém imagem ou vídeo sempre na mesma proporção (1:1, 16:9, 9:16 e outras), qualquer que seja a largura, para a grade não pular enquanto a mídia carrega.',
  category: 'layout',
  tags: ['proporção', 'aspect ratio', 'imagem', 'moldura', 'vídeo', '16:9', 'quadrado'],
  addedAt: '2026-11-26T13:10:00Z',
  files: [{ name: 'AspectFrame.tsx', path: 'components/aspect-frame/AspectFrame.tsx' }],
  reference: { label: 'MDN: aspect-ratio', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio' },
  defaultProps: { ratio: '16:9', fit: 'cover', rounded: 'xl', showCaption: true },
  controls: {
    ratio: { type: 'select', label: 'Proporção', options: ['1:1', '4:3', '3:2', '16:9', '21:9', '3:4', '9:16'].map((v) => ({ value: v, label: v })) },
    fit: {
      type: 'segmented',
      label: 'Encaixe',
      options: [
        { value: 'cover', label: 'Preencher' },
        { value: 'contain', label: 'Mostrar tudo' },
      ],
    },
    rounded: { type: 'segmented', label: 'Cantos', options: options('none', 'md', 'xl') },
    showCaption: { type: 'boolean', label: 'Mostrar a proporção' },
  },
  variants: [
    { name: 'Paisagem', props: {} },
    { name: 'Quadrado', props: { ratio: '1:1' } },
    { name: 'Retrato', description: 'Formato de história', props: { ratio: '9:16' } },
  ],
  states: [{ name: 'Mostrar tudo', props: { fit: 'contain', ratio: '4:3' } }],
  layout: 'center',
  Preview: ({ ratio, fit, rounded, showCaption }) => (
    <div className={ratio === '9:16' || ratio === '3:4' ? 'w-full max-w-[12rem]' : 'w-full max-w-sm'}>
      <AspectFrame ratio={ratio} fit={fit} rounded={rounded} src="/fotos/cafe/cafe-coado.webp" alt="Café coado sendo servido numa xícara" caption={showCaption ? ratio : undefined} />
    </div>
  ),
  usage: (p) =>
    `import { AspectFrame } from './AspectFrame'\n\n` +
    jsx('AspectFrame', { ratio: p.ratio, fit: p.fit, rounded: p.rounded, src: '/fotos/cafe/cafe-coado.webp', alt: 'Café coado sendo servido numa xícara' }, { defaults: { ratio: '16:9', fit: 'cover', rounded: 'xl' } }),
  a11y: [
    'A moldura não recebe foco. Quem descreve a imagem é o texto alternativo (alt), que deve dizer o que a imagem mostra; use alt vazio só se ela for puramente decorativa.',
    'A etiqueta com a proporção é decorativa e visual.',
    'Não há movimento, então nada muda com movimento reduzido.',
  ],
})
