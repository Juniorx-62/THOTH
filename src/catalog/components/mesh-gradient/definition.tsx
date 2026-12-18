import { defineComponent, options } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { MeshGradient } from './MeshGradient'

interface MeshGradientDemoProps {
  palette: 'brand' | 'warm' | 'cool'
  animated: boolean
  speed: number
  blur: number
  rounded: 'none' | 'lg' | 'xl' | '3xl'
  height: number
}

export const meshGradientDefinition = defineComponent<MeshGradientDemoProps>({
  id: 'mesh-gradient',
  name: 'Gradiente em malha',
  term: 'Mesh gradient',
  description: 'Fundo com manchas de cor macias que se misturam, feito só com CSS e as cores do tema. As manchas derivam devagar e param quando a pessoa pede menos movimento.',
  category: 'media',
  tags: ['gradiente', 'malha', 'mesh', 'fundo', 'aurora', 'degradê', 'background'],
  addedAt: '2026-11-26T15:00:00Z',
  files: [{ name: 'MeshGradient.tsx', path: 'components/mesh-gradient/MeshGradient.tsx' }],
  reference: { label: 'MDN: prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion' },
  defaultProps: { palette: 'brand', animated: true, speed: 18, blur: 60, rounded: 'xl', height: 240 },
  controls: {
    palette: {
      type: 'segmented',
      label: 'Cores',
      options: [
        { value: 'brand', label: 'Marca' },
        { value: 'warm', label: 'Quentes' },
        { value: 'cool', label: 'Frias' },
      ],
    },
    animated: { type: 'boolean', label: 'Movimento lento', description: 'Sempre desligado com movimento reduzido' },
    speed: { type: 'number', label: 'Duração do ciclo', min: 6, max: 40, step: 1, unit: 's' },
    blur: { type: 'number', label: 'Suavidade', min: 20, max: 120, step: 5, unit: 'px' },
    rounded: { type: 'segmented', label: 'Cantos', options: options('none', 'lg', 'xl', '3xl') },
    height: { type: 'number', label: 'Altura', min: 120, max: 400, step: 10, unit: 'px' },
  },
  variants: [
    { name: 'Marca', props: {} },
    { name: 'Quentes', props: { palette: 'warm' } },
    { name: 'Frias', props: { palette: 'cool', blur: 80 } },
  ],
  states: [{ name: 'Parado', props: { animated: false } }],
  layout: 'center',
  Preview: (props) => (
    <div className="w-full max-w-md">
      <MeshGradient {...props}>
        <p className="rounded-xl bg-surface/80 px-4 py-2 text-sm font-medium text-fg backdrop-blur">Seu produto, em foco</p>
      </MeshGradient>
    </div>
  ),
  usage: (p) =>
    `import { MeshGradient } from './MeshGradient'\n\n` +
    jsx('MeshGradient', { palette: p.palette, animated: p.animated, speed: p.speed, blur: p.blur, rounded: p.rounded, height: p.height }, { defaults: { palette: 'brand', animated: true, speed: 18, blur: 60, rounded: 'xl', height: 240 }, children: '<h2>Seu produto, em foco</h2>' }),
  a11y: [
    'O fundo é decorativo e escondido do leitor de tela; quem lê é o conteúdo por cima, que precisa ter contraste próprio (use um painel semitransparente atrás do texto, como no exemplo).',
    'As manchas derivam devagar; com “reduzir movimento” ligado no sistema, elas ficam paradas.',
    'Não recebe foco e não tem interação.',
  ],
})
