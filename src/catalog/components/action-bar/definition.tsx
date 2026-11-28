import { useRef } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArchiveIcon, Delete02Icon, Download01Icon, TruckIcon } from '@hugeicons/core-free-icons'
import { defineComponent, useSyncedState } from '../../define'
import { ToastProvider, useToast } from '../toast/Toast'
import { jsx, raw } from '~/lib/code/jsx'
import { ActionBar } from './ActionBar'

interface ActionBarDemoProps {
  initial: number
  total: boolean
  labels: boolean
  escape: boolean
}

type Status = 'Pago' | 'Aguardando' | 'Enviado'

interface Order {
  id: string
  customer: string
  city: string
  total: string
  status: Status
}

const orders: Order[] = [
  { id: '10482', customer: 'Ana Souza', city: 'São Paulo, SP', total: 'R$ 249,90', status: 'Pago' },
  { id: '10481', customer: 'Rafael Lima', city: 'Recife, PE', total: 'R$ 89,00', status: 'Aguardando' },
  { id: '10480', customer: 'Beatriz Santos', city: 'Curitiba, PR', total: 'R$ 1.120,00', status: 'Pago' },
  { id: '10479', customer: 'Carlos Pereira', city: 'Belo Horizonte, MG', total: 'R$ 312,40', status: 'Enviado' },
  { id: '10478', customer: 'Juliana Ribeiro', city: 'Porto Alegre, RS', total: 'R$ 58,90', status: 'Pago' },
  { id: '10477', customer: 'Marcos Oliveira', city: 'Salvador, BA', total: 'R$ 734,15', status: 'Aguardando' },
  { id: '10476', customer: 'Fernanda Costa', city: 'Fortaleza, CE', total: 'R$ 199,00', status: 'Enviado' },
  { id: '10475', customer: 'Pedro Almeida', city: 'Goiânia, GO', total: 'R$ 425,80', status: 'Pago' },
]

