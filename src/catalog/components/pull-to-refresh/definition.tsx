import { useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { PullToRefresh } from './PullToRefresh'

const all = ['Entrega 4821 saiu para a rota', 'Pagamento de #3310 confirmado', 'Estoque de “Camiseta básica” abaixo de 10', 'Nova avaliação de 5 estrelas', 'Reembolso de #3277 concluído', 'Cliente respondeu ao chamado', 'Relatório semanal pronto', 'Cupom VERÃO usado 12 vezes']

interface PullToRefreshDemoProps {
  threshold: number
  height: number
  delay: number
  showButton: boolean
}

function PullToRefreshDemo({ threshold, height, delay, showButton }: PullToRefreshDemoProps) {
  const [round, setRound] = useState(0)
  const items = [...all.slice(round % all.length), ...all.slice(0, round % all.length)]
  return (
    <div className="w-full max-w-sm">
      <PullToRefresh threshold={threshold} height={height} showButton={showButton} onRefresh={() => new Promise<void>((done) => window.setTimeout(() => { setRound((r) => r + 1); done() }, delay))}>
        <ul>
          {items.map((t, i) => (
            <li key={t} className="border-b border-border px-4 py-3 text-sm text-fg last:border-b-0">
              {t}
              {i === 0 && round > 0 && <span className="ml-2 rounded-full bg-primary/12 px-1.5 py-0.5 text-xs text-primary-emphasis">novo</span>}
            </li>
          ))}
        </ul>
      </PullToRefresh>
    </div>
  )
}

export const pullToRefreshDefinition = defineComponent<PullToRefreshDemoProps>({
  id: 'pull-to-refresh',
  name: 'Puxar para atualizar',
  term: 'Pull to refresh',
  description: 'Área com rolagem que atualiza o conteúdo quando a pessoa puxa para baixo e solta, com um botão Atualizar que faz o mesmo para quem não usa gestos.',
  category: 'data-display',
  tags: ['puxar', 'atualizar', 'recarregar', 'gesto', 'pull to refresh', 'refresh', 'lista'],
  addedAt: '2026-11-26T14:00:00Z',
  files: [{ name: 'PullToRefresh.tsx', path: 'components/pull-to-refresh/PullToRefresh.tsx' }],
  reference: { label: 'WCAG 2.2: alternativa a arrastar (2.5.7)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html' },
  defaultProps: { threshold: 64, height: 280, delay: 1200, showButton: true },
  controls: {
    threshold: { type: 'number', label: 'Distância para atualizar', min: 40, max: 120, step: 4, unit: 'px' },
    height: { type: 'number', label: 'Altura da área', min: 180, max: 400, step: 10, unit: 'px' },
    delay: { type: 'number', label: 'Tempo da atualização', min: 200, max: 4000, step: 100, unit: 'ms' },
    showButton: { type: 'boolean', label: 'Botão Atualizar', description: 'Alternativa visível ao gesto' },
  },
  variants: [
    { name: 'Padrão', props: {} },
    { name: 'Lenta', description: 'Mostra o estado de carregamento por mais tempo', props: { delay: 3000 } },
  ],
  states: [{ name: 'Só gesto', props: { showButton: false } }],
  layout: 'center',
  Preview: (props) => <PullToRefreshDemo {...props} />,
  usage: (p) =>
    `import { PullToRefresh } from './PullToRefresh'\n\n` +
    jsx('PullToRefresh', { threshold: p.threshold, height: p.height, showButton: p.showButton, onRefresh: raw('async () => { await recarregar() }') }, { defaults: { threshold: 64, height: 280, showButton: true }, children: '<Lista />' }),
  a11y: [
    'O gesto de puxar é só um atalho: o botão Atualizar faz o mesmo com Tab e Enter, e a área rolável também recebe foco para rolar com as setas.',
    'O andamento ("Atualizando…", "Atualizado.") é anunciado pelo leitor de tela numa região de aviso, sem tirar o foco.',
    'Com movimento reduzido, o ícone não gira e o conteúdo desce sem rodar.',
  ],
})
