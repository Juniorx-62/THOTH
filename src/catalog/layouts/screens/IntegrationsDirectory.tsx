import { useEffect, useId, useRef, useState } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import {
  Alert02Icon,
  ArrowDataTransferHorizontalIcon,
  ArrowLeft02Icon,
  ArrowRight02Icon,
  BankIcon,
  Calculator01Icon,
  Calendar03Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  CreditCardIcon,
  CustomerSupportIcon,
  Database01Icon,
  DeliveryTruck01Icon,
  Invoice01Icon,
  Invoice03Icon,
  Key01Icon,
  Link01Icon,
  Mail01Icon,
  Message01Icon,
  PiggyBankIcon,
  Search01Icon,
  ShoppingBag01Icon,
  Store01Icon,
  Table01Icon,
  UserGroupIcon,
  Wallet01Icon,
  WebhookIcon,
} from '@hugeicons/core-free-icons'
import { StatusBadge } from '../../components/badge/StatusBadge'
import { Button } from '../../components/button/Button'
import { CodeBlock, type CodeFile } from '../../components/code-block/CodeBlock'
import { EmptyState } from '../../components/empty-state/EmptyState'
import { Input } from '../../components/input/Input'
import { Progress } from '../../components/progress/Progress'
import { RadioGroup } from '../../components/radio-group/RadioGroup'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Select } from '../../components/select/Select'
import { Tooltip } from '../../components/tooltip/Tooltip'
import { SectionHeading, SectionVariants, cx, int } from '../sections'

/* Dados de exemplo (fictícios): as integrações da Caderneta, um aplicativo de gestão para pequenos negócios. */

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/* ---------------------------------------------------------------------- */
/* 1. Directory: categories in columns, a search over all, one-click connect */
/* ---------------------------------------------------------------------- */

type CategoryId = 'pagamentos' | 'bancos' | 'contabilidade' | 'comunicacao' | 'loja' | 'produtividade'
const categories: Array<{ id: CategoryId; label: string; text: string }> = [
  { id: 'pagamentos', label: 'Pagamentos', text: 'Receba no cartão, no Pix e no boleto.' },
  { id: 'bancos', label: 'Bancos', text: 'Extratos que entram sozinhos.' },
  { id: 'contabilidade', label: 'Contabilidade', text: 'Notas, impostos e o seu contador.' },
  { id: 'comunicacao', label: 'Comunicação', text: 'Mensagens e e-mails para os clientes.' },
  { id: 'loja', label: 'Loja virtual', text: 'Pedidos e estoque da loja na internet.' },
  { id: 'produtividade', label: 'Produtividade', text: 'Planilhas, clientes e agenda.' },
]

interface Integration {
  id: string
  name: string
  text: string
  category: CategoryId
  icon: IconSvgElement
}

