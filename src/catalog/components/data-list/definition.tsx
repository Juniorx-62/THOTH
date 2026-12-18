import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { DataList, type DataListItem } from './DataList'

interface DataListDemoProps {
  data: 'customer' | 'order'
  orientation: 'horizontal' | 'vertical'
  columns: '1' | '2' | '3'
  copyable: boolean
  badges: boolean
  dividers: boolean
  empty: boolean
  size: 'sm' | 'md'
}

const customer = ({ copyable, badges, empty }: Pick<DataListDemoProps, 'copyable' | 'badges' | 'empty'>): DataListItem[] => [
  { label: 'Nome', value: 'Ana Souza' },
  { label: 'E-mail', value: 'ana.souza@email.com.br', copy: copyable },
  { label: 'CPF', value: '123.456.789-09', copy: copyable, mono: true },
  { label: 'Telefone', value: '(11) 98765-4321', copy: copyable },
  { label: 'Situação', value: 'Ativa', status: badges ? 'success' : undefined },
  { label: 'Plano', value: 'Pro, R$ 49,90 por mês' },
  { label: 'Cliente desde', value: '12/03/2024' },
  { label: 'Empresa', value: empty ? undefined : 'Estúdio Aurora Ltda.', hint: 'Para emitir nota fiscal' },
  { label: 'Observações', value: empty ? '' : 'Prefere contato por WhatsApp.' },
]

const order = ({ copyable, badges, empty }: Pick<DataListDemoProps, 'copyable' | 'badges' | 'empty'>): DataListItem[] => [
  { label: 'Pedido', value: '#10482', copy: copyable ? '10482' : undefined, mono: true },
  { label: 'Situação', value: 'Aguardando envio', status: badges ? 'warning' : undefined },
  { label: 'Pagamento', value: 'Pix', status: badges ? 'success' : undefined },
  { label: 'Valor', value: 'R$ 1.234,56' },
  { label: 'Código de rastreio', value: 'BR123456789BR', copy: copyable, mono: true },
  { label: 'Previsão de entrega', value: '22/11/2026' },
  { label: 'Cidade', value: 'Belo Horizonte, MG' },
  { label: 'Cupom', value: empty ? null : 'BEMVINDO10', mono: !empty },
  { label: 'Nota fiscal', value: empty ? null : 'NF-e 000.482.117' },
]

function DataListDemo({ data, orientation, columns, copyable, badges, dividers, empty, size }: DataListDemoProps) {
  const items = (data === 'order' ? order : customer)({ copyable, badges, empty })
  const title = data === 'order' ? 'Pedido #10482' : 'Dados da cliente'
  const subtitle = data === 'order' ? 'Feito em 15/11/2026, às 14:32' : 'Atualizado há 2 dias'
  return (
    <section aria-label={title} className="mx-auto w-full max-w-3xl rounded-xl border border-border bg-surface">
      <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-border px-4 py-3 sm:px-5">
        <h3 className="text-sm font-semibold text-fg">{title}</h3>
        <span className="text-xs text-fg-subtle">{subtitle}</span>
      </header>
      <DataList
        items={items}
        orientation={orientation}
        columns={Number(columns) as 1 | 2 | 3}
        dividers={dividers}
        size={size}
        className="px-4 sm:px-5"
      />
    </section>
  )
}

export const dataListDefinition = defineComponent<DataListDemoProps>({
  id: 'data-list',
  name: 'Lista de dados',
  term: 'Data list',
  description:
    'Mostra pares de rótulo e valor, como os dados de um cliente ou de um pedido. O rótulo fica ao lado ou acima do valor, em uma a três colunas, com botão de copiar, selo de status e um traço quando o campo está vazio.',
  category: 'tables',
  tags: ['detalhes', 'rótulo e valor', 'ficha', 'copiar', 'status', 'descrição', 'description list', 'key value'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'DataList.tsx', path: 'components/data-list/DataList.tsx' }],
  reference: { label: 'MDN: elemento <dl> (lista de descrição)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dl' },
  defaultProps: { data: 'customer', orientation: 'horizontal', columns: '1', copyable: true, badges: true, dividers: true, empty: true, size: 'md' },
  controls: {
    data: { type: 'segmented', label: 'Exemplo', options: [{ value: 'customer', label: 'Cliente' }, { value: 'order', label: 'Pedido' }] },
    orientation: {
      type: 'segmented',
      label: 'Rótulo',
      options: [
        { value: 'horizontal', label: 'Ao lado' },
        { value: 'vertical', label: 'Acima' },
      ],
      description: 'Ao lado, o rótulo vai para cima do valor quando falta espaço',
    },
    columns: {
      type: 'segmented',
      label: 'Colunas',
      options: [
        { value: '1', label: 'Uma' },
        { value: '2', label: 'Duas' },
        { value: '3', label: 'Três' },
      ],
      description: 'Em espaços estreitos, tudo volta para uma coluna',
    },
    copyable: { type: 'boolean', label: 'Botão de copiar' },
    badges: { type: 'boolean', label: 'Selos de status' },
    dividers: { type: 'boolean', label: 'Linhas entre os itens' },
    empty: { type: 'boolean', label: 'Campos vazios', description: 'Mostra o traço usado quando não há valor' },
    size: { type: 'segmented', label: 'Tamanho', options: [{ value: 'sm', label: 'Pequeno' }, { value: 'md', label: 'Médio' }] },
  },
  variants: [
    { name: 'Ficha do cliente', props: {} },
    { name: 'Pedido em colunas', props: { data: 'order', orientation: 'vertical', columns: '3' } },
    { name: 'Compacta', props: { size: 'sm', dividers: false, copyable: false } },
    { name: 'Tudo preenchido', props: { empty: false } },
  ],
  layout: 'fill',
  Preview: (props) => <DataListDemo {...props} />,
  usage: (p) =>
    `import { DataList, type DataListItem } from './DataList'\n\n` +
    `const items: DataListItem[] = [\n  { label: 'Nome', value: 'Ana Souza' },\n  { label: 'E-mail', value: 'ana.souza@email.com.br', copy: true },\n  { label: 'Situação', value: 'Ativa', status: 'success' },\n  { label: 'Empresa', value: null }, // mostra “–”\n]\n\n` +
    jsx(
      'DataList',
      { items: raw('items'), orientation: p.orientation, columns: Number(p.columns), size: p.size, dividers: p.dividers },
      { defaults: { orientation: 'horizontal', columns: 1, size: 'md', dividers: true } },
    ),
  a11y: [
    'É uma lista de descrição (<dl>): o leitor de tela anuncia cada rótulo junto com o seu valor.',
    'O traço de um campo vazio é escondido dos leitores de tela, que leem “Não informado” no lugar.',
    'O botão de copiar tem nome próprio (“Copiar E-mail”) e confirma em voz alta quando copia, ou diz o que fazer se o navegador bloquear.',
    'O selo de status traz o texto escrito, não só a cor.',
  ],
})
