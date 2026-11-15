import { useId } from 'react'
import { defineComponent } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { ScrollArea } from './ScrollArea'

interface ScrollAreaDemoProps {
  orientation: 'vertical' | 'horizontal' | 'both'
  scrollbar: 'hover' | 'scroll' | 'always'
  edges: 'shadow' | 'fade' | 'none'
  size: 'sm' | 'md'
}

const notifications = [
  ['Rafael Lima', 'comentou em Proposta comercial', 'há 5 min'],
  ['Beatriz Santos', 'aprovou o orçamento de novembro', 'há 12 min'],
  ['Carlos Pereira', 'enviou o arquivo contrato-final.pdf', 'há 30 min'],
  ['Juliana Ribeiro', 'marcou você em Lançamento da coleção', 'há 1 h'],
  ['Marcos Oliveira', 'pediu acesso à pasta Financeiro', 'há 2 h'],
  ['Ana Souza', 'concluiu a tarefa Revisar textos do site', 'há 3 h'],
  ['Fernanda Costa', 'marcou uma reunião para 18/11', 'há 4 h'],
  ['Pedro Almeida', 'respondeu ao seu comentário', 'ontem'],
  ['Luana Martins', 'adicionou 3 imagens a Inspirações', 'ontem'],
  ['Gabriel Rocha', 'mudou o prazo do app para 05/12', 'ontem'],
  ['Camila Duarte', 'entrou na equipe de Marketing', '13/11'],
  ['Thiago Nunes', 'arquivou o projeto Black Friday 2025', '12/11'],
  ['Larissa Freitas', 'renomeou a pasta Clientes 2026', '11/11'],
  ['Eduardo Pires', 'criou o projeto Site institucional', '10/11'],
]

const tones = ['bg-chart-1/20 text-chart-1', 'bg-chart-2/20 text-chart-2', 'bg-chart-3/20 text-chart-3', 'bg-chart-4/20 text-chart-4']
const collections: Array<[string, number]> = [
  ['Verão 2027', 48],
  ['Linha praia', 32],
  ['Básicos', 120],
  ['Infantil', 56],
  ['Acessórios', 75],
  ['Calçados', 41],
  ['Fitness', 27],
  ['Liquidação', 89],
]

const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
const products = ['Camiseta básica', 'Calça jeans', 'Tênis casual', 'Jaqueta corta-vento', 'Boné', 'Mochila', 'Vestido midi', 'Bermuda de sarja', 'Meia esportiva', 'Óculos de sol']
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const sales = (p: number, m: number) => 1200 + (((p + 3) * (m + 5) * 397) % 8800)

const initials = (name: string) =>
  name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')

