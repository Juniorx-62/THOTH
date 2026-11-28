import { useEffect, useRef, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { File02Icon, FileCodeIcon } from '@hugeicons/core-free-icons'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Resizable, type ResizablePanel } from './Resizable'

interface ResizableDemoProps {
  direction: 'horizontal' | 'vertical'
  count: 'two' | 'three'
  handle: 'line' | 'grip'
  collapsible: boolean
  showSizes: boolean
}

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

function Pane({ title, size, showSize, children }: { title: string; size: number; showSize: boolean; children: ReactNode }) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-8 shrink-0 items-center justify-between gap-2 border-b border-border bg-background-subtle px-3">
        <span className="truncate font-mono text-2xs tracking-inscription text-fg-subtle uppercase">{title}</span>
        {showSize && <span className="shrink-0 font-mono text-2xs text-fg-subtle tabular-nums">{Math.round(size)}%</span>}
      </div>
      <div className="min-h-0 flex-1 overflow-auto">{children}</div>
    </div>
  )
}

const files = ['pedidos.ts', 'frete.ts', 'carrinho.tsx', 'estilos.css', 'README.md']
const code = [
  '// Calcula o frete pelo CEP de destino',
  'export function calcularFrete(cep: string, pesoKg: number) {',
  '  const regiao = regiaoDoCep(cep)',
  "  const base = regiao === 'Sudeste' ? 12.9 : 18.5",
  '  return base + pesoKg * 2.4',
  '}',
]
const chats = [
  ['Ana Souza', 'Orçamento aprovado', '09:42'],
  ['Rafael Lima', 'Nova versão do contrato', '08:15'],
  ['Beatriz Santos', 'Reunião de quinta', 'ontem'],
  ['Carlos Pereira', 'Notas fiscais de outubro', 'ontem'],
]
const rows = [
  ['Ana Souza', 'São Paulo', 'R$ 1.234,56'],
  ['Rafael Lima', 'Recife', 'R$ 980,00'],
  ['Beatriz Santos', 'Curitiba', 'R$ 642,30'],
  ['Carlos Pereira', 'Belo Horizonte', 'R$ 515,90'],
]

