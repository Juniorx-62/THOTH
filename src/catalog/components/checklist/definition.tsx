import { useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Checklist, type ChecklistItem } from './Checklist'

const start: ChecklistItem[] = [
  { id: 'a', label: 'Confirmar o e-mail', done: true },
  { id: 'b', label: 'Adicionar a equipe', note: 'Convites seguem por e-mail', done: true },
  { id: 'c', label: 'Conectar o domínio', done: false },
  { id: 'd', label: 'Revisar as permissões', done: false },
  { id: 'e', label: 'Publicar o site', done: false },
]

interface ChecklistDemoProps {
  title: string
  doneCount: number
  showProgress: boolean
  doneLast: boolean
  disabled: boolean
}

function ChecklistDemo({ title, doneCount, showProgress, doneLast, disabled }: ChecklistDemoProps) {
  return <ChecklistKeyed key={doneCount} title={title} doneCount={doneCount} showProgress={showProgress} doneLast={doneLast} disabled={disabled} />
}

function ChecklistKeyed({ title, doneCount, showProgress, doneLast, disabled }: ChecklistDemoProps) {
  const [items, setItems] = useState(() => start.map((i, n) => ({ ...i, done: n < doneCount })))
  return (
    <div className="w-full max-w-sm">
      <Checklist
        title={title}
        items={items}
        showProgress={showProgress}
        doneLast={doneLast}
        disabled={disabled}
        onToggle={(id) => setItems((l) => l.map((i) => (i.id === id ? { ...i, done: !i.done } : i)))}
      />
    </div>
  )
}

export const checklistDefinition = defineComponent<ChecklistDemoProps>({
  id: 'checklist',
  name: 'Lista de verificação',
  term: 'Checklist',
  description: 'Lista de itens marcáveis com barra e contagem de progresso. Serve para primeiros passos, tarefas e requisitos, e pode levar os itens concluídos para o fim.',
  category: 'checkboxes',
  tags: ['tarefas', 'lista', 'progresso', 'checklist', 'to-do', 'primeiros passos'],
  addedAt: '2026-11-26T13:20:00Z',
  files: [{ name: 'Checklist.tsx', path: 'components/checklist/Checklist.tsx' }],
  reference: { label: 'WAI-ARIA APG: caixa de seleção', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/' },
  defaultProps: { title: 'Primeiros passos', doneCount: 2, showProgress: true, doneLast: false, disabled: false },
  controls: {
    title: { type: 'text', label: 'Título' },
    doneCount: { type: 'number', label: 'Itens já concluídos', min: 0, max: 5 },
    showProgress: { type: 'boolean', label: 'Mostrar progresso' },
    doneLast: { type: 'boolean', label: 'Concluídos no fim' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Em andamento', props: {} },
    { name: 'Concluídos no fim', props: { doneLast: true, doneCount: 3 } },
  ],
  states: [
    { name: 'Nada feito', props: { doneCount: 0 } },
    { name: 'Tudo pronto', props: { doneCount: 5 } },
    { name: 'Desativado', props: { disabled: true } },
  ],
  layout: 'center',
  Preview: (props) => <ChecklistDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { Checklist } from './Checklist'\n\nconst [itens, setItens] = useState([\n  { id: 'a', label: 'Confirmar o e-mail', done: true },\n  { id: 'b', label: 'Publicar o site', done: false },\n])\n\n` +
    jsx('Checklist', { title: p.title, items: raw('itens'), onToggle: raw('(id) => setItens((l) => l.map((i) => (i.id === id ? { ...i, done: !i.done } : i)))'), showProgress: p.showProgress, doneLast: p.doneLast, disabled: p.disabled }, { defaults: { showProgress: true, doneLast: false, disabled: false } }),
  a11y: [
    'Cada linha é uma caixa de seleção com rótulo: Tab percorre, Espaço marca e desmarca, e a linha inteira é área de clique.',
    'A contagem ("3 de 5") é uma região de aviso, então marcar um item anuncia o novo progresso; a barra também tem valor e texto para o leitor de tela.',
    'Item concluído fica riscado e mais claro, mas continua marcado como "marcada" para o leitor de tela. Com movimento reduzido, a barra muda sem animar.',
  ],
})
