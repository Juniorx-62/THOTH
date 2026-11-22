import { useId, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, ContrastIcon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Checkbox } from '../../components/checkbox/Checkbox'
import { CompareSlider } from '../../components/compare-slider/CompareSlider'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { StatusBadge, type BadgeTone } from '../../components/badge/StatusBadge'
import { Switch } from '../../components/switch/Switch'
import { RollingNumber, SectionHeading, SectionVariants, brl, cx } from '../sections'

/* Dados de exemplo (fictícios). Ipê é uma marca inventada para a demo. */

/* 1. Us against them: a real table with a switch that hides equal rows */

type Mark = 'yes' | 'no' | 'part'
type Cell = { mark: Mark; note?: string }
const columns = ['Ipê', 'Planilha', 'Sistemas tradicionais'] as const
const rows: Array<{ feature: string; cells: [Cell, Cell, Cell] }> = [
  { feature: 'Emitir nota fiscal', cells: [{ mark: 'yes' }, { mark: 'no' }, { mark: 'yes' }] },
  { feature: 'Cobrar por Pix e boleto', cells: [{ mark: 'yes' }, { mark: 'no' }, { mark: 'part', note: 'Só boleto' }] },
  { feature: 'Conciliação automática do extrato', cells: [{ mark: 'yes' }, { mark: 'no' }, { mark: 'part', note: 'Módulo pago à parte' }] },
  { feature: 'Lembretes de vencimento para clientes', cells: [{ mark: 'yes' }, { mark: 'no' }, { mark: 'no' }] },
  { feature: 'Relatório de caixa em tempo real', cells: [{ mark: 'yes' }, { mark: 'part', note: 'Com fórmulas à mão' }, { mark: 'yes' }] },
  { feature: 'Usar pelo celular', cells: [{ mark: 'yes' }, { mark: 'part', note: 'Difícil de editar' }, { mark: 'no' }] },
  { feature: 'Aprovação de pagamentos por pessoa', cells: [{ mark: 'yes' }, { mark: 'no' }, { mark: 'yes' }] },
  { feature: 'Exportar para o contador', cells: [{ mark: 'yes' }, { mark: 'yes' }, { mark: 'yes' }] },
  { feature: 'Importar planilhas', cells: [{ mark: 'yes' }, { mark: 'yes' }, { mark: 'yes' }] },
  { feature: 'Funciona sem instalar nada', cells: [{ mark: 'yes' }, { mark: 'yes' }, { mark: 'no' }] },
  { feature: 'Suporte por chat em português', cells: [{ mark: 'yes' }, { mark: 'no' }, { mark: 'part', note: 'Só em horário comercial' }] },
]
const markInfo = {
  yes: { icon: Tick02Icon, label: 'Incluído', tone: 'bg-success/14 text-success' },
  part: { icon: ContrastIcon, label: 'Em parte', tone: 'bg-warning/14 text-warning' },
  no: { icon: Cancel01Icon, label: 'Não incluído', tone: 'bg-muted text-fg-subtle' },
}

function MarkCell({ cell }: { cell: Cell }) {
  const m = markInfo[cell.mark]
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className={cx('grid size-6 shrink-0 place-items-center rounded-full', m.tone)}>
        <HugeiconsIcon icon={m.icon} className="size-3.5" strokeWidth={2} aria-hidden />
      </span>
      <span className="sr-only">{m.label}{cell.note ? ':' : ''}</span>
      {cell.note && <span className="text-xs text-fg-muted">{cell.note}</span>}
    </span>
  )
}