const integrations: Integration[] = [
  { id: 'sabia', name: 'Maquininha Sabiá', text: 'As vendas no cartão caem no caixa do dia, já com as taxas descontadas.', category: 'pagamentos', icon: CreditCardIcon },
  { id: 'cobra-ja', name: 'Cobra Já', text: 'Links de pagamento por Pix e cartão para mandar ao cliente.', category: 'pagamentos', icon: Link01Icon },
  { id: 'carne', name: 'Carnê Digital', text: 'Boletos e carnês com aviso automático de vencimento.', category: 'pagamentos', icon: Invoice01Icon },
  { id: 'tucano', name: 'Banco Tucano', text: 'O extrato da conta entra todo dia, sem baixar arquivo.', category: 'bancos', icon: BankIcon },
  { id: 'aroeira', name: 'Cooperativa Aroeira', text: 'Saldo e movimentações da conta na cooperativa, de hora em hora.', category: 'bancos', icon: PiggyBankIcon },
  { id: 'pitanga', name: 'Conta Pitanga', text: 'Conta digital para empresa, com Pix e cartão de débito.', category: 'bancos', icon: Wallet01Icon },
  { id: 'prumo', name: 'Prumo Contábil', text: 'O seu contador recebe as notas e o fechamento do mês.', category: 'contabilidade', icon: Calculator01Icon },
  { id: 'nota-certa', name: 'Nota Certa', text: 'Nota fiscal de produto e de serviço em poucos cliques.', category: 'contabilidade', icon: Invoice03Icon },
  { id: 'jabuti', name: 'ERP Jabuti', text: 'Estoque, compras e financeiro para quem já usa o Jabuti.', category: 'contabilidade', icon: Database01Icon },
  { id: 'recado', name: 'Recado', text: 'Mensagens de cobrança e de confirmação no celular do cliente.', category: 'comunicacao', icon: Message01Icon },
  { id: 'bem-te-vi', name: 'Correio Bem-te-vi', text: 'E-mails de campanha para a sua lista de clientes.', category: 'comunicacao', icon: Mail01Icon },
  { id: 'atende', name: 'Atende Mais', text: 'Atendimento com o histórico de compras de cada cliente.', category: 'comunicacao', icon: CustomerSupportIcon },
  { id: 'vitrine', name: 'Vitrine Online', text: 'Produtos, estoque e pedidos iguais na loja física e na virtual.', category: 'loja', icon: Store01Icon },
  { id: 'frete', name: 'Frete Certo', text: 'Cotação e etiqueta de frete com várias transportadoras.', category: 'loja', icon: DeliveryTruck01Icon },
  { id: 'feira', name: 'Feira Digital', text: 'Venda nos grandes sites de compras e veja os pedidos num lugar só.', category: 'loja', icon: ShoppingBag01Icon },
  { id: 'ipe', name: 'Planilhas Ipê', text: 'Vendas e despesas exportadas para as suas planilhas.', category: 'produtividade', icon: Table01Icon },
  { id: 'ararinha', name: 'CRM Ararinha', text: 'Clientes e negociações ligados às vendas da Caderneta.', category: 'produtividade', icon: UserGroupIcon },
  { id: 'jacaranda', name: 'Agenda Jacarandá', text: 'Horários marcados viram cobranças e lembretes.', category: 'produtividade', icon: Calendar03Icon },
]

type LinkState = 'off' | 'connecting' | 'on'

