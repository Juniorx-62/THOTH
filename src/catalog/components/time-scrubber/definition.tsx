import { useEffect, useState } from 'react'
import { defineComponent, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { TimeScrubber } from './TimeScrubber'

interface TimeScrubberDemoProps {
  label: string
  start: number
  duration: number
  step: number
  showRemaining: boolean
  disabled: boolean
}

function TimeScrubberDemo({ label, start, duration, step, showRemaining, disabled }: TimeScrubberDemoProps) {
  const [pos, setPos] = useSyncedState(start)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return
    const t = window.setInterval(() => setPos((p: number) => (p + 1 >= duration ? (setPlaying(false), duration) : p + 1)), 1000)
    return () => window.clearInterval(t)
  }, [playing, duration, setPos])
  return (
    <div className="flex w-full max-w-sm items-center gap-3">
      <button
        type="button"
        onClick={() => setPlaying((v) => !v)}
        disabled={disabled}
        aria-label={playing ? 'Pausar' : 'Reproduzir'}
        className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
          {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l11-6.5z" />}
        </svg>
      </button>
      <TimeScrubber label={label} value={pos} duration={duration} step={step} showRemaining={showRemaining} disabled={disabled} onValueChange={setPos} />
    </div>
  )
}

export const timeScrubberDefinition = defineComponent<TimeScrubberDemoProps>({
  id: 'time-scrubber',
  name: 'Barra de tempo',
  term: 'Time scrubber',
  description: 'Controle de posição para áudio, vídeo ou qualquer coisa que tenha duração: arrastar ou usar o teclado muda o ponto, com o tempo atual e o total ao lado.',
  category: 'media',
  tags: ['tempo', 'posição', 'áudio', 'vídeo', 'player', 'scrubber', 'seek', 'progresso'],
  addedAt: '2026-11-26T12:10:00Z',
  files: [{ name: 'TimeScrubber.tsx', path: 'components/time-scrubber/TimeScrubber.tsx' }],
  reference: { label: 'MDN: input de intervalo', url: 'https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/input/range' },
  defaultProps: { label: 'Posição do áudio', start: 75, duration: 214, step: 5, showRemaining: false, disabled: false },
  controls: {
    label: { type: 'text', label: 'Nome para leitores de tela' },
    start: { type: 'number', label: 'Posição inicial', min: 0, max: 3600, step: 5, unit: 's' },
    duration: { type: 'number', label: 'Duração', min: 30, max: 7200, step: 10, unit: 's' },
    step: { type: 'number', label: 'Passo do teclado', min: 1, max: 30, unit: 's' },
    showRemaining: { type: 'boolean', label: 'Mostrar o que falta' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Música', props: {} },
    { name: 'Episódio longo', description: 'Passa de uma hora', props: { label: 'Posição do episódio', start: 1800, duration: 3725, step: 15, showRemaining: true } },
  ],
  states: [{ name: 'Desativado', props: { disabled: true } }],
  layout: 'center',
  Preview: (props) => <TimeScrubberDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { TimeScrubber } from './TimeScrubber'\n\nconst [posicao, setPosicao] = useState(${p.start})\n\n` +
    jsx('TimeScrubber', { label: p.label, value: raw('posicao'), duration: p.duration, step: p.step, showRemaining: p.showRemaining, disabled: p.disabled, onValueChange: raw('setPosicao') }, { defaults: { step: 5, showRemaining: false, disabled: false } }),
  a11y: [
    'É um controle de intervalo nativo: o Tab chega nele, as setas movem pelo passo escolhido, Home e End vão ao começo e ao fim, e PageUp e PageDown dão saltos maiores.',
    'O leitor de tela anuncia o tempo falado ("1 minuto e 15 segundos de 3 minutos e 34 segundos"), não um número solto.',
    'Não anima por conta própria: a barra só acompanha a posição, então não há movimento a reduzir.',
  ],
})