const tone: Record<Status, string> = {
  Pago: 'bg-success/14 text-success',
  Aguardando: 'bg-warning/14 text-warning',
  Enviado: 'bg-info/14 text-info',
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

function ActionBarDemo({ initial, total, labels, escape }: ActionBarDemoProps) {
  const { toast } = useToast()
  const [rows, setRows] = useSyncedState<Order[]>(orders)
  const [selected, setSelected] = useSyncedState<string[]>(orders.slice(0, initial).map((o) => o.id))
  const selectAllRef = useRef<HTMLInputElement>(null)
  const all = rows.length > 0 && selected.length === rows.length
  const some = selected.length > 0 && !all

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  // Remove now and offer Undo, instead of asking for confirmation.
  const remove = (done: [string, string]) => {
    const before = rows
    const count = selected.length
    setRows(rows.filter((r) => !selected.includes(r.id)))
    setSelected([])
    toast({ title: plural(count, `pedido ${done[0]}`, `pedidos ${done[1]}`), action: { label: 'Desfazer', onClick: () => setRows(before) } })
  }

  return (
    <div className="mx-auto w-full max-w-4xl overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex items-center gap-3 border-b border-border px-4 py-2.5">
        {/* The label makes a 24 px target around the 16 px box (WCAG 2.5.8). */}
        <label className="-m-1 inline-grid size-6 shrink-0 cursor-pointer place-items-center">
          <input
            ref={(el) => {
              selectAllRef.current = el
              if (el) el.indeterminate = some
            }}
            type="checkbox"
            aria-label="Selecionar todos os pedidos"
            checked={all}
            disabled={rows.length === 0}
            onChange={() => setSelected(all ? [] : rows.map((r) => r.id))}
            className="size-4 shrink-0 cursor-pointer accent-primary"
          />
        </label>
        <span className="text-sm font-semibold text-fg">Pedidos de hoje</span>
        <span className="ml-auto text-xs text-fg-subtle">{plural(rows.length, 'pedido', 'pedidos')}</span>
      </div>
      <div className="relative h-[340px] overflow-y-auto">
        {rows.length === 0 ? (
          <div className="grid h-full place-items-center p-6 text-center">
            <div className="flex max-w-xs flex-col gap-2">
              <p className="text-sm font-medium text-fg">Nenhum pedido nesta lista</p>
              <p className="text-sm text-fg-muted">Os pedidos que chegarem hoje aparecem aqui. Use Desfazer no aviso para trazer de volta os que você removeu.</p>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((r) => {
              const isOn = selected.includes(r.id)
              return (
                <li key={r.id}>
                  <label className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 transition-colors ${isOn ? 'bg-primary/8' : 'hover:bg-muted/40'}`}>
                    <input
                      type="checkbox"
                      checked={isOn}
                      onChange={() => toggle(r.id)}
                      aria-label={`Pedido ${r.id}, ${r.customer}`}
                      className="size-4 shrink-0 cursor-pointer accent-primary"
                    />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium text-fg">{r.customer}</span>
                      <span className="truncate text-xs text-fg-subtle">
                        #{r.id} · {r.city}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-sm text-fg tabular-nums">{r.total}</span>
                      <span className={`inline-flex h-5 items-center rounded-md px-1.5 text-2xs font-medium ${tone[r.status]}`}>{r.status}</span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        )}
        <ActionBar
          placement="sticky"
          count={selected.length}
          total={total ? rows.length : undefined}
          onSelectAll={() => setSelected(rows.map((r) => r.id))}
          onClear={() => setSelected([])}
          escapeToClear={escape}
          showLabels={labels}
          returnFocusRef={selectAllRef}
          actions={[
            {
              id: 'despachar',
              label: 'Despachar',
              icon: <HugeiconsIcon icon={TruckIcon} aria-hidden />,
              // Nothing to do when every selected order has already left.
              disabled: rows.filter((r) => selected.includes(r.id)).every((r) => r.status === 'Enviado'),
              onSelect: () => {
                setRows(rows.map((r) => (selected.includes(r.id) ? { ...r, status: 'Enviado' } : r)))
                toast({ title: plural(selected.length, 'pedido despachado', 'pedidos despachados'), variant: 'success' })
              },
            },
            {
              id: 'exportar',
              label: 'Exportar',
              icon: <HugeiconsIcon icon={Download01Icon} aria-hidden />,
              onSelect: () => toast({ title: `${plural(selected.length, 'pedido exportado', 'pedidos exportados')} para planilha` }),
            },
            { id: 'arquivar', label: 'Arquivar', icon: <HugeiconsIcon icon={ArchiveIcon} aria-hidden />, onSelect: () => remove(['arquivado', 'arquivados']) },
            { id: 'excluir', label: 'Excluir', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, onSelect: () => remove(['excluído', 'excluídos']) },
          ]}
        />
      </div>
    </div>
  )
}

export const actionBarDefinition = defineComponent<ActionBarDemoProps>({
  id: 'action-bar',
  name: 'Barra de ações',
  term: 'Action bar',
  description:
    'Barra flutuante que aparece quando você marca itens em uma lista, com quantos estão selecionados, as ações para todos eles de uma vez e um botão para limpar a seleção, que também sai com Esc.',
  category: 'tables',
  tags: ['seleção', 'ações em lote', 'barra flutuante', 'lista', 'tabela', 'atalho', 'bulk actions', 'toolbar'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'ActionBar.tsx', path: 'components/action-bar/ActionBar.tsx' }],
  reference: { label: 'WAI-ARIA APG: barra de ferramentas (toolbar)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/' },
  defaultProps: { initial: 3, total: true, labels: true, escape: true },
  controls: {
    initial: { type: 'number', label: 'Marcados no início', min: 0, max: 8 },
    total: { type: 'boolean', label: 'Total e Selecionar todos' },
    labels: { type: 'boolean', label: 'Nomes nas ações', description: 'Sem nomes, as ações ficam só com ícones e dicas. Em barras estreitas isso acontece sozinho' },
    escape: { type: 'boolean', label: 'Esc limpa a seleção' },
  },
  variants: [
    { name: 'Pedidos selecionados', props: {} },
    { name: 'Só ícones', props: { labels: false } },
    { name: 'Sem total', props: { total: false } },
  ],
  states: [
    { name: 'Nada selecionado', props: { initial: 0 } },
    { name: 'Um selecionado', props: { initial: 1 } },
    { name: 'Todos selecionados', props: { initial: 8 } },
  ],
  layout: 'fill',
  Preview: (props) => (
    <ToastProvider>
      <ActionBarDemo {...props} />
    </ToastProvider>
  ),
  usage: (p) =>
    `import { HugeiconsIcon } from '@hugeicons/react'\nimport { ArchiveIcon, Delete02Icon } from '@hugeicons/core-free-icons'\nimport { ActionBar } from './ActionBar'\n\n` +
    jsx(
      'ActionBar',
      {
        count: raw('selected.length'),
        total: p.total ? raw('rows.length') : undefined,
        onSelectAll: p.total ? raw('() => setSelected(rows.map((r) => r.id))') : undefined,
        onClear: raw('() => setSelected([])'),
        actions: raw(
          "[\n    { id: 'arquivar', label: 'Arquivar', icon: <HugeiconsIcon icon={ArchiveIcon} aria-hidden />, onSelect: arquivar },\n    { id: 'excluir', label: 'Excluir', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, onSelect: excluir },\n  ]",
        ),
        showLabels: p.labels,
        escapeToClear: p.escape,
      },
      { defaults: { showLabels: true, escapeToClear: true }, multiline: true },
    ),
  a11y: [
    'A barra é uma barra de ferramentas (role="toolbar") com nome: um só ponto de parada no Tab, e ← → Home End andam entre os botões.',
    'A quantidade selecionada é anunciada numa região aria-live, sem tirar o foco de onde a pessoa está.',
    'Esc limpa a seleção (aria-keyshortcuts), a não ser que um menu, uma janela ou um campo de texto tenha usado a tecla antes.',
    'Se a barra some com o foco dentro dela, por exemplo depois de Excluir, o foco volta para onde estava ou para a caixa de selecionar todos.',
    'A entrada e a saída animadas viram só um esmaecer quando o sistema pede movimento reduzido.',
  ],
})
