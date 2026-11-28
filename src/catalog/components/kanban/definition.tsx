import { useState } from 'react'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Kanban, type KanbanColumn, type KanbanMove } from './Kanban'

type Scenario = 'normal' | 'over' | 'empty'

/** Demo board of an online bakery's team. Fixed "today" keeps the due dates stable. */
function board(scenario: Scenario, limits: boolean): KanbanColumn[] {
  const columns: KanbanColumn[] = [
    {
      id: 'todo',
      title: 'A fazer',
      cards: [
        { id: 'precos', title: 'Revisar os textos da página de preços', tags: [{ label: 'Conteúdo' }], assignee: 'Juliana Ribeiro', assigneePhoto: '/fotos/pessoas/juliana.webp', due: '2026-11-20' },
        { id: 'fotos', title: 'Fotos novas do cardápio de Natal', tags: [{ label: 'Design', tone: 'info' }], assignee: 'Beatriz Santos', assigneePhoto: '/fotos/pessoas/beatriz.webp', due: '2026-11-25' },
        { id: 'cupom', title: 'Cupom de frete grátis para o Nordeste', tags: [{ label: 'Marketing', tone: 'primary' }], assignee: 'Carlos Pereira', assigneePhoto: '/fotos/pessoas/carlos.webp', due: '2026-11-18' },
      ],
    },
    {
      id: 'doing',
      title: 'Em andamento',
      limit: limits ? 3 : undefined,
      cards: [
        { id: 'pix', title: 'Integrar o pagamento por Pix', tags: [{ label: 'Pagamentos', tone: 'success' }], assignee: 'Rafael Lima', assigneePhoto: '/fotos/pessoas/rafael.webp', due: '2026-11-15' },
        { id: 'frete', title: 'Corrigir o cálculo do frete para Manaus', tags: [{ label: 'Erro', tone: 'error' }], assignee: 'Ana Souza', assigneePhoto: '/fotos/pessoas/ana.webp', due: '2026-11-13' },
        ...(scenario === 'over'
          ? [{ id: 'busca', title: 'Busca por ingrediente no cardápio', tags: [{ label: 'Loja', tone: 'warning' as const }], assignee: 'Marcos Oliveira', assigneePhoto: '/fotos/pessoas/marcos.webp', due: '2026-11-21' }]
          : []),
      ],
    },
    {
      id: 'review',
      title: 'Em revisão',
      limit: limits ? 2 : undefined,
      cards:
        scenario === 'empty'
          ? []
          : [
              { id: 'a11y', title: 'Testes de acessibilidade no checkout', tags: [{ label: 'Acessibilidade', tone: 'info' }], assignee: 'Marcos Oliveira', assigneePhoto: '/fotos/pessoas/marcos.webp', due: '2026-11-16' },
              { id: 'email', title: 'E-mail de carrinho abandonado', tags: [{ label: 'Marketing', tone: 'primary' }], assignee: 'Juliana Ribeiro', assigneePhoto: '/fotos/pessoas/juliana.webp', due: '2026-11-19' },
            ],
    },
    {
      id: 'done',
      title: 'Concluído',
      done: true,
      cards: [
        { id: 'login', title: 'Entrar com a conta Google', tags: [{ label: 'Conta' }], assignee: 'Rafael Lima', assigneePhoto: '/fotos/pessoas/rafael.webp', due: '2026-11-10' },
        { id: 'trocas', title: 'Página de trocas e devoluções', tags: [{ label: 'Conteúdo' }], assignee: 'Ana Souza', assigneePhoto: '/fotos/pessoas/ana.webp', due: '2026-11-08' },
      ],
    },
  ]
  return columns
}

interface KanbanDemoProps {
  scenario: Scenario
  limits: boolean
  density: 'comfortable' | 'compact'
  showHint: boolean
}

