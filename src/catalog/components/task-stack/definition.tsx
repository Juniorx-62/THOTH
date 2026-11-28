import { useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { TaskStack, type StackTask } from './TaskStack'

const all: StackTask[] = [
  { id: 'a', label: 'Responder o orçamento da Padaria Aurora', done: false },
  { id: 'b', label: 'Revisar o contrato de agosto', done: false },
  { id: 'c', label: 'Atualizar a tabela de preços', done: false },
  { id: 'd', label: 'Enviar as notas fiscais do mês', done: false },
]

interface TaskStackDemoProps {
  title: string
  doneCount: number
  startExpanded: boolean
}

function TaskStackDemo({ title, doneCount, startExpanded }: TaskStackDemoProps) {
  return <Keyed key={`${doneCount}-${startExpanded}`} title={title} doneCount={doneCount} startExpanded={startExpanded} />
}

function Keyed({ title, doneCount, startExpanded }: TaskStackDemoProps) {
  const [tasks, setTasks] = useState(() => all.map((t, i) => ({ ...t, done: i < doneCount })))
  const [expanded, setExpanded] = useState(startExpanded)
  return (
    <div className="w-full max-w-sm">
      <TaskStack title={title} tasks={tasks} onToggle={(id) => setTasks((l) => l.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))} expanded={expanded} onExpandedChange={setExpanded} />
    </div>
  )
}

export const taskStackDefinition = defineComponent<TaskStackDemoProps>({
  id: 'task-stack',
  name: 'Pilha de tarefas',
  term: 'Task stack',
  description: 'Tarefas em pilha de cartões: fechada, mostra a próxima com as outras aparecendo atrás; aberta, vira uma lista marcável. Sempre diz quantas faltam.',
  category: 'cards',
  tags: ['tarefas', 'pilha', 'cartões', 'lista', 'to-do', 'stack', 'pendências'],
  addedAt: '2026-11-26T18:10:00Z',
  files: [{ name: 'TaskStack.tsx', path: 'components/task-stack/TaskStack.tsx' }],
  reference: { label: 'WAI-ARIA APG: padrão de divulgação', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/' },
  defaultProps: { title: 'Para hoje', doneCount: 0, startExpanded: false },
  controls: {
    title: { type: 'text', label: 'Título' },
    doneCount: { type: 'number', label: 'Tarefas já feitas', min: 0, max: 4 },
    startExpanded: { type: 'boolean', label: 'Começa aberta' },
  },
  variants: [
    { name: 'Fechada', props: {} },
    { name: 'Aberta', props: { startExpanded: true } },
  ],
  states: [
    { name: 'Uma restante', props: { doneCount: 3 } },
    { name: 'Tudo feito', props: { doneCount: 4 } },
  ],
  layout: 'center',
  Preview: (props) => <TaskStackDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { TaskStack } from './TaskStack'\n\nconst [tarefas, setTarefas] = useState([\n  { id: 'a', label: 'Responder o orçamento', done: false },\n  { id: 'b', label: 'Revisar o contrato', done: false },\n])\nconst [aberta, setAberta] = useState(${p.startExpanded})\n\n` +
    jsx('TaskStack', { title: p.title, tasks: raw('tarefas'), onToggle: raw('(id) => setTarefas((l) => l.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))'), expanded: raw('aberta'), onExpandedChange: raw('setAberta') }),
  a11y: [
    'O cabeçalho é um botão de divulgação (aria-expanded) que diz quantas tarefas faltam. Fechada, a primeira tarefa tem uma caixa de seleção própria; aberta, cada linha é uma caixa de seleção com rótulo.',
    'Com a pilha fechada, a lista fica fora do Tab e do leitor de tela (a região inteira é inerte), então nada escondido recebe foco.',
    'Tarefa concluída fica riscada, mas continua marcada como "marcada" para o leitor de tela. Com movimento reduzido, a pilha abre sem deslizar.',
  ],
})