const content: Record<string, ReactNode> = {
  arquivos: (
    <ul className="flex flex-col gap-px p-1.5 text-sm">
      {files.map((f, i) => (
        <li key={f} className={cx('flex items-center gap-2 rounded-md px-2 py-1', i === 1 ? 'bg-muted text-fg' : 'text-fg-muted')}>
          {f.endsWith('.md') ? <HugeiconsIcon icon={File02Icon} aria-hidden className="size-3.5 shrink-0" /> : <HugeiconsIcon icon={FileCodeIcon} aria-hidden className="size-3.5 shrink-0" />}
          <span className="truncate">{f}</span>
        </li>
      ))}
    </ul>
  ),
  editor: (
    <pre className="p-3 font-mono text-xs leading-5 text-fg-muted">
      {code.map((line, i) => (
        <div key={i} className="flex gap-3 whitespace-pre">
          <span aria-hidden className="w-4 shrink-0 text-right text-fg-subtle/70 select-none">
            {i + 1}
          </span>
          <span className={line.startsWith('//') ? 'text-fg-subtle' : undefined}>{line}</span>
        </div>
      ))}
    </pre>
  ),
  previa: (
    <div className="p-3">
      <div className="rounded-lg border border-border bg-surface p-3">
        <p className="truncate text-xs text-fg-subtle">Frete para 01310-100</p>
        <p className="mt-1 text-lg font-semibold text-fg tabular-nums">R$ 18,90</p>
        <p className="text-xs text-fg-muted">Chega em até 3 dias úteis</p>
      </div>
    </div>
  ),
  conversas: (
    <ul className="flex flex-col p-1.5">
      {chats.map(([who, subject, when], i) => (
        <li key={who} className={cx('flex flex-col gap-0.5 rounded-md px-2.5 py-2', i === 0 && 'bg-muted')}>
          <span className="flex items-center justify-between gap-2 text-sm">
            <span className="truncate font-medium text-fg">{who}</span>
            <span className="shrink-0 text-2xs text-fg-subtle">{when}</span>
          </span>
          <span className="truncate text-xs text-fg-muted">{subject}</span>
        </li>
      ))}
    </ul>
  ),
  mensagem: (
    <div className="p-4">
      <p className="font-medium text-fg">Orçamento aprovado</p>
      <p className="text-xs text-fg-subtle">Ana Souza · hoje, 09:42</p>
      <p className="mt-3 max-w-prose text-sm leading-6 text-fg-muted">
        Oi, Rafael! O orçamento do site foi aprovado pela diretoria. Podemos começar na segunda-feira, 17/11. Envio o contrato assinado até amanhã.
      </p>
    </div>
  ),
  consulta: (
    <pre className="p-3 font-mono text-xs leading-5 whitespace-pre text-fg-muted">
      {`SELECT cliente, cidade, total\nFROM pedidos\nWHERE situacao = 'pago'\nORDER BY total DESC;`}
    </pre>
  ),
  resultados: (
    <table className="w-full min-w-[320px] text-left text-xs">
      <thead className="text-fg-subtle">
        <tr className="border-b border-border">
          <th className="px-3 py-1.5 font-medium">Cliente</th>
          <th className="px-3 py-1.5 font-medium">Cidade</th>
          <th className="px-3 py-1.5 text-right font-medium">Total</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([client, city, total]) => (
          <tr key={client} className="border-b border-border last:border-0">
            <td className="px-3 py-1.5 text-fg">{client}</td>
            <td className="px-3 py-1.5 text-fg-muted">{city}</td>
            <td className="px-3 py-1.5 text-right text-fg tabular-nums">{total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
  registro: (
    <pre className="p-3 font-mono text-xs leading-5 whitespace-pre text-fg-subtle">{`14:02:11  Consulta iniciada\n14:02:11  4 linhas encontradas em 38 ms`}</pre>
  ),
}

const layouts = (collapsible: boolean): Record<string, ResizablePanel[]> => ({
  'horizontal-three': [
    { id: 'arquivos', label: 'Arquivos', defaultSize: 22, minSize: 14, maxSize: 40, collapsible },
    { id: 'editor', label: 'Editor', defaultSize: 48, minSize: 25 },
    { id: 'previa', label: 'Prévia', defaultSize: 30, minSize: 18, maxSize: 50, collapsible },
  ],
  'horizontal-two': [
    { id: 'conversas', label: 'Conversas', defaultSize: 38, minSize: 25, maxSize: 60, collapsible },
    { id: 'mensagem', label: 'Mensagem', defaultSize: 62, minSize: 35 },
  ],
  'vertical-three': [
    { id: 'consulta', label: 'Consulta', defaultSize: 34, minSize: 20 },
    { id: 'resultados', label: 'Resultados', defaultSize: 46, minSize: 25 },
    { id: 'registro', label: 'Registro', defaultSize: 20, minSize: 12, collapsible },
  ],
  'vertical-two': [
    { id: 'consulta', label: 'Consulta', defaultSize: 40, minSize: 20, maxSize: 70 },
    { id: 'resultados', label: 'Resultados', defaultSize: 60, minSize: 25, collapsible },
  ],
})

/** Below this width, side-by-side panels are too thin to use: the demo stacks them, like a real app would on a phone. */
const STACK_BELOW = 460

function ResizableDemo({ direction, ...rest }: ResizableDemoProps) {
  const box = useRef<HTMLDivElement>(null)
  // Layout width (ResizeObserver), not the on-screen one: scaled-down card previews must not count as narrow.
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [])
  const stacked = direction === 'horizontal' && width > 0 && width < STACK_BELOW
  const shown = stacked ? 'vertical' : direction
  return (
    <div ref={box} className="w-full">
      <ResizableDemoPanels key={shown} direction={shown} stacked={stacked} {...rest} />
    </div>
  )
}

function ResizableDemoPanels({ direction, count, handle, collapsible, showSizes, stacked }: ResizableDemoProps & { stacked: boolean }) {
  const panels = layouts(collapsible)[`${direction}-${count}`]
  const [sizes, setSizes] = useState(() => panels.map((p) => p.defaultSize))
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="h-[360px] overflow-hidden rounded-xl border border-border bg-surface shadow-xs">
        <Resizable direction={direction} handle={handle} panels={panels} onSizesChange={setSizes}>
          {panels.map((p, i) => (
            <Pane key={p.id} title={p.label} size={sizes[i] ?? p.defaultSize} showSize={showSizes}>
              {content[p.id]}
            </Pane>
          ))}
        </Resizable>
      </div>
      <p className="text-xs text-fg-subtle">
        {stacked && 'Nesta largura, os painéis ficam empilhados. '}
        Arraste as divisórias ou use as setas com uma delas em foco.{collapsible ? ' Dois cliques ou Enter recolhem o painel ao lado.' : ''}
      </p>
    </div>
  )
}

export const resizableDefinition = defineComponent<ResizableDemoProps>({
  id: 'resizable',
  name: 'Painéis redimensionáveis',
  term: 'Resizable panels',
  description:
    'Dois ou três painéis lado a lado ou empilhados, com divisórias que você arrasta para mudar o tamanho. Cada painel tem tamanho mínimo e máximo, pode ser recolhido com dois cliques e as divisórias também respondem às setas do teclado.',
  category: 'layout',
  tags: ['painéis', 'divisória', 'redimensionar', 'arrastar', 'layout', 'editor', 'splitter', 'resizable'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'Resizable.tsx', path: 'components/resizable/Resizable.tsx' }],
  reference: { label: 'WAI-ARIA APG: divisor de janela (window splitter)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/' },
  defaultProps: { direction: 'horizontal', count: 'three', handle: 'grip', collapsible: true, showSizes: true },
  controls: {
    direction: { type: 'segmented', label: 'Direção', options: [{ value: 'horizontal', label: 'Lado a lado' }, { value: 'vertical', label: 'Empilhados' }] },
    count: { type: 'segmented', label: 'Painéis', options: [{ value: 'two', label: 'Dois' }, { value: 'three', label: 'Três' }] },
    handle: { type: 'segmented', label: 'Divisória', options: [{ value: 'grip', label: 'Com alça' }, { value: 'line', label: 'Só a linha' }] },
    collapsible: { type: 'boolean', label: 'Recolher', description: 'Dois cliques ou Enter na divisória escondem o painel ao lado e o trazem de volta' },
    showSizes: { type: 'boolean', label: 'Mostrar tamanhos', description: 'Os tamanhos são guardados em porcentagem' },
  },
  variants: [
    { name: 'Editor em três painéis', props: {} },
    { name: 'Lista e leitura', props: { count: 'two' } },
    { name: 'Empilhados', props: { direction: 'vertical', count: 'two' } },
    { name: 'Só a linha', props: { handle: 'line', showSizes: false } },
  ],
  layout: 'fill',
  Preview: (props) => <ResizableDemo key={`${props.direction}-${props.count}-${props.collapsible}`} {...props} />,
  usage: (p) =>
    `import { Resizable, type ResizablePanel } from './Resizable'\n\n` +
    `const panels: ResizablePanel[] = [\n  { id: 'arquivos', label: 'Arquivos', defaultSize: 22, minSize: 14, maxSize: 40${p.collapsible ? ', collapsible: true' : ''} },\n  { id: 'editor', label: 'Editor', defaultSize: 48, minSize: 25 },\n  { id: 'previa', label: 'Prévia', defaultSize: 30, minSize: 18 },\n]\n\n` +
    `// O pai precisa de uma altura (h-dvh, h-96…)\n` +
    jsx(
      'Resizable',
      { panels: raw('panels'), direction: p.direction, handle: p.handle, onSizesChange: raw("(sizes) => localStorage.setItem('paineis', JSON.stringify(sizes))") },
      { defaults: { direction: 'horizontal', handle: 'grip' }, multiline: true, children: '<Arquivos />\n<Editor />\n<Previa />' },
    ),
  a11y: [
    'Cada divisória é um separador que recebe foco (role="separator"), com aria-valuenow, aria-valuemin e aria-valuemax em porcentagem e o nome do painel que ela controla.',
    'Com a divisória em foco: ← → (ou ↑ ↓ quando empilhados) mudam o tamanho, Shift dobra o passo, Home e End vão ao mínimo e ao máximo, e Enter recolhe ou devolve o painel.',
    'Um painel recolhido fica inerte: o Tab não entra em conteúdo que não aparece.',
    'A área de toque da divisória é maior do que a linha desenhada, e mais larga ainda em telas de toque.',
  ],
})