export const kanbanDefinition = defineComponent<KanbanDemoProps>({
  id: 'kanban',
  name: 'Quadro Kanban',
  term: 'Kanban board',
  description: 'Organiza tarefas em colunas, como A fazer, Em andamento e Concluído. Os cartões mudam de lugar arrastando com o mouse ou o dedo, ou pelo teclado, e cada coluna avisa quando passa do limite de tarefas.',
  category: 'data-display',
  tags: ['kanban', 'quadro', 'tarefas', 'arrastar e soltar', 'colunas', 'projeto', 'limite', 'drag and drop', 'board'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'Kanban.tsx', path: 'components/kanban/Kanban.tsx' }],
  reference: { label: 'W3C WCAG 2.2: movimentos de arrastar (2.5.7)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html' },
  defaultProps: { scenario: 'normal', limits: true, density: 'comfortable', showHint: true },
  controls: {
    scenario: {
      type: 'segmented',
      label: 'Situação',
      options: [
        { value: 'normal', label: 'Normal' },
        { value: 'over', label: 'Acima do limite' },
        { value: 'empty', label: 'Coluna vazia' },
      ],
    },
    limits: { type: 'boolean', label: 'Limite por coluna', description: 'Em andamento: até 3 cartões. Em revisão: até 2' },
    density: { type: 'segmented', label: 'Densidade', options: options('comfortable', 'compact') },
    showHint: { type: 'boolean', label: 'Mostrar instruções', description: 'Leitores de tela sempre recebem as instruções' },
  },
  variants: [
    { name: 'Quadro da equipe', props: { scenario: 'normal' } },
    { name: 'Coluna acima do limite', props: { scenario: 'over' } },
    { name: 'Coluna vazia', props: { scenario: 'empty' } },
    { name: 'Compacto', props: { density: 'compact', showHint: false } },
  ],
  layout: 'fill',
  // The first columns at a legible scale, cropped behind a fade, instead of the whole board in miniature.
  card: { props: { density: 'compact', showHint: false }, minScale: 0.7 },
  Preview: ({ scenario, limits, density, showHint }) => {
    const [last, setLast] = useState<string | null>(null)
    const describe = (cols: KanbanColumn[], move: KanbanMove) => {
      const card = cols.flatMap((c) => c.cards).find((c) => c.id === move.cardId)
      const to = cols.find((c) => c.id === move.to.columnId)
      setLast(`“${card?.title}” foi para ${to?.title}, posição ${move.to.index + 1}.`)
    }
    return (
      <div className="flex w-full flex-col gap-2">
        <Kanban
          key={`${scenario}-${limits}`}
          label="Tarefas da loja virtual"
          defaultColumns={board(scenario, limits)}
          density={density}
          showHint={showHint}
          today="2026-11-15"
          onChange={describe}
        />
        <p className="min-h-4 text-xs text-fg-subtle">{last ? `Último movimento: ${last}` : 'Nenhum cartão movido ainda.'}</p>
      </div>
    )
  },
  usage: (p) =>
    `import { useState } from 'react'\nimport { Kanban, type KanbanColumn } from './Kanban'\n\n` +
    `const [columns, setColumns] = useState<KanbanColumn[]>([\n` +
    `  { id: 'todo', title: 'A fazer', cards: [{ id: 'pix', title: 'Integrar o pagamento por Pix', assignee: 'Rafael Lima', assigneePhoto: '/fotos/pessoas/rafael.webp', due: '2026-11-20' }] },\n` +
    `  { id: 'doing', title: 'Em andamento',${p.limits ? ' limit: 3,' : ''} cards: [] },\n` +
    `  { id: 'done', title: 'Concluído', done: true, cards: [] },\n])\n\n` +
    jsx(
      'Kanban',
      { label: 'Tarefas da loja virtual', columns: raw('columns'), onChange: raw('(next) => setColumns(next)'), density: p.density, showHint: p.showHint },
      { defaults: { density: 'comfortable', showHint: true }, multiline: true },
    ),
  a11y: [
    'Pelo teclado: Tab chega aos cartões, Espaço pega o cartão, as setas escolhem a coluna e a posição, Espaço solta e Esc cancela. Sem cartão na mão, as setas passam de um cartão para outro.',
    'Cada passo é anunciado em português numa região aria-live ("coluna Em andamento, posição 2 de 3"), inclusive quando a coluna passa do limite.',
    'Cada cartão é um botão com aria-roledescription="cartão" e as instruções em aria-describedby. Cada coluna é uma seção com título, que informa a quantidade e o limite.',
    'Sem arrastar: cada cartão tem uma lista "Mover para…" (o ícone de setas no canto, sempre visível em telas de toque), que leva o cartão para outra coluna com um toque ou um clique, como pede o critério 2.5.7 da WCAG 2.2.',
    'No celular, toque e segure o cartão para arrastar; um toque rápido deixa a página rolar normalmente. Com movimento reduzido, os cartões mudam de lugar sem animação.',
  ],
})