function ScrollAreaDemo({ orientation, scrollbar, edges, size }: ScrollAreaDemoProps) {
  const common = { scrollbar, edges, size }
  const hid = useId()

  if (orientation === 'horizontal') {
    return (
      <section aria-labelledby={hid} className="w-[min(520px,100%)] rounded-xl border border-border bg-surface">
        <header className="flex items-baseline justify-between gap-2 border-b border-border px-4 py-3">
          <h3 id={hid} className="text-sm font-semibold text-fg">
            Coleções
          </h3>
          <span className="text-xs text-fg-subtle">{collections.length} coleções</span>
        </header>
        <ScrollArea {...common} orientation="horizontal" aria-label="Coleções">
          <ul className="flex gap-3 p-4">
            {collections.map(([title, count], i) => (
              <li key={title} className="w-36 shrink-0">
                <div className={`grid aspect-[4/3] place-items-center rounded-lg text-xl font-semibold ${tones[i % tones.length]}`}>{initials(title)}</div>
                <p className="mt-2 truncate text-sm font-medium text-fg">{title}</p>
                <p className="text-xs text-fg-subtle">{count} produtos</p>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </section>
    )
  }

  if (orientation === 'both') {
    return (
      <section aria-labelledby={hid} className="w-[min(560px,100%)] rounded-xl border border-border bg-surface">
        <header className="flex items-baseline justify-between gap-2 border-b border-border px-4 py-3">
          <h3 id={hid} className="text-sm font-semibold text-fg">
            Vendas por produto em 2026
          </h3>
          <span className="text-xs text-fg-subtle">em reais</span>
        </header>
        <ScrollArea {...common} orientation="both" aria-label="Tabela de vendas por produto" className="h-64">
          <table className="border-separate border-spacing-0 text-sm">
            <thead>
              <tr>
                <th className="sticky top-0 left-0 z-[3] border-b border-border bg-surface px-3 py-2 text-left text-xs font-medium whitespace-nowrap text-fg-subtle">
                  Produto
                </th>
                {months.map((m) => (
                  <th key={m} className="sticky top-0 z-[2] border-b border-border bg-surface px-3 py-2 text-right text-xs font-medium text-fg-subtle">
                    {m}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((p, pi) => (
                <tr key={p}>
                  <th scope="row" className="sticky left-0 z-[1] border-b border-border bg-surface px-3 py-2 text-left font-medium whitespace-nowrap text-fg">
                    {p}
                  </th>
                  {months.map((m, mi) => (
                    <td key={m} className="border-b border-border px-3 py-2 text-right whitespace-nowrap text-fg-muted tabular-nums">
                      {brl.format(sales(pi, mi))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollArea>
      </section>
    )
  }

  return (
    <section aria-labelledby={hid} className="w-[min(420px,100%)] rounded-xl border border-border bg-surface">
      <header className="flex items-baseline justify-between gap-2 border-b border-border px-4 py-3">
        <h3 id={hid} className="text-sm font-semibold text-fg">
          Notificações
        </h3>
        <span className="text-xs text-fg-subtle">{notifications.length} novas</span>
      </header>
      <ScrollArea {...common} orientation="vertical" aria-label="Lista de notificações" className="h-72">
        <ul className="divide-y divide-border">
          {notifications.map(([who, what, when], i) => (
            <li key={who} className="flex items-start gap-3 px-4 py-3">
              <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full text-2xs font-semibold ${tones[i % tones.length]}`}>
                {initials(who)}
              </span>
              <p className="min-w-0 flex-1 text-sm text-fg-muted">
                <span className="font-medium text-fg">{who}</span> {what}
                <span className="mt-0.5 block text-xs text-fg-subtle">{when}</span>
              </p>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </section>
  )
}

export const scrollAreaDefinition = defineComponent<ScrollAreaDemoProps>({
  id: 'scroll-area',
  name: 'Área de rolagem',
  description:
    'Caixa com rolagem e uma barra fina que aparece ao passar o mouse ou ao rolar. Sombras nas bordas mostram que há mais conteúdo, e a rolagem continua a do navegador: roda do mouse, toque e teclado funcionam como sempre.',
  category: 'layout',
  tags: ['rolagem', 'barra de rolagem', 'lista', 'carrossel', 'sombra', 'overflow', 'scroll area'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'ScrollArea.tsx', path: 'components/scroll-area/ScrollArea.tsx' }],
  reference: { label: 'Radix UI: Scroll Area', url: 'https://www.radix-ui.com/primitives/docs/components/scroll-area' },
  defaultProps: { orientation: 'vertical', scrollbar: 'hover', edges: 'shadow', size: 'sm' },
  controls: {
    orientation: {
      type: 'segmented',
      label: 'Direção',
      options: [
        { value: 'vertical', label: 'Vertical' },
        { value: 'horizontal', label: 'Horizontal' },
        { value: 'both', label: 'As duas' },
      ],
    },
    scrollbar: {
      type: 'segmented',
      label: 'Barra de rolagem',
      options: [
        { value: 'hover', label: 'Mouse em cima' },
        { value: 'scroll', label: 'Ao rolar' },
        { value: 'always', label: 'Sempre' },
      ],
      description: 'Quando a barra aparece. Ela some sozinha um instante depois',
    },
    edges: {
      type: 'segmented',
      label: 'Bordas',
      options: [
        { value: 'shadow', label: 'Sombra' },
        { value: 'fade', label: 'Esmaecer' },
        { value: 'none', label: 'Nenhuma' },
      ],
      description: 'Como mostrar que ainda há conteúdo para ver',
    },
    size: {
      type: 'segmented',
      label: 'Espessura',
      options: [
        { value: 'sm', label: 'Fina' },
        { value: 'md', label: 'Média' },
      ],
    },
  },
  variants: [
    { name: 'Lista de notificações', props: {} },
    { name: 'Coleções na horizontal', props: { orientation: 'horizontal' } },
    { name: 'Tabela larga', props: { orientation: 'both' } },
    { name: 'Esmaecer nas bordas', props: { edges: 'fade' } },
    { name: 'Barra sempre visível', props: { scrollbar: 'always', size: 'md' } },
  ],
  layout: 'center',
  Preview: (props) => <ScrollAreaDemo {...props} />,
  usage: (p) =>
    `import { ScrollArea } from './ScrollArea'\n\n` +
    `// A altura (ou altura máxima) vai em className\n` +
    jsx(
      'ScrollArea',
      { className: p.orientation === 'horizontal' ? undefined : 'h-72', orientation: p.orientation, scrollbar: p.scrollbar, edges: p.edges, size: p.size, 'aria-label': 'Notificações' },
      { defaults: { orientation: 'vertical', scrollbar: 'hover', edges: 'shadow', size: 'sm' }, children: '<ul>…</ul>' },
    ),
  a11y: [
    'A rolagem continua sendo a do navegador: roda do mouse, toque, teclado, busca na página e leitores de tela funcionam como sempre.',
    'Quando há o que rolar, a área recebe foco pelo Tab e rola com as setas, Page Up/Page Down, Home e End. Com aria-label, ela vira uma região com nome.',
    'A barra desenhada é só visual (aria-hidden); arrastá-la ou clicar no trilho rola o conteúdo como a barra nativa.',
    'Com movimento reduzido, o clique no trilho pula de uma vez, sem rolagem suave.',
  ],
})