/** Integrations directory: every integration by category, a search across all of them and one-click connect. */
export function IntegrationsIndex() {
  const base = useId()
  const [query, setQuery] = useState('')
  const [state, setState] = useState<Record<string, LinkState>>({ tucano: 'on', 'nota-certa': 'on' })
  const [undo, setUndo] = useState<string | null>(null)
  const [news, setNews] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const undoTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => {
    const all = timers.current
    return () => {
      all.forEach(clearTimeout)
      clearTimeout(undoTimer.current)
    }
  }, [])

  const q = fold(query.trim())
  const found = q ? integrations.filter((i) => fold(`${i.name} ${i.text} ${categories.find((c) => c.id === i.category)?.label}`).includes(q)) : integrations
  const connected = integrations.filter((i) => state[i.id] === 'on').length

  const connect = (item: Integration) => {
    setState((s) => ({ ...s, [item.id]: 'connecting' }))
    if (undo === item.id) setUndo(null)
    timers.current.set(
      item.id,
      setTimeout(() => {
        setState((s) => ({ ...s, [item.id]: 'on' }))
        setNews(`${item.name} conectada.`)
      }, 600),
    )
  }
  const disconnect = (item: Integration) => {
    setState((s) => ({ ...s, [item.id]: 'off' }))
    setNews(`${item.name} desconectada. Use Desfazer para conectar de novo.`)
    setUndo(item.id)
    clearTimeout(undoTimer.current)
    undoTimer.current = setTimeout(() => setUndo(null), 8000)
  }
  const restore = (item: Integration) => {
    setState((s) => ({ ...s, [item.id]: 'on' }))
    setUndo(null)
    setNews(`${item.name} conectada de novo.`)
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 @3xl:px-8 @5xl:py-16">
        <div className="flex flex-col gap-6 @4xl:flex-row @4xl:items-end @4xl:justify-between">
          <SectionHeading
            id={`${base}-title`}
            eyebrow="Integrações"
            title="A Caderneta conversa com o que você já usa"
            description="Ligue banco, maquininha, contador e loja virtual em um clique. Os dados passam a entrar sozinhos, sem digitar nada duas vezes."
          />
          <form role="search" onSubmit={(e) => e.preventDefault()} className="flex w-full shrink-0 flex-col gap-2 @4xl:w-80">
            <Input
              ref={searchRef}
              type="text"
              inputMode="search"
              enterKeyHint="search"
              aria-label="Buscar integrações"
              placeholder="Buscar por nome ou para que serve"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
              trailing={
                query ? (
                  <Tooltip content="Limpar a busca">
                    <button
                      type="button"
                      aria-label="Limpar a busca"
                      onClick={() => {
                        setQuery('')
                        searchRef.current?.focus()
                      }}
                      className="grid size-6 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />
                    </button>
                  </Tooltip>
                ) : undefined
              }
            />
            <p aria-live="polite" className="text-xs text-fg-subtle tabular-nums">
              {q ? `${found.length} de ${integrations.length} integrações para “${query.trim()}”` : `${integrations.length} integrações · ${connected} ${connected === 1 ? 'conectada' : 'conectadas'}`}
            </p>
          </form>
        </div>

        <p aria-live="polite" className="sr-only">
          {news}
        </p>

        {found.length === 0 ? (
          <EmptyState
            variant="dashed"
            icon={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
            title="Nenhuma integração encontrada"
            description={`Nada parecido com “${query.trim()}”. Tente o tipo de serviço, como banco, frete ou nota fiscal.`}
            actions={
              <>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQuery('')
                    searchRef.current?.focus()
                  }}
                >
                  Limpar a busca
                </Button>
                <a href="#" onClick={(e) => e.preventDefault()} className="text-sm font-medium text-fg-muted underline underline-offset-2 hover:text-fg">
                  Sugerir uma integração
                </a>
              </>
            }
          />
        ) : (
          <div className="flex flex-col gap-10">
            {categories.map((cat) => {
              const items = found.filter((i) => i.category === cat.id)
              if (!items.length) return null
              return (
                <section key={cat.id} aria-labelledby={`${base}-${cat.id}`} className="flex flex-col gap-4">
                  <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 id={`${base}-${cat.id}`} className="text-md font-semibold tracking-tight">
                      {cat.label} <span className="font-mono text-xs font-normal text-fg-subtle tabular-nums">{items.length}</span>
                    </h3>
                    <p className="text-sm text-fg-muted">{cat.text}</p>
                  </header>
                  <ul className="grid gap-3 @2xl:grid-cols-2 @4xl:grid-cols-3">
                    {items.map((item) => {
                      const s = state[item.id] ?? 'off'
                      return (
                        <li key={item.id} className="flex">
                          <article
                            aria-labelledby={`${base}-${item.id}`}
                            className={cx('flex w-full flex-col gap-4 rounded-xl border bg-surface p-4 transition-colors duration-200', s === 'on' ? 'border-success/35' : 'border-border')}
                          >
                            <div className="flex items-start gap-3">
                              <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-background-subtle text-fg">
                                <HugeiconsIcon icon={item.icon} className="size-5" aria-hidden />
                              </span>
                              <div className="flex min-w-0 flex-col gap-0.5">
                                <h4 id={`${base}-${item.id}`} className="text-base font-semibold tracking-tight">
                                  {item.name}
                                </h4>
                                <p className="text-sm text-fg-muted">{item.text}</p>
                              </div>
                            </div>
                            <div className="mt-auto flex min-h-control-sm items-center justify-between gap-2 border-t border-border pt-3">
                              {s === 'on' ? (
                                <StatusBadge tone="success" dot>
                                  Conectado
                                </StatusBadge>
                              ) : undo === item.id ? (
                                <span className="flex items-center gap-1.5 text-xs text-fg-subtle">
                                  Desconectado.
                                  <button type="button" onClick={() => restore(item)} className="rounded-sm font-medium text-fg underline underline-offset-2 hover:text-primary-emphasis focus-visible:outline-2 focus-visible:outline-ring">
                                    Desfazer
                                  </button>
                                </span>
                              ) : (
                                <span className="text-xs text-fg-subtle">{s === 'connecting' ? 'Conectando…' : 'Incluída no plano'}</span>
                              )}
                              <Button
                                size="sm"
                                variant={s === 'on' ? 'ghost' : 'secondary'}
                                loading={s === 'connecting'}
                                aria-label={`${s === 'on' ? 'Desconectar' : 'Conectar'} ${item.name}`}
                                onClick={() => (s === 'on' ? disconnect(item) : connect(item))}
                              >
                                {s === 'on' ? 'Desconectar' : 'Conectar'}
                              </Button>
                            </div>
                          </article>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Field sync: pick a system, match the fields, choose the direction     */
/* ---------------------------------------------------------------------- */

type SystemId = 'ipe' | 'ararinha' | 'jabuti'
type Direction = 'receber' | 'enviar' | 'ambos'
const NONE = 'none'

const ourFields = [
  { id: 'nome', label: 'Nome do cliente' },
  { id: 'email', label: 'E-mail' },
  { id: 'telefone', label: 'Telefone' },
  { id: 'documento', label: 'CPF ou CNPJ' },
  { id: 'cidade', label: 'Cidade' },
  { id: 'valor', label: 'Valor da venda' },
  { id: 'data', label: 'Data da venda' },
  { id: 'obs', label: 'Observações' },
] as const
type FieldId = (typeof ourFields)[number]['id']

interface SyncSystem {
  id: SystemId
  name: string
  short: string
  text: string
  records: number
  /** Their fields, in their order. */
  fields: Array<{ value: string; label: string }>
  /** Our field → their field (or NONE) as suggested on connect. */
  suggested: Record<FieldId, string>
  errors: Array<{ where: string; reason: string }>
}

const systems: SyncSystem[] = [
  {
    id: 'ipe',
    name: 'Planilhas Ipê',
    short: 'Ipê',
    text: 'Planilha de clientes e vendas',
    records: 314,
    fields: [
      { value: 'A', label: 'Cliente (coluna A)' },
      { value: 'B', label: 'E-mail (coluna B)' },
      { value: 'C', label: 'Celular (coluna C)' },
      { value: 'D', label: 'Documento (coluna D)' },
      { value: 'E', label: 'Município (coluna E)' },
      { value: 'F', label: 'Total (coluna F)' },
      { value: 'G', label: 'Data (coluna G)' },
      { value: 'H', label: 'Anotações (coluna H)' },
    ],
    suggested: { nome: 'A', email: 'B', telefone: 'C', documento: 'D', cidade: 'E', valor: 'F', data: 'G', obs: NONE },
    errors: [
      { where: 'Linha 48 · Mariana Rocha', reason: 'O e-mail “mariana.rocha@” está incompleto. Corrija na planilha e sincronize de novo.' },
      { where: 'Linha 203 · Padaria Trigo Bom', reason: 'O CNPJ tem 13 números; falta 1. Confira o documento na planilha.' },
    ],
  },
  {
    id: 'ararinha',
    name: 'CRM Ararinha',
    short: 'Ararinha',
    text: 'Clientes e negociações',
    records: 1208,
    fields: [
      { value: 'contato', label: 'Contato' },
      { value: 'email', label: 'E-mail principal' },
      { value: 'celular', label: 'Telefone celular' },
      { value: 'doc', label: 'CPF/CNPJ' },
      { value: 'cidade', label: 'Cidade' },
      { value: 'valor', label: 'Valor do negócio' },
      { value: 'fechamento', label: 'Data de fechamento' },
      { value: 'notas', label: 'Notas' },
    ],
    suggested: { nome: 'contato', email: 'email', telefone: 'celular', documento: 'doc', cidade: 'cidade', valor: 'valor', data: 'fechamento', obs: NONE },
    errors: [
      { where: 'Contato · Bruno Carvalho', reason: 'O telefone “(11) 9876-543” tem números a menos. Corrija no Ararinha.' },
      { where: 'Negócio · Loja Maré', reason: 'A data de fechamento 31/11/2026 não existe. Escolha outra data no Ararinha.' },
    ],
  },
  {
    id: 'jabuti',
    name: 'ERP Jabuti',
    short: 'Jabuti',
    text: 'Estoque e financeiro',
    records: 846,
    fields: [
      { value: 'razao', label: 'Razão social' },
      { value: 'email', label: 'E-mail de cobrança' },
      { value: 'fone', label: 'Fone' },
      { value: 'doc', label: 'Documento fiscal' },
      { value: 'municipio', label: 'Município' },
      { value: 'total', label: 'Valor total' },
      { value: 'emissao', label: 'Emissão' },
      { value: 'obs', label: 'Observação interna' },
    ],
    suggested: { nome: 'razao', email: 'email', telefone: 'fone', documento: 'doc', cidade: 'municipio', valor: 'total', data: 'emissao', obs: NONE },
    errors: [
      { where: 'Pedido 3381', reason: 'O valor total está vazio. Preencha no Jabuti para o pedido entrar.' },
      { where: 'Cliente · Ótica Visão Clara', reason: 'O CNPJ já pertence a outro cliente na Caderneta. Junte os dois cadastros.' },
    ],
  },
]

const directions: Array<{ value: Direction; label: string; icon: IconSvgElement; text: (s: string) => string }> = [
  { value: 'receber', label: 'Só receber', icon: ArrowLeft02Icon, text: (s) => `Os dados do ${s} entram na Caderneta. O ${s} não é alterado.` },
  { value: 'enviar', label: 'Só enviar', icon: ArrowRight02Icon, text: (s) => `Os dados da Caderneta vão para o ${s}. A Caderneta não é alterada.` },
  { value: 'ambos', label: 'Nos dois sentidos', icon: ArrowDataTransferHorizontalIcon, text: (s) => `O que mudar na Caderneta ou no ${s} muda também do outro lado. Se os dois mudarem, vale a alteração mais recente.` },
]

/** Field sync with another system: choose the system, link each field, pick the direction and sync with progress. */
export function IntegrationsSync() {
  const base = useId()
  const [systemId, setSystemId] = useState<SystemId>('ipe')
  const system = systems.find((s) => s.id === systemId) ?? systems[0]
  const [map, setMap] = useState<Record<FieldId, string>>(systems[0].suggested)
  const [direction, setDirection] = useState<Direction>('receber')
  const [phase, setPhase] = useState<'idle' | 'running' | 'done' | 'cancelled'>('idle')
  const [processed, setProcessed] = useState(0)
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  useEffect(() => () => clearInterval(timer.current), [])

  const running = phase === 'running'
  const dir = directions.find((d) => d.value === direction) ?? directions[0]
  const synced = ourFields.filter((f) => map[f.id] !== NONE).length
  const usedBy = (value: string) => ourFields.filter((f) => map[f.id] === value)
  const duplicates = ourFields.filter((f) => map[f.id] !== NONE && usedBy(map[f.id]).length > 1)
  const blocked = synced === 0 ? 'Escolha pelo menos um campo para sincronizar.' : duplicates.length ? `Dois campos estão ligados ao mesmo campo do ${system.short}. Corrija antes de sincronizar.` : undefined

  const chooseSystem = (id: string) => {
    const next = systems.find((s) => s.id === id) ?? systems[0]
    setSystemId(next.id)
    setMap(next.suggested)
    setPhase('idle')
  }

  const start = () => {
    clearInterval(timer.current)
    setProcessed(0)
    setPhase('running')
    let n = 0
    const step = Math.ceil(system.records / 16)
    timer.current = setInterval(() => {
      n = Math.min(system.records, n + step)
      setProcessed(n)
      if (n >= system.records) {
        clearInterval(timer.current)
        setPhase('done')
      }
    }, 150)
  }
  const cancel = () => {
    clearInterval(timer.current)
    setPhase('cancelled')
  }

  const ok = system.records - system.errors.length

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 @3xl:px-8 @5xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Sincronização"
          title="Seus clientes iguais nos dois sistemas"
          description="Escolha com qual sistema sincronizar, diga qual campo corresponde a qual e em que sentido os dados vão. A Caderneta cuida do resto."
        />

        <RadioGroup
          label="Sincronizar com"
          variant="cards"
          orientation="horizontal"
          value={systemId}
          onValueChange={chooseSystem}
          disabled={running}
          options={systems.map((s) => ({ value: s.id, label: s.name, description: s.text, meta: `${int(s.records)} registros` }))}
        />

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h3 className="text-md font-semibold tracking-tight">Campos</h3>
            <p className="text-sm text-fg-muted">
              Os campos marcados como sugeridos foram ligados pelo nome. Troque o que não bater, ou escolha Não sincronizar.
            </p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <caption className="sr-only">Campos da Caderneta e do {system.name}</caption>
              <thead className="bg-background-subtle text-left text-xs text-fg-subtle">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Na Caderneta
                  </th>
                  <th scope="col" className="w-10 px-1 py-2.5 font-medium">
                    <span className="sr-only">Sentido</span>
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    No {system.name}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ourFields.map((f) => {
                  const value = map[f.id]
                  const suggested = value !== NONE && value === system.suggested[f.id]
                  const clash = value !== NONE && usedBy(value).length > 1
                  const other = clash ? usedBy(value).find((x) => x.id !== f.id) : undefined
                  const errorId = `${base}-${f.id}-err`
                  return (
                    <tr key={f.id} className={cx(value === NONE && 'text-fg-subtle')}>
                      <th scope="row" className={cx('px-4 py-2.5 text-left font-medium', value === NONE ? 'text-fg-subtle' : 'text-fg')}>
                        {f.label}
                      </th>
                      <td className="px-1 py-2.5 text-fg-subtle">
                        <HugeiconsIcon icon={value === NONE ? Cancel01Icon : dir.icon} className={cx('size-4', value !== NONE && 'text-primary-emphasis')} aria-hidden />
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-2">
                          <div className="w-60 max-w-full">
                            <Select
                              size="sm"
                              aria-label={`Campo do ${system.name} para ${f.label}`}
                              aria-describedby={clash ? errorId : undefined}
                              invalid={clash}
                              disabled={running}
                              value={value}
                              onValueChange={(v) => {
                                setMap((m) => ({ ...m, [f.id]: v }))
                                if (phase !== 'running') setPhase('idle')
                              }}
                              options={[...system.fields, { value: NONE, label: 'Não sincronizar' }]}
                            />
                          </div>
                          {suggested && <StatusBadge tone="primary">Sugerido</StatusBadge>}
                        </div>
                        {clash && other && (
                          <p id={errorId} className="mt-1.5 flex items-center gap-1.5 text-xs text-error">
                            <HugeiconsIcon icon={Alert02Icon} className="size-3.5 shrink-0" aria-hidden />
                            Também ligado a {other.label}.
                          </p>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-fg-subtle tabular-nums">
            {synced} de {ourFields.length} campos serão sincronizados.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-md font-semibold tracking-tight">Sentido</h3>
          <SegmentedControl<Direction>
            label="Sentido da sincronização"
            value={direction}
            onValueChange={(d) => {
              setDirection(d)
              setPhase('idle')
            }}
            options={directions.map((d) => ({ value: d.value, label: d.label, icon: <HugeiconsIcon icon={d.icon} aria-hidden />, disabled: running }))}
            className="self-start"
          />
          <p className="text-sm text-fg-muted">{dir.text(system.short)}</p>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Button loading={running} disabledReason={running ? undefined : blocked} onClick={start} leftIcon={<HugeiconsIcon icon={ArrowDataTransferHorizontalIcon} aria-hidden />}>
              {phase === 'done' ? 'Sincronizar de novo' : 'Sincronizar agora'}
            </Button>
            {running && (
              <Button variant="ghost" onClick={cancel}>
                Cancelar
              </Button>
            )}
          </div>

          {running && (
            <div className="flex flex-col gap-1.5">
              <Progress value={processed} max={system.records} label={`Sincronizando com o ${system.name}`} showValue />
              <p className="text-xs text-fg-subtle tabular-nums">
                {int(processed)} de {int(system.records)} registros
              </p>
            </div>
          )}

          <div aria-live="polite" className="flex flex-col gap-3 empty:hidden">
            {phase === 'cancelled' && <p className="text-sm text-fg-muted">Sincronização cancelada. Os registros já sincronizados continuam como estão.</p>}
            {phase === 'done' && (
              <>
                <p className="flex items-start gap-2 text-sm">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                  <span>
                    <strong className="font-semibold tabular-nums">{int(ok)} registros sincronizados</strong>, <span className="text-warning tabular-nums">{system.errors.length} com erro</span>.
                  </span>
                </p>
                <ul aria-label="Registros com erro" className="flex flex-col divide-y divide-border rounded-lg border border-warning/30 bg-warning/6">
                  {system.errors.map((e) => (
                    <li key={e.where} className="flex items-start gap-2.5 px-3 py-2.5">
                      <HugeiconsIcon icon={Alert02Icon} className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-sm font-medium">{e.where}</span>
                        <span className="text-xs text-fg-muted">{e.reason}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. API: examples in three languages and a test request with its answer   */
/* ---------------------------------------------------------------------- */

const examples: CodeFile[] = [
  {
    name: 'cobranca.sh',
    language: 'bash',
    code: `curl -X POST https://api.caderneta.example/v1/cobrancas \\
  -H "Authorization: Bearer chave_de_teste_51Hc9Xq2" \\
  -H "Content-Type: application/json" \\
  -d '{
    "valor": 350.00,
    "vencimento": "2026-11-28",
    "cliente": { "nome": "Ana Souza", "email": "ana.souza@exemplo.com.br" },
    "formas": ["pix", "boleto"]
  }'`,
  },
  {
    name: 'cobranca.js',
    code: `const resposta = await fetch('https://api.caderneta.example/v1/cobrancas', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer chave_de_teste_51Hc9Xq2',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    valor: 350.0,
    vencimento: '2026-11-28',
    cliente: { nome: 'Ana Souza', email: 'ana.souza@exemplo.com.br' },
    formas: ['pix', 'boleto'],
  }),
})

const cobranca = await resposta.json()
console.log(cobranca.id, cobranca.pix.copia_e_cola)`,
  },
  {
    name: 'cobranca.py',
    language: 'text',
    code: `import requests

resposta = requests.post(
    "https://api.caderneta.example/v1/cobrancas",
    headers={"Authorization": "Bearer chave_de_teste_51Hc9Xq2"},
    json={
        "valor": 350.00,
        "vencimento": "2026-11-28",
        "cliente": {"nome": "Ana Souza", "email": "ana.souza@exemplo.com.br"},
        "formas": ["pix", "boleto"],
    },
)

cobranca = resposta.json()
print(cobranca["id"], cobranca["pix"]["copia_e_cola"])`,
  },
]

type Scenario = 'valida' | 'sem-valor'
const timings = [184, 162, 207, 171, 158, 193]

const success = (n: number) => {
  const id = `cob_8Hk2mQ${4 + n}`
  return JSON.stringify(
    {
      id,
      status: 'pendente',
      valor: 350.0,
      vencimento: '2026-11-28',
      cliente: { nome: 'Ana Souza', email: 'ana.souza@exemplo.com.br' },
      formas: ['pix', 'boleto'],
      pix: { copia_e_cola: `00020101021226820014br.exemplo.pix0136${id.toLowerCase()}`, expira_em: '2026-11-28T23:59:59-03:00' },
      boleto: { linha_digitavel: '34191.79001 01043.510047 91020.150008 1 12340000035000' },
      criada_em: '2026-11-21T14:32:08-03:00',
    },
    null,
    2,
  )
}
const failure = JSON.stringify(
  {
    erro: 'dados_invalidos',
    mensagem: 'O campo valor é obrigatório e precisa ser maior que zero.',
    campos: [{ campo: 'valor', problema: 'obrigatorio' }],
  },
  null,
  2,
)

/** Developer section: the same request in cURL, JavaScript and Python, and a test call with the real answer. */
export function IntegrationsApi() {
  const base = useId()
  const [scenario, setScenario] = useState<Scenario>('valida')
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [result, setResult] = useState<{ ok: boolean; body: string; ms: number } | null>(null)
  const sent = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const send = () => {
    setStatus('sending')
    const n = sent.current++
    timer.current = setTimeout(() => {
      const ms = timings[n % timings.length]
      setResult(scenario === 'valida' ? { ok: true, body: success(n), ms } : { ok: false, body: failure, ms: Math.round(ms * 0.6) })
      setStatus('done')
    }, 700)
  }

  const facts = [
    { icon: Key01Icon, title: 'Chave de teste grátis', text: 'Teste à vontade: nada é cobrado de verdade no ambiente de teste.' },
    { icon: WebhookIcon, title: 'Aviso quando pagar', text: 'A Caderneta chama o seu endereço assim que a cobrança é paga.' },
  ]

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 @3xl:px-8 @5xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @5xl:items-start @5xl:py-16">
        <div className="flex min-w-0 flex-col gap-6">
          <SectionHeading
            id={`${base}-title`}
            eyebrow="API para desenvolvedores"
            title="Crie cobranças a partir do seu sistema"
            description="Uma chamada cria a cobrança com Pix e boleto e devolve o código para o cliente pagar. Os exemplos abaixo fazem a mesma coisa em três linguagens."
          />
          <ul className="grid gap-3 @xl:grid-cols-2">
            {facts.map((f) => (
              <li key={f.title} className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-fg-muted">
                  <HugeiconsIcon icon={f.icon} className="size-4" aria-hidden />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm font-semibold">{f.title}</span>
                  <span className="text-sm text-fg-muted">{f.text}</span>
                </span>
              </li>
            ))}
          </ul>
          <CodeBlock files={examples} />
          <p className="text-xs text-fg-subtle">
            Troque a chave de teste pela sua, que fica em Configurações, Integrações, API. O exemplo em Python usa o pacote requests.
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-surface p-5 @5xl:sticky @5xl:top-6">
          <div className="flex flex-col gap-1">
            <h3 className="text-md font-semibold tracking-tight">Teste agora</h3>
            <p className="text-sm text-fg-muted">A requisição vai para o ambiente de teste, com a chave de exemplo.</p>
          </div>
          <p className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-background-subtle px-3 py-2 font-mono text-xs">
            <span className="rounded-sm bg-primary/14 px-1.5 py-0.5 font-semibold text-primary-emphasis">POST</span>
            <span className="min-w-0 truncate text-fg-muted">/v1/cobrancas</span>
          </p>
          <SegmentedControl<Scenario>
            label="O que enviar"
            size="sm"
            value={scenario}
            onValueChange={setScenario}
            options={[
              { value: 'valida', label: 'Cobrança completa' },
              { value: 'sem-valor', label: 'Sem o valor' },
            ]}
            className="self-start"
          />
          <Button loading={status === 'sending'} onClick={send} className="self-start">
            Enviar requisição de teste
          </Button>

          <div aria-live="polite" className="flex flex-col gap-3">
            {result && status === 'done' ? (
              <>
                <p className="flex flex-wrap items-center gap-2 text-sm">
                  <StatusBadge tone={result.ok ? 'success' : 'error'} dot>
                    {result.ok ? '201 Created' : '422 Unprocessable Entity'}
                  </StatusBadge>
                  <span className="text-fg-muted tabular-nums">em {result.ms} ms</span>
                  <span className="sr-only">{result.ok ? 'A cobrança foi criada.' : 'A cobrança não foi criada: falta o valor.'}</span>
                </p>
                <CodeBlock files={[{ name: 'resposta.json', code: result.body }]} title="Resposta" maxHeight={360} />
              </>
            ) : (
              <p className="rounded-lg border border-dashed border-border-strong px-4 py-8 text-center text-sm text-fg-subtle">
                {status === 'sending' ? 'Enviando a requisição…' : 'A resposta aparece aqui, com o código de situação e o tempo.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Integrations in three variations: a searchable directory by category with
 * one-click connect, a field-by-field sync with another system, and the API
 * with examples in three languages and a test request.
 */
export default function IntegrationsDirectoryLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'diretorio', label: 'Diretório e busca', description: 'Integrações por categoria com uma busca que filtra todas; Conectar mostra o carregamento e passa a Conectado.', Component: IntegrationsIndex },
        { id: 'sincronizar', label: 'Sincronizar campos', description: 'Escolha o sistema, ligue cada campo ao do outro lado, escolha o sentido e sincronize com progresso e resumo.', Component: IntegrationsSync },
        { id: 'api', label: 'API', description: 'A mesma cobrança em cURL, JavaScript e Python, e uma requisição de teste que mostra a resposta e o tempo.', Component: IntegrationsApi },
      ]}
    />
  )
}
