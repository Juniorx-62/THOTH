import { useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { StepPlayer, type PlayerStep } from './StepPlayer'

const steps: PlayerStep[] = [
  { title: 'Conta', description: 'Crie o acesso com e-mail e senha.' },
  { title: 'Equipe', description: 'Convide quem vai trabalhar com você.' },
  { title: 'Projeto', description: 'Importe os arquivos e escolha o tema.' },
  { title: 'Publicar', description: 'Revise e coloque no ar.' },
]

interface StepPlayerDemoProps {
  start: number
  autoplay: boolean
  interval: number
  showPlay: boolean
}

function StepPlayerDemo({ start, autoplay, interval, showPlay }: StepPlayerDemoProps) {
  return <StepPlayerKeyed key={`${start}-${autoplay}`} start={start} autoplay={autoplay} interval={interval} showPlay={showPlay} />
}

function StepPlayerKeyed({ start, autoplay, interval, showPlay }: StepPlayerDemoProps) {
  const [index, setIndex] = useState(Math.min(start, steps.length - 1))
  const [playing, setPlaying] = useState(autoplay)
  return (
    <div className="w-full max-w-md">
      <StepPlayer steps={steps} index={index} onIndexChange={setIndex} playing={playing} onPlayingChange={showPlay ? setPlaying : undefined} interval={interval} />
    </div>
  )
}

export const stepPlayerDefinition = defineComponent<StepPlayerDemoProps>({
  id: 'step-player',
  name: 'Reprodutor de etapas',
  term: 'Step player',
  description: 'Sequência guiada que a pessoa percorre passo a passo ou deixa tocar sozinha, com barras de progresso clicáveis, botões de anterior e próximo e um resumo do passo atual.',
  category: 'navigation',
  tags: ['passos', 'tutorial', 'onboarding', 'reproduzir', 'stepper', 'player', 'guia'],
  addedAt: '2026-11-26T12:30:00Z',
  files: [{ name: 'StepPlayer.tsx', path: 'components/step-player/StepPlayer.tsx' }],
  reference: { label: 'WCAG 2.2: pausar, parar, esconder (2.2.2)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html' },
  defaultProps: { start: 0, autoplay: false, interval: 2500, showPlay: true },
  controls: {
    start: { type: 'number', label: 'Passo inicial', min: 0, max: 3 },
    autoplay: { type: 'boolean', label: 'Começa tocando', description: 'Avança sozinho e para no último passo' },
    interval: { type: 'number', label: 'Tempo por passo', min: 800, max: 6000, step: 100, unit: 'ms' },
    showPlay: { type: 'boolean', label: 'Botão de reproduzir' },
  },
  variants: [
    { name: 'Manual', props: {} },
    { name: 'Automático', description: 'Passa sozinho a cada 2,5 segundos', props: { autoplay: true } },
  ],
  states: [
    { name: 'No meio do caminho', props: { start: 2 } },
    { name: 'Sem reprodução', props: { showPlay: false } },
  ],
  layout: 'center',
  Preview: (props) => <StepPlayerDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { StepPlayer } from './StepPlayer'\n\nconst passos = [{ title: 'Conta' }, { title: 'Equipe' }, { title: 'Publicar' }]\nconst [passo, setPasso] = useState(${p.start})\nconst [tocando, setTocando] = useState(${p.autoplay})\n\n` +
    jsx('StepPlayer', { steps: raw('passos'), index: raw('passo'), onIndexChange: raw('setPasso'), playing: raw('tocando'), onPlayingChange: p.showPlay ? raw('setTocando') : undefined, interval: p.interval }, { defaults: { interval: 2500 } }),
  a11y: [
    'Cada barra é um botão com nome completo ("Passo 2 de 4: Equipe"); o passo atual vem marcado como atual. Anterior, Próximo e Reproduzir são botões comuns do Tab.',
    'O resumo do passo é uma região que o leitor de tela anuncia com educação quando muda, inclusive durante a reprodução, sem tirar o foco de onde a pessoa está.',
    'Clicar em qualquer controle durante a reprodução pausa. Com movimento reduzido, as barras mudam sem animar.',
  ],
})
