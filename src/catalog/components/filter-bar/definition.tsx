import { useMemo } from 'react'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { FilterBar, type FilterFacet, type FilterValue } from './FilterBar'

type Status = 'paid' | 'pending' | 'canceled' | 'refunded'
type Payment = 'pix' | 'card' | 'boleto'

interface Order {
  id: string
  client: string
  photo: string
  city: string
  status: Status
  payment: Payment
  total: number
}

/* Fictional orders; photos from public/fotos/pessoas. */
const orders: Order[] = [
  { id: '4821', client: 'Ana Souza', photo: '/fotos/pessoas/ana.webp', city: 'São Paulo', status: 'paid', payment: 'pix', total: 189.9 },
  { id: '4820', client: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', city: 'Curitiba', status: 'pending', payment: 'boleto', total: 412.5 },
  { id: '4819', client: 'Camila Rocha', photo: '/fotos/pessoas/camila.webp', city: 'Recife', status: 'paid', payment: 'card', total: 89 },
  { id: '4818', client: 'Diego Martins', photo: '/fotos/pessoas/diego.webp', city: 'São Paulo', status: 'canceled', payment: 'card', total: 1250 },
  { id: '4817', client: 'Juliana Prado', photo: '/fotos/pessoas/juliana.webp', city: 'Belo Horizonte', status: 'paid', payment: 'pix', total: 64.9 },
  { id: '4816', client: 'Lucas Ferreira', photo: '/fotos/pessoas/lucas.webp', city: 'Porto Alegre', status: 'refunded', payment: 'card', total: 299 },
  { id: '4815', client: 'Mariana Alves', photo: '/fotos/pessoas/mariana.webp', city: 'Salvador', status: 'paid', payment: 'boleto', total: 540 },
  { id: '4814', client: 'Pedro Santos', photo: '/fotos/pessoas/pedro.webp', city: 'Curitiba', status: 'paid', payment: 'pix', total: 120 },
  { id: '4813', client: 'Fernanda Dias', photo: '/fotos/pessoas/fernanda.webp', city: 'Fortaleza', status: 'pending', payment: 'pix', total: 75.4 },
  { id: '4812', client: 'Thiago Moreira', photo: '/fotos/pessoas/thiago.webp', city: 'Rio de Janeiro', status: 'paid', payment: 'card', total: 980 },
  { id: '4811', client: 'Beatriz Gomes', photo: '/fotos/pessoas/beatriz.webp', city: 'Rio de Janeiro', status: 'canceled', payment: 'pix', total: 45 },
  { id: '4810', client: 'Gabriel Nunes', photo: '/fotos/pessoas/gabriel.webp', city: 'Manaus', status: 'paid', payment: 'card', total: 310 },
  { id: '4809', client: 'Larissa Costa', photo: '/fotos/pessoas/larissa.webp', city: 'São Paulo', status: 'pending', payment: 'card', total: 159.9 },
  { id: '4808', client: 'Marcos Ribeiro', photo: '/fotos/pessoas/marcos.webp', city: 'Belo Horizonte', status: 'paid', payment: 'boleto', total: 720 },
]

const statusLabel: Record<Status, string> = { paid: 'Pago', pending: 'Pendente', canceled: 'Cancelado', refunded: 'Reembolsado' }
const paymentLabel: Record<Payment, string> = { pix: 'Pix', card: 'Cartão', boleto: 'Boleto' }
const cities = [...new Set(orders.map((o) => o.city))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const fields = { status: (o: Order) => o.status, payment: (o: Order) => o.payment, city: (o: Order) => o.city }
type FacetId = keyof typeof fields

const matches = (o: Order, value: FilterValue, search: string, skip?: FacetId) => {
  const q = search.trim().toLowerCase()
  if (q && !`${o.client} ${o.id}`.toLowerCase().includes(q)) return false
  return (Object.keys(fields) as FacetId[]).every((f) => f === skip || !(value[f]?.length) || value[f].includes(fields[f](o)))
}

type Start = 'none' | 'applied' | 'empty'
const starts: Record<Start, FilterValue> = {
  none: {},
  applied: { status: ['paid'], city: ['São Paulo', 'Curitiba'] },
  empty: { status: ['refunded'], payment: ['pix'] },
}

interface FilterBarDemoProps {
  size: 'sm' | 'md'
  start: Start
  paymentMode: 'multiple' | 'single'
  showSearch: boolean
  showChips: boolean
  showCount: boolean
  disabled: boolean
}

function FilterBarDemo({ size, start, paymentMode, showSearch, showChips, showCount, disabled }: FilterBarDemoProps) {
  const [value, setValue] = useSyncedState<FilterValue>(starts[start])
  const [search, setSearch] = useSyncedState('')
  const results = orders.filter((o) => matches(o, value, search))

  // Counts for each option take the other facets into account (faceted counts).
  const facets = useMemo<FilterFacet[]>(() => {
    const count = (f: FacetId, v: string) => orders.filter((o) => matches(o, value, search, f) && fields[f](o) === v).length
    return [
      { id: 'status', label: 'Status', options: (Object.keys(statusLabel) as Status[]).map((s) => ({ value: s, label: statusLabel[s], count: count('status', s) })) },
      {
        id: 'payment',
        label: 'Pagamento',
        multiple: paymentMode === 'multiple',
        options: (Object.keys(paymentLabel) as Payment[]).map((p) => ({ value: p, label: paymentLabel[p], count: count('payment', p) })),
      },
      { id: 'city', label: 'Cidade', options: cities.map((c) => ({ value: c, label: c, count: count('city', c) })) },
    ]
  }, [value, search, paymentMode])

  return (
    <div className="flex w-[min(640px,100%)] flex-col gap-3">
      <FilterBar
        facets={facets}
        value={value}
        onValueChange={setValue}
        showSearch={showSearch}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Buscar cliente ou pedido"
        resultCount={showCount ? results.length : undefined}
        showChips={showChips}
        size={size}
        disabled={disabled}
      />
      <ul aria-label="Pedidos" className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
        {results.slice(0, 4).map((o) => (
          <li key={o.id} className="flex items-center gap-3 px-3 py-2 text-sm">
            <img src={o.photo} alt="" width={28} height={28} loading="lazy" decoding="async" className="size-7 shrink-0 rounded-full object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-fg">{o.client}</span>
              <span className="block truncate text-xs text-fg-subtle">
                #{o.id} · {o.city} · {paymentLabel[o.payment]}
              </span>
            </span>
            <span className="shrink-0 text-xs text-fg-muted">{statusLabel[o.status]}</span>
            <span className="w-20 shrink-0 text-right text-fg tabular-nums">{brl(o.total)}</span>
          </li>
        ))}
        {results.length === 0 && (
          <li className="px-3 py-6 text-center text-sm text-fg-muted">Nenhum pedido com esses filtros. Remova um filtro ou clique em Limpar filtros.</li>
        )}
        {results.length > 4 && <li className="px-3 py-2 text-xs text-fg-subtle">E mais {results.length - 4} pedidos</li>}
      </ul>
    </div>
  )
}

export const filterBarDefinition = defineComponent<FilterBarDemoProps>({
  id: 'filter-bar',
  name: 'Barra de filtros',
  term: 'Filter bar',
  description:
    'Barra para filtrar listas e tabelas: busca, um botão por critério com quantos resultados cada opção tem, etiquetas do que está aplicado e Limpar filtros.',
  category: 'tables',
  tags: ['filtro', 'filtros', 'facetas', 'busca', 'chips', 'etiquetas', 'tabela', 'lista', 'filter', 'faceted filter', 'filter chips'],
  addedAt: '2026-12-07T15:00:00Z',
  files: [
    { name: 'FilterBar.tsx', path: 'components/filter-bar/FilterBar.tsx' },
    { name: 'floating.ts', path: 'components/_shared/floating.ts' },
    { name: 'focus.ts', path: 'components/_shared/focus.ts' },
  ],
  reference: { label: 'Carbon Design System: padrão de filtros', url: 'https://www.carbondesignsystem.com/building-blocks/core/patterns/filtering' },
  defaultProps: { size: 'md', start: 'applied', paymentMode: 'multiple', showSearch: true, showChips: true, showCount: true, disabled: false },
  controls: {
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md') },
    start: {
      type: 'select',
      label: 'Filtros iniciais',
      options: [
        { value: 'none', label: 'Nenhum' },
        { value: 'applied', label: 'Pagos em São Paulo e Curitiba' },
        { value: 'empty', label: 'Combinação sem resultado' },
      ],
    },
    paymentMode: {
      type: 'segmented',
      label: 'Pagamento',
      options: [
        { value: 'multiple', label: 'Várias opções' },
        { value: 'single', label: 'Uma opção' },
      ],
      description: 'Muda o critério Pagamento para escolher só uma forma',
    },
    showSearch: { type: 'boolean', label: 'Busca por texto' },
    showChips: { type: 'boolean', label: 'Etiquetas dos filtros aplicados' },
    showCount: { type: 'boolean', label: 'Número de resultados' },
    disabled: { type: 'boolean', label: 'Desativada' },
  },
  variants: [
    { name: 'Com filtros aplicados', props: {} },
    { name: 'Compacta', description: 'Para barras de ferramentas e painéis densos', props: { size: 'sm', showChips: false } },
    { name: 'Só critérios', description: 'Sem a busca por texto', props: { showSearch: false, start: 'none' } },
    { name: 'Escolha única', description: 'Pagamento aceita uma forma por vez', props: { paymentMode: 'single', start: 'none' } },
  ],
  states: [
    { name: 'Sem filtros', props: { start: 'none' } },
    { name: 'Sem resultados', props: { start: 'empty' } },
    { name: 'Desativada', props: { disabled: true } },
  ],
  layout: 'center',
  Preview: (props) => <FilterBarDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { FilterBar, type FilterFacet, type FilterValue } from './FilterBar'\n\n` +
    `const facets: FilterFacet[] = [\n` +
    `  { id: 'status', label: 'Status', options: [{ value: 'paid', label: 'Pago', count: 9 }, { value: 'pending', label: 'Pendente', count: 3 }] },\n` +
    `  { id: 'payment', label: 'Pagamento', ${p.paymentMode === 'single' ? 'multiple: false, ' : ''}options: [{ value: 'pix', label: 'Pix' }, { value: 'card', label: 'Cartão' }] },\n` +
    `]\n\n` +
    `const [filtros, setFiltros] = useState<FilterValue>({})\n` +
    `const [busca, setBusca] = useState('')\n\n` +
    jsx(
      'FilterBar',
      {
        facets: raw('facets'),
        value: raw('filtros'),
        onValueChange: raw('setFiltros'),
        showSearch: p.showSearch,
        search: p.showSearch ? raw('busca') : undefined,
        onSearchChange: p.showSearch ? raw('setBusca') : undefined,
        resultCount: p.showCount ? raw('resultados.length') : undefined,
        showChips: p.showChips,
        size: p.size,
        disabled: p.disabled,
      },
      { defaults: { showSearch: true, showChips: true, size: 'md', disabled: false }, multiline: true },
    ),
  a11y: [
    'A barra é um grupo chamado "Filtros". O Tab passa pela busca, por cada botão de critério, por Limpar filtros e pelas etiquetas.',
    'Cada critério é um botão que abre uma lista (listbox). Seta para baixo também abre. Dentro, as setas, Home e End andam pelas opções, e Espaço ou Enter marca e desmarca. Esc fecha e devolve o foco ao botão.',
    'Critérios com muitas opções ganham uma busca própria, que recebe o foco ao abrir com mouse ou teclado. No celular o foco vai para a lista, para o teclado virtual não cobrir as opções.',
    'O leitor de tela anuncia o nome do critério, se a lista aceita várias escolhas e se cada opção está marcada. O número de resultados é anunciado sem interromper (aria-live="polite").',
    'Cada etiqueta tem um botão "Remover filtro Status: Pago". Depois de remover, o foco vai para a etiqueta seguinte, e não se perde.',
    'A lista abre com uma escala curta, que some com movimento reduzido.',
  ],
})