export function CompareUsThem() {
  const base = useId()
  const [onlyDiff, setOnlyDiff] = useState(false)
  const equal = (r: (typeof rows)[number]) => r.cells.every((c) => c.mark === r.cells[0].mark)
  const visible = onlyDiff ? rows.filter((r) => !equal(r)) : rows
  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading id={`${base}-title`} eyebrow="Por que o Ipê" title="O que você ganha ao trocar a planilha pelo Ipê" description="Compare recurso por recurso com as alternativas que a maioria das pequenas empresas usa hoje." />
        <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <Switch checked={onlyDiff} onCheckedChange={setOnlyDiff} label="Mostrar só as diferenças" />
          <p aria-live="polite" className="text-xs text-fg-subtle tabular-nums">
            Mostrando {visible.length} de {rows.length} recursos{onlyDiff ? ` · ${rows.length - visible.length} iguais escondidos` : ''}
          </p>
        </div>
        <ul aria-hidden className="flex flex-wrap gap-4 text-xs text-fg-muted">
          {(['yes', 'part', 'no'] as const).map((k) => (
            <li key={k} className="flex items-center gap-1.5">
              <span className={cx('grid size-5 place-items-center rounded-full', markInfo[k].tone)}>
                <HugeiconsIcon icon={markInfo[k].icon} className="size-3" aria-hidden />
              </span>
              {markInfo[k].label}
            </li>
          ))}
        </ul>
        <div role="region" aria-label="Tabela de comparação" tabIndex={0} className="relative min-w-0 max-w-full overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-xl border-collapse text-sm">
            <caption className="sr-only">Recursos do Ipê, da planilha e dos sistemas tradicionais</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="sticky left-0 z-10 bg-background px-4 py-3 text-left text-xs font-medium text-fg-subtle">Recurso</th>
                {columns.map((c, i) => (
                  <th key={c} scope="col" className={cx('px-4 py-3 text-left font-semibold', i === 0 && 'bg-primary/8 text-primary-emphasis')}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.feature} className="border-b border-border last:border-b-0">
                  <th scope="row" className="sticky left-0 z-10 bg-background px-4 py-3 text-left font-medium">{r.feature}</th>
                  {r.cells.map((c, i) => (
                    <td key={i} className={cx('px-4 py-3', i === 0 && 'bg-primary/8')}>
                      <MarkCell cell={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border">
                <th scope="row" className="sticky left-0 z-10 bg-background px-4 py-3 text-left font-medium">Preço por mês</th>
                <td className="bg-primary/8 px-4 py-3 font-semibold tabular-nums">R$ 149</td>
                <td className="px-4 py-3 text-fg-muted">Grátis, mas toma horas</td>
                <td className="px-4 py-3 text-fg-muted tabular-nums">A partir de R$ 390</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  )
}

/* 2. Your stack today: tick the tools you pay for and see the savings */

const tools = [
  { id: 'notas', name: 'Emissor de notas fiscais', detail: 'Até 100 notas por mês', price: 89 },
  { id: 'planilhas', name: 'Planilhas e armazenamento', detail: '100 GB para a equipe', price: 45 },
  { id: 'boleto', name: 'Cobrança por boleto', detail: 'Até 200 boletos por mês', price: 120 },
  { id: 'agenda', name: 'Agenda on-line', detail: 'Para 3 profissionais', price: 59 },
  { id: 'assinatura', name: 'Assinatura digital', detail: 'Contratos ilimitados', price: 79 },
]
const PLAN = 149

export function CompareStack() {
  const base = useId()
  const [picked, setPicked] = useState<string[]>(['notas', 'planilhas', 'boleto'])
  const total = tools.filter((t) => picked.includes(t.id)).reduce((s, t) => s + t.price, 0)
  const saving = total - PLAN
  const max = Math.max(total, PLAN)
  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading id={`${base}-title`} eyebrow="Faça a conta" title="Quanto custa a sua pilha de ferramentas hoje?" description="Marque o que a empresa paga todo mês e compare com um plano só." />
        <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] @3xl:items-start">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Ferramentas que você paga hoje</legend>
            {tools.map((t) => (
              <div key={t.id} className="flex items-start justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3">
                <Checkbox
                  checked={picked.includes(t.id)}
                  onCheckedChange={(v) => setPicked((c) => (v ? [...c, t.id] : c.filter((x) => x !== t.id)))}
                  label={<>{t.name}<span className="sr-only">, {brl(t.price)} por mês</span></>}
                  description={t.detail}
                />
                <span aria-hidden className="shrink-0 text-sm text-fg-muted tabular-nums">{brl(t.price)}/mês</span>
              </div>
            ))}
          </fieldset>
          <div className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-5 @3xl:sticky @3xl:top-6">
            <h3 className="text-base font-medium">A conta do mês</h3>
            <div aria-hidden className="flex flex-col gap-3 text-xs">
              {[
                ['Hoje', total, 'bg-chart-3'],
                ['Plano Ipê completo', PLAN, 'bg-primary'],
              ].map(([label, v, color]) => (
                <div key={label as string} className="flex flex-col gap-1">
                  <span className="flex justify-between gap-2 text-fg-muted"><span>{label}</span><span className="tabular-nums">{brl(v as number)}</span></span>
                  <span className="h-2 overflow-hidden rounded-full bg-muted">
                    <span className={cx('block h-full rounded-full transition-[width] duration-300', color as string)} style={{ width: `${max ? ((v as number) / max) * 100 : 0}%` }} />
                  </span>
                </div>
              ))}
            </div>
            <p className="sr-only" aria-live="polite">
              Hoje: {brl(total)} por mês. {saving > 0 ? `Economia de ${brl(saving)} por mês e ${brl(saving * 12)} por ano.` : 'O plano completo não compensa ainda.'}
            </p>
            {total === 0 ? (
              <p className="text-sm text-fg-muted">Marque as ferramentas que a sua empresa paga hoje para ver a conta.</p>
            ) : saving > 0 ? (
              <div aria-hidden className="flex flex-col gap-1">
                <span className="text-xs text-fg-subtle">Você economiza por mês</span>
                <RollingNumber value={saving} format={brl} className="text-3xl font-semibold text-success" />
                <span className="text-sm text-fg-muted">ou <RollingNumber value={saving * 12} format={brl} /> por ano</span>
              </div>
            ) : (
              <p role="status" className="rounded-lg border border-warning/30 bg-warning/8 p-3 text-sm">
                Com essas ferramentas, o plano completo sairia {brl(-saving)} mais caro. Veja o Plano Essencial, de R$ 59 por mês, com notas fiscais e cobrança por Pix.
              </p>
            )}
            <a href="#" onClick={(e) => e.preventDefault()} className={cx('inline-flex h-control-lg items-center justify-center rounded-lg px-4 text-base font-medium', saving > 0 ? 'bg-primary text-primary-fg hover:bg-primary-hover' : 'border border-border bg-secondary text-secondary-fg')}>
              {saving > 0 ? 'Começar com o plano completo' : 'Ver o Plano Essencial'}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

/* 3. Before and after: a messy spreadsheet against a tidy panel */

type Example = 'cobrancas' | 'estoque' | 'agenda'
const sheets: Record<Example, { head: string[]; rows: string[][]; errors: string[]; notes: string[]; summary: string }> = {
  cobrancas: {
    head: ['Cliente', 'Valor', 'Vence', 'Pago?'],
    rows: [['Mercadinho Bom Preço', '1280', '02/12', 'sim'], ['mercadinho bom preco', 'R$ 1.280,00', '2/12/26', '???'], ['Distribuidora Sul', 'mil e duzentos', '05-12', 'não'], ['Ótica Visão Clara', '#VALOR!', 'ontem', ''], ['TOTAL', '#REF!', '', '']],
    errors: ['#VALOR!', '#REF!', '???'],
    notes: ['Duplicado?', 'Quem pagou isso??'],
    summary: 'Antes: uma planilha de cobranças com cliente repetido, valores escritos de jeitos diferentes e células com erro.',
  },
  estoque: {
    head: ['Produto', 'Qtd', 'Mín.', 'Obs'],
    rows: [['Caneca de cerâmica', '7', '5', ''], ['Mochila de lona', '-2', '3', '??'], ['Relógio de couro', '#DIV/0!', '2', ''], ['caneca ceramica', '4', '', 'repetido?'], ['Óculos de sol', '12', '5', 'contar de novo']],
    errors: ['-2', '#DIV/0!', '??'],
    notes: ['Estoque negativo???', 'Contagem não bateu'],
    summary: 'Antes: uma planilha de estoque com quantidade negativa, produto repetido e uma célula com erro.',
  },
  agenda: {
    head: ['Hora', 'Seg 23/11', 'Ter 24/11', 'Qua 25/11'],
    rows: [['08:00', 'Ana Souza', '', 'Carlos??'], ['09:00', 'Rafael + Beatriz', 'Bia (confirmar)', ''], ['10:00', '', 'Rafael ou Ana?', 'Diego'], ['11:00', 'ver com a Dra.', '', '']],
    errors: ['Rafael + Beatriz', 'Carlos??'],
    notes: ['2 pessoas às 9h!!', 'Ligar para confirmar'],
    summary: 'Antes: uma agenda em planilha com dois pacientes no mesmo horário e nomes sem confirmação.',
  },
}
const panels: Record<Example, { title: string; stats: Array<[string, string]>; items: Array<[string, string, string, BadgeTone]>; summary: string; gains: string[] }> = {
  cobrancas: {
    title: 'Cobranças de dezembro',
    stats: [['A receber', 'R$ 2.180,00'], ['Vencidas', '1'], ['Pagas', 'R$ 1.280,00']],
    items: [['Mercadinho Bom Preço', 'R$ 1.280,00', 'Paga', 'success'], ['Distribuidora Sul', 'R$ 1.200,00', 'Vence 05/12', 'warning'], ['Ótica Visão Clara', 'R$ 980,00', 'Vencida', 'error']],
    summary: 'Depois: um painel com o total a receber, uma cobrança vencida e a situação de cada cliente.',
    gains: ['Cada pagamento é baixado sozinho quando o Pix cai', 'Vencidas aparecem primeiro, com o contato do cliente', 'Fim das fórmulas quebradas e dos clientes repetidos'],
  },
  estoque: {
    title: 'Estoque da loja',
    stats: [['Produtos', '48'], ['Abaixo do mínimo', '2'], ['Esgotados', '1']],
    items: [['Caneca de cerâmica', '11 un.', 'Em dia', 'success'], ['Mochila de lona', '1 un.', 'Repor', 'warning'], ['Relógio de couro', '0 un.', 'Esgotado', 'error']],
    summary: 'Depois: um painel de estoque com dois produtos abaixo do mínimo e um esgotado.',
    gains: ['A venda no balcão baixa o estoque na hora', 'Aviso quando um produto chega ao mínimo', 'Pedido de reposição sugerido sozinho'],
  },
  agenda: {
    title: 'Agenda · Dra. Marina Costa',
    stats: [['Consultas', '9'], ['Confirmadas', '8'], ['Conflitos', '0']],
    items: [['08:00 · Ana Souza', 'Seg 23/11', 'Confirmada', 'success'], ['09:00 · Rafael Lima', 'Seg 23/11', 'Confirmada', 'success'], ['09:30 · Beatriz Alves', 'Seg 23/11', 'Encaixe', 'info']],
    summary: 'Depois: uma agenda sem conflitos, com cada consulta confirmada.',
    gains: ['O sistema não deixa marcar dois pacientes no mesmo horário', 'Lembrete automático pede a confirmação', 'Horário cancelado volta livre para a agenda'],
  },
}

function SheetSide({ id }: { id: Example }) {
  const s = sheets[id]
  return (
    <div className="@container relative size-full overflow-hidden bg-background p-3">
      <p className="sr-only">{s.summary}</p>
      <div aria-hidden className="grid grid-cols-[1.5rem_repeat(4,minmax(0,1fr))] border-t border-l border-border-strong font-mono text-2xs">
        {['', 'A', 'B', 'C', 'D'].map((h) => (
          <span key={h} className="border-r border-b border-border-strong bg-muted px-1 py-1 text-center text-fg-subtle">{h}</span>
        ))}
        {[s.head, ...s.rows].map((r, ri) => (
          <div key={ri} className="contents">
            <span className="border-r border-b border-border-strong bg-muted px-1 py-1.5 text-center text-fg-subtle">{ri + 1}</span>
            {r.map((c, ci) => (
              <span key={ci} className={cx('truncate border-r border-b border-border-strong px-1 py-1.5', ri === 0 && 'font-semibold', s.errors.includes(c) && 'bg-error/14 text-error')}>{c}</span>
            ))}
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-4 flex flex-wrap gap-2">
        {s.notes.map((n, i) => (
          <span key={n} className={cx('rounded-sm border border-warning/40 bg-warning/14 px-2 py-1 text-xs text-fg shadow-sm', i % 2 ? 'rotate-2' : '-rotate-2')}>{n}</span>
        ))}
      </div>
    </div>
  )
}

function PanelSide({ id }: { id: Example }) {
  const p = panels[id]
  return (
    <div className="@container size-full overflow-hidden bg-surface p-3 @md:p-4">
      <p className="sr-only">{p.summary}</p>
      <div aria-hidden className="flex flex-col gap-3">
        <span className="text-sm font-semibold">{p.title}</span>
        <div className="grid grid-cols-3 gap-2">
          {p.stats.map(([k, v]) => (
            <span key={k} className="flex flex-col gap-0.5 rounded-lg border border-border bg-background p-2">
              <span className="text-2xs text-fg-subtle">{k}</span>
              <span className="text-xs font-semibold tabular-nums @md:text-sm">{v}</span>
            </span>
          ))}
        </div>
        <ul className="flex flex-col divide-y divide-border">
          {p.items.map(([a, b, st, tone]) => (
            <li key={a} className="flex items-center gap-2 py-2">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-xs font-medium @md:text-sm">{a}</span>
                <span className="text-2xs text-fg-subtle tabular-nums">{b}</span>
              </span>
              <StatusBadge tone={tone}>{st}</StatusBadge>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function CompareWipe() {
  const base = useId()
  const [ex, setEx] = useState<Example>('cobrancas')
  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading id={`${base}-title`} align="center" eyebrow="Antes e depois" title="Da planilha bagunçada ao painel que se organiza sozinho" description="Arraste o divisor (ou use as setas) para comparar." />
        <SegmentedControl<Example>
          label="Exemplo"
          value={ex}
          onValueChange={setEx}
          options={[{ value: 'cobrancas', label: 'Cobranças' }, { value: 'estoque', label: 'Estoque' }, { value: 'agenda', label: 'Agenda' }]}
          className="self-center"
        />
        <CompareSlider before={<SheetSide id={ex} />} after={<PanelSide id={ex} />} labels={['Antes', 'Depois']} className="aspect-3/4! @xl:aspect-4/3! @3xl:aspect-16/10!" />
        <ul className="grid grid-cols-1 gap-2 @2xl:grid-cols-3">
          {panels[ex].gains.map((g) => (
            <li key={g} className="flex items-start gap-2 rounded-xl border border-border bg-surface p-4 text-sm">
              <HugeiconsIcon icon={Tick02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
              {g}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Comparison sections: us against the alternatives, the cost of today's tools, and a before and after to drag. */
export default function ComparisonSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'tabela', label: 'Nós contra eles', description: 'Tabela de recursos com ícones rotulados, a coluna do Ipê em destaque e um interruptor que esconde as linhas iguais.', Component: CompareUsThem },
        { id: 'pilha', label: 'Sua pilha de hoje', description: 'Marque as ferramentas pagas hoje e veja a economia por mês e por ano contra um plano só.', Component: CompareStack },
        { id: 'antes-depois', label: 'Antes e depois', description: 'Divisor para arrastar entre uma planilha bagunçada e um painel organizado, com três exemplos.', Component: CompareWipe },
      ]}
    />
  )
}
