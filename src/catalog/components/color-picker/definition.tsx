import { defineComponent, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { ColorPicker } from './ColorPicker'

interface ColorDemoProps {
  value: string
  alpha: boolean
  presets: boolean
  copyable: boolean
  disabled: boolean
}

/** Cores prontas: as duas da marca THOTH, tons dessaturados e terrosos e dois neutros. */
const palette = [
  { value: '#FFF21A', label: 'Limão' },
  { value: '#A668FF', label: 'Lavanda' },
  { value: '#4F55C4', label: 'Índigo' },
  { value: '#5B7FA6', label: 'Ardósia' },
  { value: '#7E9C76', label: 'Sálvia' },
  { value: '#C99A3E', label: 'Ocre' },
  { value: '#C2643F', label: 'Terracota' },
  { value: '#F6F6F0', label: 'Osso' },
  { value: '#1D1D1B', label: 'Grafite' },
]

function ColorDemo({ value, alpha, presets, copyable, disabled }: ColorDemoProps) {
  const [color, setColor] = useSyncedState(value)
  return (
    <ColorPicker
      label="Cor da marca"
      value={color}
      onValueChange={setColor}
      alpha={alpha}
      presets={presets ? palette : undefined}
      copyable={copyable}
      disabled={disabled}
    />
  )
}

export const colorPickerDefinition = defineComponent<ColorDemoProps>({
  id: 'color-picker',
  name: 'Seletor de cor',
  term: 'Color picker',
  description:
    'Escolha uma cor numa área de saturação e brilho, numa faixa de matiz e, se quiser, numa faixa de transparência. Também aceita o código hex, tem cores prontas e um botão para copiar o valor.',
  category: 'date-pickers',
  tags: ['cor', 'paleta', 'hex', 'transparência', 'matiz', 'marca', 'color picker', 'hsv'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'ColorPicker.tsx', path: 'components/color-picker/ColorPicker.tsx' }],
  reference: { label: 'WAI-ARIA APG: controles deslizantes de cor', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/slider/examples/slider-color-viewer/' },
  defaultProps: { value: '#FFF21A', alpha: false, presets: true, copyable: true, disabled: false },
  controls: {
    value: { type: 'text', label: 'Cor inicial', placeholder: '#FFF21A' },
    alpha: { type: 'boolean', label: 'Transparência', description: 'O código ganha mais dois dígitos (#RRGGBBAA)' },
    presets: { type: 'boolean', label: 'Cores prontas' },
    copyable: { type: 'boolean', label: 'Botão de copiar' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Cor da marca', props: {} },
    { name: 'Com transparência', props: { alpha: true, value: '#FFF21AB3' } },
    { name: 'Só o seletor', props: { presets: false, copyable: false, value: '#7E9C76' } },
  ],
  states: [
    { name: 'Padrão', props: {} },
    { name: 'Desativado', props: { disabled: true } },
  ],
  Preview: (props) => <ColorDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { ColorPicker } from './ColorPicker'\n\n` +
    `const [cor, setCor] = useState('${p.value}')\n\n` +
    jsx(
      'ColorPicker',
      {
        label: 'Cor da marca',
        value: raw('cor'),
        onValueChange: raw('setCor'),
        alpha: p.alpha,
        presets: p.presets ? raw("['#FFF21A', '#7E9C76', '#A668FF', '#C2643F', { value: '#1D1D1B', label: 'Grafite' }]") : undefined,
        copyable: p.copyable,
        disabled: p.disabled,
      },
      { defaults: { copyable: true }, multiline: true },
    ),
  a11y: [
    'A área de saturação e brilho e as faixas de matiz e opacidade são controles deslizantes (role="slider"): cada um é uma parada do Tab e funciona com mouse, toque e teclado.',
    'Na área, ← → mudam a saturação e ↑ ↓ o brilho. Nas faixas, as setas ajustam de 1 em 1, Shift+seta ou PageUp/PageDown de 10 em 10, e Home/End vão às pontas.',
    'Cada controle anuncia o valor por extenso: “Saturação 72%, brilho 90%”, “226 graus, azul”, “70% de opacidade”.',
    'O campo Hex aceita colar o código com ou sem #. As cores prontas são botões com nome e código, e a cor atual tem um ✓ e é lida como “cor atual”.',
    'Copiar confirma com ícone e com um aviso falado; se o navegador bloquear, a mensagem explica como copiar à mão.',
  ],
})
