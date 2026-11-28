import { useState } from 'react'
import { defineComponent } from '../../define'
import { NewsStack, type NewsItem } from './NewsStack'

const news: NewsItem[] = [
  { id: 'a', tag: 'Novo', title: 'Exportação em Vue e Svelte', text: 'Os ícones agora saem como componentes Vue 3 e Svelte 5.', href: '#' },
  { id: 'b', tag: 'Dica', title: 'Atalho para a busca', text: 'Aperte Ctrl K em qualquer página para procurar uma peça.', href: '#' },
  { id: 'c', tag: 'Novo', title: 'Fundos animados', text: 'Troque o fundo no mesmo palco e copie o código.', href: '#' },
  { id: 'd', tag: 'Aviso', title: 'Manutenção no domingo', text: 'O site pode ficar fora do ar por alguns minutos.' },
]

interface NewsDemoProps {
  peek: number
  count: number
}

function Demo({ peek, count }: NewsDemoProps) {
  const [version, setVersion] = useState(0)
  return (
    <div className="flex w-72 max-w-full flex-col gap-3">
      <NewsStack key={`${version}-${count}`} items={news.slice(0, count)} peek={peek} />
      <button type="button" onClick={() => setVersion((v) => v + 1)} className="self-start text-xs text-fg-subtle underline-offset-4 hover:text-fg hover:underline">
        Mostrar de novo
      </button>
    </div>
  )
}

export const newsStackDefinition = defineComponent<NewsDemoProps>({
  id: 'news-stack',
  name: 'Pilha de novidades',
  term: 'News stack',
  description:
    'Pequenas novidades empilhadas no canto de um menu lateral: a primeira aparece inteira e as próximas espiam por trás. Dispense arrastando para o lado, pelo botão ou com Delete; a próxima assume o lugar.',
  category: 'cards',
  tags: ['novidades', 'avisos', 'pilha', 'menu lateral', 'dispensar', 'deslizar', 'news', 'changelog'],
  addedAt: '2026-11-24T22:20:00Z',
  files: [{ name: 'NewsStack.tsx', path: 'components/news-stack/NewsStack.tsx' }],
  reference: { label: '21st.dev: Sidebar News (@dubinc)', url: 'https://21st.dev/@dubinc/components/sidebar-news' },
  defaultProps: { peek: 2, count: 4 },
  controls: {
    peek: { type: 'number', label: 'Cartões que espiam', min: 0, max: 3, step: 1 },
    count: { type: 'number', label: 'Quantidade de novidades', min: 1, max: 4, step: 1 },
  },
  variants: [
    { name: 'Padrão', props: {} },
    { name: 'Só a primeira', props: { peek: 0 } },
    { name: 'Uma novidade', props: { count: 1 } },
  ],
  layout: 'center',
  Preview: (p) => <Demo {...p} />,
  usage: (p) => `import { NewsStack } from './NewsStack'

<NewsStack
  items={novidades}${p.peek !== 2 ? `\n  peek={${p.peek}}` : ''}
  onDismiss={(item) => salvarComoLida(item.id)}
/>`,
  a11y: [
    'É uma região com nome; só o cartão da frente é lido e recebe o Tab, os de trás ficam inertes.',
    'Dispensar tem três caminhos: arrastar (mouse e toque), o botão “Dispensar” e a tecla Delete com o cartão focado.',
    'O contador de novidades é anunciado de forma educada quando muda.',
    'Com movimento reduzido, os cartões trocam de lugar sem animar.',
  ],
})
