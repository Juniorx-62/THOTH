import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Rating } from './Rating'

interface RatingDemoProps {
  value: number
  max: number
  allowHalf: boolean
  clearable: boolean
  readOnly: boolean
  disabled: boolean
  size: 'sm' | 'md' | 'lg'
  words: boolean
  showValue: boolean
}

const words = ['Péssima', 'Ruim', 'Regular', 'Boa', 'Ótima']
const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

function RatingDemo({ value, max, allowHalf, clearable, readOnly, disabled, size, words: withWords, showValue }: RatingDemoProps) {
  const [rating, setRating] = useSyncedState(value)
  const labels = withWords && max === 5 ? words : undefined
  return (
    <div className="flex flex-col items-start gap-2">
      <Rating
        label={readOnly ? 'Nota média da loja' : 'Como foi a sua entrega?'}
        showLabel
        value={rating}
        onValueChange={setRating}
        max={max}
        allowHalf={allowHalf}
        clearable={clearable}
        readOnly={readOnly}
        disabled={disabled}
        size={size}
        labels={labels}
        showValue={showValue}
      />
      <p className="text-xs text-fg-subtle">
        {readOnly ? 'Média de 128 avaliações' : rating > 0 ? `Nota escolhida: ${number.format(rating)} de ${max}` : 'Nenhuma nota ainda'}
      </p>
    </div>
  )
}

export const ratingDefinition = defineComponent<RatingDemoProps>({
  id: 'rating',
  name: 'Avaliação',
  term: 'Rating',
  description:
    'Estrelas para dar uma nota, com meias estrelas, prévia ao passar o mouse e um texto para cada nota. Também mostra médias no modo somente leitura e pode apagar a nota ao clicar de novo nela.',
  category: 'date-pickers',
  tags: ['estrelas', 'nota', 'avaliação', 'opinião', 'meia estrela', 'rating', 'stars'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'Rating.tsx', path: 'components/rating/Rating.tsx' }],
  reference: { label: 'WAI-ARIA APG: avaliação com botões de opção', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/examples/radio-rating/' },
  defaultProps: { value: 4, max: 5, allowHalf: false, clearable: true, readOnly: false, disabled: false, size: 'md', words: true, showValue: false },
  controls: {
    value: { type: 'number', label: 'Nota inicial', min: 0, max: 10, step: 0.5 },
    max: { type: 'number', label: 'Quantidade de estrelas', min: 3, max: 10 },
    allowHalf: { type: 'boolean', label: 'Meias estrelas' },
    clearable: { type: 'boolean', label: 'Clicar na mesma nota apaga' },
    words: { type: 'boolean', label: 'Texto para cada nota', description: 'Vale com 5 estrelas' },
    showValue: { type: 'boolean', label: 'Mostrar o número' },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    readOnly: { type: 'boolean', label: 'Somente leitura' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Nota com texto', props: {} },
    { name: 'Meias estrelas', props: { value: 3.5, allowHalf: true, words: false, showValue: true } },
    { name: 'Média da loja', props: { value: 4.3, readOnly: true, words: false, showValue: true, size: 'sm' } },
    { name: 'Nota de 1 a 10', props: { value: 7, max: 10, words: false, showValue: true, size: 'sm' } },
    { name: 'Grande', props: { size: 'lg', value: 0 } },
  ],
  states: [
    { name: 'Sem nota', props: { value: 0 } },
    { name: 'Com nota', props: {} },
    { name: 'Somente leitura', props: { readOnly: true } },
    { name: 'Desativado', props: { disabled: true } },
  ],
  Preview: (props) => <RatingDemo {...props} />,
  usage: (p) =>
    (p.readOnly
      ? `import { Rating } from './Rating'\n\n`
      : `import { useState } from 'react'\nimport { Rating } from './Rating'\n\nconst [nota, setNota] = useState(${p.value})\n\n`) +
    jsx(
      'Rating',
      {
        label: p.readOnly ? 'Nota média da loja' : 'Como foi a sua entrega?',
        showLabel: true,
        value: p.readOnly ? p.value : raw('nota'),
        onValueChange: p.readOnly ? undefined : raw('setNota'),
        max: p.max,
        allowHalf: p.allowHalf,
        clearable: p.clearable && !p.readOnly,
        labels: p.words && p.max === 5 ? raw("['Péssima', 'Ruim', 'Regular', 'Boa', 'Ótima']") : undefined,
        showValue: p.showValue,
        size: p.size,
        readOnly: p.readOnly,
        disabled: p.disabled,
      },
      { defaults: { max: 5, size: 'md' }, multiline: true },
    ),
  a11y: [
    'Usa role="radiogroup" com um botão de opção por nota (com meias estrelas, um por metade). O grupo inteiro é uma só parada do Tab.',
    '→ e ↑ aumentam a nota, ← e ↓ diminuem, Home e End vão à menor e à maior. Quando apagar é permitido, Delete ou Backspace tiram a nota.',
    'Cada opção é lida por extenso e com o texto da nota, quando houver: “4 estrelas, Boa”.',
    'No modo somente leitura, vira uma imagem com nome (“Nota média da loja: 4,3 de 5”) e sai da ordem do Tab.',
    'Cada estrela tem área de toque de pelo menos 24 px, e o foco desenha um contorno na estrela da nota atual.',
  ],
})
