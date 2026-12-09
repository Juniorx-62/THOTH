import { useId, useRef, useState } from 'react'
import { defineComponent } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { Button } from '../button/Button'
import { ChatBubble, ChatThread, groupPositions } from '../chat-bubble/ChatBubble'
import { arrivals, conversation, type DemoMessage } from '../chat-bubble/definition-data'
import { ScrollArea } from './ScrollArea'

interface ScrollAreaDemoProps {
  orientation: 'vertical' | 'horizontal' | 'both'
  scrollbar: 'hover' | 'scroll' | 'always'
  edges: 'shadow' | 'fade' | 'none'
  size: 'sm' | 'md'
  jumpToEnd: boolean
}

const newMessages = (n: number) => `${n} ${n === 1 ? 'mensagem nova' : 'mensagens novas'}`

/**
 * A conversation that scrolls. It opens at the newest message and follows it;
 * if you scroll up and a message arrives, the button counts it.
 */
function ChatScrollDemo({ scrollbar, edges, size }: Pick<ScrollAreaDemoProps, 'scrollbar' | 'edges' | 'size'>) {
  const [messages, setMessages] = useState<DemoMessage[]>(conversation)
  const [fresh, setFresh] = useState(0)
  const atEnd = useRef(true)
  const received = useRef(0)
  const positions = groupPositions(messages)

  const receive = () => {
    const next = arrivals[received.current % arrivals.length]
    received.current += 1
    setMessages((list) => [...list, { ...next, id: `n${received.current}` }])
    if (!atEnd.current) setFresh((n) => n + 1)
  }

  return (
    <section aria-label="Conversa com Rafael Lima" className="w-[min(420px,100%)] rounded-xl border border-border bg-surface">
      <header className="border-b border-border px-4 py-3">
        <h3 className="text-sm font-semibold text-fg">Rafael Lima</h3>
        <p className="text-xs text-fg-subtle">Pedido 48213</p>
      </header>
      <ScrollArea
        scrollbar={scrollbar}
        edges={edges}
        size={size}
        aria-label="Mensagens da conversa"
        className="h-80"
        followEnd
        jumpToEnd
        jumpLabel="Ir para a mensagem mais nova"
        jumpNewLabel={newMessages}
        newCount={fresh}
        onAtEndChange={(end) => {
          atEnd.current = end
          if (end) setFresh(0)
        }}
      >
        <ChatThread label="Conversa com Rafael Lima" className="p-4">
          {messages.map((m, i) => (
            <ChatBubble key={m.id} side={m.side} author={m.author} position={positions[i]} time={m.time}>
              {m.text}
            </ChatBubble>
          ))}
        </ChatThread>
      </ScrollArea>
      <footer className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
        <p className="text-xs text-fg-subtle">Role para cima e receba uma mensagem.</p>
        <Button size="sm" variant="secondary" onClick={receive}>
          Receber mensagem
        </Button>
      </footer>
    </section>
  )
}

