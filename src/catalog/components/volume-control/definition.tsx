import { useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { VolumeControl } from './VolumeControl'

interface VolumeControlDemoProps {
  label: string
  start: number
  startMuted: boolean
  step: number
  disabled: boolean
}

function VolumeControlDemo({ label, start, startMuted, step, disabled }: VolumeControlDemoProps) {
  return <Keyed key={`${start}-${startMuted}`} label={label} start={start} startMuted={startMuted} step={step} disabled={disabled} />
}

function Keyed({ label, start, startMuted, step, disabled }: VolumeControlDemoProps) {
  const [value, setValue] = useState(start)
  const [muted, setMuted] = useState(startMuted)
  return (
    // In a small player, so the control is seen where it lives in a real screen.
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-border bg-surface p-5">
      <div className="flex items-center gap-3">
        <img src="/fotos/lugares/recife-mar.webp" alt="" className="size-12 rounded-lg object-cover" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold text-fg">Maré baixa</span>
          <span className="truncate text-xs text-fg-subtle">Podcast Café com Código · episódio 42</span>
        </div>
      </div>
      <VolumeControl label={label} value={value} onValueChange={setValue} muted={muted} onMutedChange={setMuted} step={step} disabled={disabled} />
    </div>
  )
}

export const volumeControlDefinition = defineComponent<VolumeControlDemoProps>({
  id: 'volume-control',
  name: 'Controle de volume',
  term: 'Volume control',
  description: 'Botão de silenciar com barra de volume: o ícone mostra mudo, baixo ou alto, o silêncio guarda o nível anterior e a porcentagem aparece escrita.',
  category: 'media',
  tags: ['volume', 'som', 'mudo', 'áudio', 'player', 'controle deslizante', 'sound'],
  addedAt: '2026-11-26T17:00:00Z',
  files: [{ name: 'VolumeControl.tsx', path: 'components/volume-control/VolumeControl.tsx' }],
  reference: { label: 'MDN: input de intervalo', url: 'https://developer.mozilla.org/pt-BR/docs/Web/HTML/Element/input/range' },
  defaultProps: { label: 'Volume do player', start: 60, startMuted: false, step: 5, disabled: false },
  controls: {
    label: { type: 'text', label: 'Nome para leitores de tela' },
    start: { type: 'number', label: 'Volume inicial', min: 0, max: 100, step: 5, unit: '%' },
    startMuted: { type: 'boolean', label: 'Começa mudo' },
    step: { type: 'number', label: 'Passo do teclado', min: 1, max: 20, unit: '%' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Volume médio', props: {} },
    { name: 'Baixo', props: { start: 20, label: 'Volume da chamada' } },
  ],
  states: [
    { name: 'Mudo', props: { startMuted: true } },
    { name: 'Desativado', props: { disabled: true } },
  ],
  layout: 'center',
  Preview: (props) => <VolumeControlDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { VolumeControl } from './VolumeControl'\n\nconst [volume, setVolume] = useState(${p.start})\nconst [mudo, setMudo] = useState(${p.startMuted})\n\n` +
    jsx('VolumeControl', { label: p.label, value: raw('volume'), onValueChange: raw('setVolume'), muted: raw('mudo'), onMutedChange: raw('setMudo'), step: p.step, disabled: p.disabled }, { defaults: { step: 5, disabled: false } }),
  a11y: [
    'O botão de silenciar é um botão de alternância ("pressionado" quando está mudo) com nome que muda: "Silenciar" ou "Ativar o som". A barra é um controle de intervalo nativo: setas, Home, End e PageUp/PageDown.',
    'O leitor de tela anuncia "Mudo" ou a porcentagem. Mexer na barra com o som desligado liga o som de novo.',
    'Não há animação própria, então nada muda com movimento reduzido.',
  ],
})
