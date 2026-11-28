import { useEffect, useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { ActionNode, type NodeStatus } from './ActionNode'

const steps = [
  { id: 'a', title: 'Novo pedido pago', description: 'Quando o pagamento for aprovado' },
  { id: 'b', title: 'Enviar recibo', description: 'E-mail ao cliente' },
  { id: 'c', title: 'Avisar o estoque', description: 'Mensagem no canal de logística' },
]

interface ActionNodeDemoProps {
  firstStatus: NodeStatus
  withSwitch: boolean
  autoRun: boolean
}

function ActionNodeDemo({ firstStatus, withSwitch, autoRun }: ActionNodeDemoProps) {
  return <Keyed key={`${firstStatus}-${autoRun}`} firstStatus={firstStatus} withSwitch={withSwitch} autoRun={autoRun} />
}

function Keyed({ firstStatus, withSwitch, autoRun }: ActionNodeDemoProps) {
  const [statuses, setStatuses] = useState<NodeStatus[]>([firstStatus, 'idle', 'idle'])
  const [selected, setSelected] = useState('a')
  const [enabled, setEnabled] = useState([true, true, true])
  const [running, setRunning] = useState(autoRun)

  useEffect(() => {
    if (!running) return
    const t = window.setTimeout(() => {
      setStatuses((s) => {
        const at = s.findIndex((x) => x !== 'done')
        if (at < 0) {
          setRunning(false)
          return s
        }
        const next = [...s]
        if (next[at] === 'running') {
          next[at] = 'done'
        } else if (!enabled[at]) {
          next[at] = 'done'
        } else {
          next[at] = 'running'
        }
        return next
      })
    }, 900)
    return () => window.clearTimeout(t)
  }, [running, statuses, enabled])

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      {steps.map((st, i) => (
        <ActionNode
          key={st.id}
          title={st.title}
          description={st.description}
          status={statuses[i]!}
          selected={selected === st.id}
          onSelect={() => setSelected(st.id)}
          enabled={withSwitch ? enabled[i] : undefined}
          onEnabledChange={withSwitch ? (v) => setEnabled((e) => e.map((x, n) => (n === i ? v : x))) : undefined}
          connectors={{ top: i > 0, bottom: i < steps.length - 1 }}
        />
      ))}
      <button
        type="button"
        onClick={() => {
          setStatuses([firstStatus === 'error' ? 'error' : 'idle', 'idle', 'idle'])
          setRunning(true)
        }}
        className="self-start rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-medium text-fg-muted hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
      >
        Executar o fluxo
      </button>
    </div>
  )
}

export const actionNodeDefinition = defineComponent<ActionNodeDemoProps>({
  id: 'action-node',
  name: 'Nó de ação',
  term: 'Action node',
  description: 'Cartão de uma etapa de automação, com ícone, título, estado escrito (aguardando, em andamento, concluído, falhou), interruptor opcional e conectores para encadear etapas.',
  category: 'data-display',
  tags: ['nó', 'automação', 'fluxo', 'etapa', 'workflow', 'passo', 'node', 'status'],
  addedAt: '2026-11-26T18:00:00Z',
  files: [{ name: 'ActionNode.tsx', path: 'components/action-node/ActionNode.tsx' }],
  reference: { label: 'WAI-ARIA APG: botão de alternância', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/' },
  defaultProps: { firstStatus: 'done', withSwitch: true, autoRun: false },
  controls: {
    firstStatus: {
      type: 'segmented',
      label: 'Estado da primeira etapa',
      options: [
        { value: 'idle', label: 'Aguardando' },
        { value: 'running', label: 'Andamento' },
        { value: 'done', label: 'Concluído' },
        { value: 'error', label: 'Falhou' },
      ],
    },
    withSwitch: { type: 'boolean', label: 'Interruptor em cada etapa' },
    autoRun: { type: 'boolean', label: 'Executa ao abrir', description: 'Percorre as etapas uma a uma' },
  },
  variants: [
    { name: 'Fluxo parado', props: {} },
    { name: 'Executando', description: 'As etapas avançam sozinhas', props: { firstStatus: 'idle', autoRun: true } },
  ],
  states: [
    { name: 'Com falha', props: { firstStatus: 'error' } },
    { name: 'Sem interruptor', props: { withSwitch: false } },
  ],
  layout: 'center',
  Preview: (props) => <ActionNodeDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { ActionNode } from './ActionNode'\n\nconst [selecionado, setSelecionado] = useState(false)\nconst [ligado, setLigado] = useState(true)\n\n` +
    jsx('ActionNode', { title: 'Enviar recibo', description: 'E-mail ao cliente', status: p.firstStatus, selected: raw('selecionado'), onSelect: raw('() => setSelecionado(true)'), enabled: p.withSwitch ? raw('ligado') : undefined, onEnabledChange: p.withSwitch ? raw('setLigado') : undefined, connectors: raw('{ top: true, bottom: true }') }),
  a11y: [
    'O cartão é um botão de seleção (aria-pressed) e o interruptor é um botão separado (role switch) com nome que diz o que liga ou desliga. O estado é lido junto com o botão do cartão.',
    'O estado vem escrito ("Em andamento", "Falhou"), nunca só pela cor do ponto.',
    'O ponto de andamento pulsa, e fica parado com movimento reduzido. Os conectores são decorativos.',
  ],
})
