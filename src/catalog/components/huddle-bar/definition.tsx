import { useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { HuddleBar, type HuddleParticipant } from './HuddleBar'

const people = ['Ana Souza', 'Bruno Lima', 'Carla Dias', 'Diego Alves', 'Elisa Pinto', 'Fábio Reis', 'Gabi Nunes']

interface HuddleBarDemoProps {
  title: string
  count: number
  speaking: number
  startMuted: boolean
}

function HuddleBarDemo({ title, count, speaking, startMuted }: HuddleBarDemoProps) {
  const [muted, setMuted] = useState(startMuted)
  const [left, setLeft] = useState(false)
  const list: HuddleParticipant[] = people.slice(0, count).map((name, i) => ({ id: String(i), name, speaking: i < speaking }))
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {left ? (
        <div className="flex items-center justify-between rounded-2xl border border-dashed border-border p-3 text-sm text-fg-muted">
          Você saiu da chamada.
          <button type="button" onClick={() => setLeft(false)} className="rounded-md px-2 py-1 text-xs font-medium text-primary-emphasis focus-visible:outline-2 focus-visible:outline-ring">
            Entrar de novo
          </button>
        </div>
      ) : (
        <HuddleBar title={title} participants={list} muted={muted} onMutedChange={setMuted} onLeave={() => setLeft(true)} />
      )}
    </div>
  )
}

export const huddleBarDefinition = defineComponent<HuddleBarDemoProps>({
  id: 'huddle-bar',
  name: 'Barra de chamada',
  term: 'Huddle bar',
  description: 'Barra compacta de uma chamada de voz: avatares sobrepostos com destaque para quem fala, botão de silenciar o microfone e botão de sair.',
  category: 'messaging',
  tags: ['chamada', 'voz', 'huddle', 'reunião', 'microfone', 'participantes', 'call'],
  addedAt: '2026-11-26T14:10:00Z',
  files: [{ name: 'HuddleBar.tsx', path: 'components/huddle-bar/HuddleBar.tsx' }],
  reference: { label: 'WAI-ARIA APG: botão de alternância', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/' },
  defaultProps: { title: 'Revisão do lançamento', count: 3, speaking: 1, startMuted: false },
  controls: {
    title: { type: 'text', label: 'Nome da chamada' },
    count: { type: 'number', label: 'Participantes', min: 1, max: 7 },
    speaking: { type: 'number', label: 'Falando agora', min: 0, max: 3 },
    startMuted: { type: 'boolean', label: 'Microfone começa mudo' },
  },
  variants: [
    { name: 'Três pessoas', props: {} },
    { name: 'Equipe grande', description: 'Mostra o “+N” quando passa de 4', props: { count: 7, speaking: 2 } },
  ],
  states: [
    { name: 'Silêncio', props: { speaking: 0 } },
    { name: 'Mudo', props: { startMuted: true } },
  ],
  layout: 'center',
  Preview: (props) => <HuddleBarDemo key={String(props.startMuted)} {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { HuddleBar } from './HuddleBar'\n\nconst [mudo, setMudo] = useState(${p.startMuted})\nconst pessoas = [{ id: '1', name: 'Ana Souza', speaking: true }, { id: '2', name: 'Bruno Lima' }]\n\n` +
    jsx('HuddleBar', { title: p.title, participants: raw('pessoas'), muted: raw('mudo'), onMutedChange: raw('setMudo'), onLeave: raw("() => console.log('saiu')") }),
  a11y: [
    'Silenciar é um botão de alternância ("pressionado" quando está mudo) com nome que muda: "Silenciar o microfone" ou "Ativar o microfone". Sair da chamada é um botão separado.',
    'Quem está falando aparece num texto de aviso ("Ana Souza está falando"), além do anel no avatar, então o destaque nunca depende só da cor.',
    'Os avatares são decorativos para o leitor de tela; a lista de quem está na chamada é lida no texto. Não há animação.',
  ],
})