const notifications = [
  { who: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', what: 'comentou em Proposta comercial', when: 'há 5 min' },
  { who: 'Beatriz Santos', photo: '/fotos/pessoas/beatriz.webp', what: 'aprovou o orçamento de novembro', when: 'há 12 min' },
  { who: 'Carlos Pereira', photo: '/fotos/pessoas/carlos.webp', what: 'enviou o arquivo contrato-final.pdf', when: 'há 30 min' },
  { who: 'Juliana Ribeiro', photo: '/fotos/pessoas/eduarda.webp', what: 'marcou você em Lançamento da coleção', when: 'há 1 h' },
  { who: 'Marcos Oliveira', photo: '/fotos/pessoas/marcos.webp', what: 'pediu acesso à pasta Financeiro', when: 'há 2 h' },
  { who: 'Ana Souza', photo: '/fotos/pessoas/ana.webp', what: 'concluiu a tarefa Revisar textos do site', when: 'há 3 h' },
  { who: 'Fernanda Costa', photo: '/fotos/pessoas/fernanda.webp', what: 'marcou uma reunião para 18/11', when: 'há 4 h' },
  { who: 'Pedro Almeida', photo: '/fotos/pessoas/pedro.webp', what: 'respondeu ao seu comentário', when: 'ontem' },
  { who: 'Luana Martins', photo: '/fotos/pessoas/luana.webp', what: 'adicionou 3 imagens a Inspirações', when: 'ontem' },
  { who: 'Gabriel Rocha', photo: '/fotos/pessoas/gabriel.webp', what: 'mudou o prazo do app para 05/12', when: 'ontem' },
  { who: 'Camila Duarte', photo: '/fotos/pessoas/camila.webp', what: 'entrou na equipe de Marketing', when: '13/11' },
  { who: 'Thiago Nunes', photo: '/fotos/pessoas/thiago.webp', what: 'arquivou o projeto Black Friday 2025', when: '12/11' },
  { who: 'Larissa Freitas', photo: '/fotos/pessoas/larissa.webp', what: 'renomeou a pasta Clientes 2026', when: '11/11' },
  { who: 'Eduardo Pires', photo: '/fotos/pessoas/eduardo.webp', what: 'criou o projeto Site institucional', when: '10/11' },
]

/* Photos from public/fotos/colecoes (credits in public/fotos/CREDITOS.md). */
const collections = [
  { title: 'Verão 2027', count: 48, image: '/fotos/colecoes/verao-2027.webp', alt: 'Camiseta rosa, bolsa e óculos sobre fundo branco' },
  { title: 'Linha praia', count: 32, image: '/fotos/colecoes/linha-praia.webp', alt: 'Chapéu de palha, bolsa de praia e chinelos' },
  { title: 'Básicos', count: 120, image: '/fotos/colecoes/basicos.webp', alt: 'Pilha de camisetas dobradas' },
  { title: 'Infantil', count: 56, image: '/fotos/colecoes/infantil.webp', alt: 'Roupinhas de bebê e sandálias' },
  { title: 'Acessórios', count: 75, image: '/fotos/colecoes/acessorios.webp', alt: 'Chapéus, óculos de sol e colar de pérolas' },
  { title: 'Calçados', count: 41, image: '/fotos/colecoes/calcados.webp', alt: 'Par de botas de camurça marrom' },
  { title: 'Fitness', count: 27, image: '/fotos/colecoes/fitness.webp', alt: 'Mulher de roupa de ginástica fazendo ioga' },
  { title: 'Liquidação', count: 89, image: '/fotos/colecoes/liquidacao.webp', alt: 'Arara com jaquetas e camisas coloridas' },
]

const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
const products = ['Camiseta básica', 'Calça jeans', 'Tênis casual', 'Jaqueta corta-vento', 'Boné', 'Mochila', 'Vestido midi', 'Bermuda de sarja', 'Meia esportiva', 'Óculos de sol']
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const sales = (p: number, m: number) => 1200 + (((p + 3) * (m + 5) * 397) % 8800)

function ScrollAreaDemo({ orientation, scrollbar, edges, size, jumpToEnd }: ScrollAreaDemoProps) {
  const common = { scrollbar, edges, size }
  const hid = useId()

  if (jumpToEnd && orientation === 'vertical') return <ChatScrollDemo {...common} />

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
            {collections.map((c) => (
              <li key={c.title} className="w-36 shrink-0">
                <img
                  src={c.image}
                  alt={c.alt}
                  width={320}
                  height={240}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="aspect-[4/3] w-full rounded-lg bg-muted object-cover"
                />
                <p className="mt-2 truncate text-sm font-medium text-fg">{c.title}</p>
                <p className="text-xs text-fg-subtle">{c.count} produtos</p>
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
    <section aria-labelledby={hid} className="w-[min(420px,100%)] overflow-hidden rounded-xl border border-border bg-surface">
      <header className="flex items-baseline justify-between gap-2 border-b border-border px-4 py-3">
        <h3 id={hid} className="text-sm font-semibold text-fg">
          Notificações
        </h3>
        <span className="text-xs text-fg-subtle">{notifications.length} novas</span>
      </header>
      <ScrollArea {...common} orientation="vertical" aria-label="Lista de notificações" className="h-72">
        <ul className="divide-y divide-border">
          {notifications.map(({ who, photo, what, when }) => (
            <li key={who} className="flex items-start gap-3 px-4 py-3">
              <img src={photo} alt="" width={32} height={32} loading="lazy" decoding="async" className="size-8 shrink-0 rounded-full bg-muted object-cover" />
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
  term: 'Scroll area',
  description:
    'Caixa com rolagem e uma barra fina que aparece ao passar o mouse ou ao rolar. Sombras nas bordas mostram que há mais conteúdo, e a rolagem continua a do navegador: roda do mouse, toque e teclado funcionam como sempre. Pode ter um botão para voltar ao fim, que conta as novidades, como numa conversa.',
  category: 'layout',
  tags: ['rolagem', 'barra de rolagem', 'lista', 'carrossel', 'sombra', 'overflow', 'scroll area', 'ir para o fim', 'rolar até o fim', 'mensagens novas', 'scroll to bottom', 'jump to latest'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [
    { name: 'ScrollArea.tsx', path: 'components/scroll-area/ScrollArea.tsx' },
    { name: 'jump.ts', path: 'components/scroll-area/jump.ts' },
  ],
  reference: { label: 'Radix UI: Scroll Area', url: 'https://www.radix-ui.com/primitives/docs/components/scroll-area' },
  defaultProps: { orientation: 'vertical', scrollbar: 'hover', edges: 'shadow', size: 'sm', jumpToEnd: false },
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
    jumpToEnd: {
      type: 'boolean',
      label: 'Botão para ir ao fim',
      description: 'Mostra uma conversa que rola. Role para cima e o botão aparece; "Receber mensagem" conta as novas. Só na direção vertical',
    },
  },
  variants: [
    { name: 'Lista de notificações', props: {} },
    { name: 'Coleções na horizontal', props: { orientation: 'horizontal' } },
    { name: 'Tabela larga', props: { orientation: 'both' } },
    { name: 'Esmaecer nas bordas', props: { edges: 'fade' } },
    { name: 'Barra sempre visível', props: { scrollbar: 'always', size: 'md' } },
    { name: 'Conversa com botão para ir ao fim', description: 'Balões de conversa; o botão volta à mensagem mais nova e conta as que chegaram', props: { jumpToEnd: true } },
  ],
  layout: 'center',
  Preview: (props) => <ScrollAreaDemo {...props} />,
  usage: (p) =>
    `import { ScrollArea } from './ScrollArea'\n\n` +
    `// A altura (ou altura máxima) vai em className\n` +
    jsx(
      'ScrollArea',
      {
        className: p.orientation === 'horizontal' ? undefined : 'h-72',
        orientation: p.orientation,
        scrollbar: p.scrollbar,
        edges: p.edges,
        size: p.size,
        'aria-label': 'Notificações',
        jumpToEnd: p.jumpToEnd,
        followEnd: p.jumpToEnd,
      },
      { defaults: { orientation: 'vertical', scrollbar: 'hover', edges: 'shadow', size: 'sm', jumpToEnd: false, followEnd: false }, children: '<ul>…</ul>' },
    ),
  a11y: [
    'A rolagem continua sendo a do navegador: roda do mouse, toque, teclado, busca na página e leitores de tela funcionam como sempre.',
    'Quando há o que rolar, a área recebe foco pelo Tab e rola com as setas, Page Up/Page Down, Home e End. Com aria-label, ela vira uma região com nome.',
    'A barra desenhada é só visual (aria-hidden); arrastá-la ou clicar no trilho rola o conteúdo como a barra nativa.',
    'Com movimento reduzido, o clique no trilho pula de uma vez, sem rolagem suave.',
    'O botão para ir ao fim só aparece quando o fim está longe (mais de 120 px). Escondido, ele sai do Tab e da leitura. Seu nome diz para onde vai e quantos itens novos chegaram ("Ir para a mensagem mais nova, 2 mensagens novas"). Depois do clique, o foco volta para a área de rolagem.',
    'Com movimento reduzido, o botão leva ao fim de uma vez e aparece sem deslizar. Fora do THOTH, o projeto precisa de um MotionConfig com reducedMotion="user" para seguir a configuração do sistema.',
  ],
})
