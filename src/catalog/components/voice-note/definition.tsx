import { useEffect, useMemo, useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { VoiceNote } from './VoiceNote'

/** Deterministic bars (no Math.random, so the server and the browser draw the same). */
const makeWave = (n: number) => Array.from({ length: n }, (_, i) => 0.25 + 0.75 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37)))

interface VoiceNoteDemoProps {
  label: string
  duration: number
  bars: number
  autoplay: boolean
}

function VoiceNoteDemo({ label, duration, bars, autoplay }: VoiceNoteDemoProps) {
  const [position, setPosition] = useState(0)
  const [playing, setPlaying] = useState(autoplay)
  const wave = useMemo(() => makeWave(bars), [bars])
  useEffect(() => {
    if (!playing) return
    const t = window.setInterval(() => {
      setPosition((p) => {
        if (p + 1 >= duration) {
          setPlaying(false)
          return 0
        }
        return p + 1
      })
    }, 1000)
    return () => window.clearInterval(t)
  }, [playing, duration])
  return (
    <div className="w-full max-w-sm">
      <VoiceNote label={label} waveform={wave} duration={duration} position={position} playing={playing} onPlayingChange={setPlaying} onSeek={setPosition} />
    </div>
  )
}

export const voiceNoteDefinition = defineComponent<VoiceNoteDemoProps>({
  id: 'voice-note',
  name: 'Mensagem de voz',
  term: 'Voice note',
  description: 'Player de mensagem de voz com botão de tocar, onda sonora que se preenche e tempo restante. Clicar ou usar as setas na onda muda o ponto da reprodução.',
  category: 'messaging',
  tags: ['voz', 'áudio', 'mensagem', 'onda sonora', 'player', 'voice', 'waveform'],
  addedAt: '2026-11-26T13:30:00Z',
  files: [{ name: 'VoiceNote.tsx', path: 'components/voice-note/VoiceNote.tsx' }],
  reference: { label: 'MDN: elemento audio', url: 'https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/audio' },
  defaultProps: { label: 'mensagem de voz de Ana', duration: 24, bars: 40, autoplay: false },
  controls: {
    label: { type: 'text', label: 'Nome da mensagem' },
    duration: { type: 'number', label: 'Duração', min: 5, max: 120, step: 1, unit: 's' },
    bars: { type: 'number', label: 'Barras da onda', min: 16, max: 64 },
    autoplay: { type: 'boolean', label: 'Começa tocando' },
  },
  variants: [
    { name: 'Curta', props: {} },
    { name: 'Longa', description: 'Dois minutos, com mais barras', props: { duration: 120, bars: 56, label: 'mensagem de voz de Bruno' } },
  ],
  states: [{ name: 'Tocando', props: { autoplay: true } }],
  layout: 'center',
  Preview: (props) => <VoiceNoteDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { VoiceNote } from './VoiceNote'\n\nconst onda = Array.from({ length: ${p.bars} }, (_, i) => 0.25 + 0.75 * Math.abs(Math.sin(i * 0.9)))\nconst [posicao, setPosicao] = useState(0)\nconst [tocando, setTocando] = useState(false)\n\n` +
    jsx('VoiceNote', { label: p.label, waveform: raw('onda'), duration: p.duration, position: raw('posicao'), playing: raw('tocando'), onPlayingChange: raw('setTocando'), onSeek: raw('setPosicao') }),
  a11y: [
    'O botão de tocar diz o nome da mensagem e se está tocando ("Pausar: mensagem de voz de Ana"); a onda é decorativa para o leitor de tela.',
    'Por cima da onda há um controle de posição nativo: o Tab chega nele, as setas mudam o ponto e o leitor anuncia o tempo ("0:12 de 0:24").',
    'A onda só se preenche conforme a reprodução avança, sem animação própria, então nada muda com movimento reduzido.',
  ],
})
