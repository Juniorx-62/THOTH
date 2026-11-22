import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import {
  Alert02Icon,
  ArrowDown01Icon,
  Calendar03Icon,
  ChartLineData01Icon,
  CheckmarkCircle02Icon,
  CreditCardIcon,
  CustomerSupportIcon,
  Invoice01Icon,
  Mail01Icon,
  MedicalFileIcon,
  MoneyReceive01Icon,
  Notification03Icon,
  Package01Icon,
  QrCodeIcon,
  RefreshIcon,
  StarIcon,
  Tag01Icon,
  Tick02Icon,
  Wallet01Icon,
} from '@hugeicons/core-free-icons'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'
import { Avatar } from '../../components/avatar/Avatar'
import { StatusBadge, type BadgeTone } from '../../components/badge/StatusBadge'
import { Button } from '../../components/button/Button'
import { CopyButton } from '../../components/button/CopyButton'
import { Rating } from '../../components/rating/Rating'
import { Slider } from '../../components/slider/Slider'
import { Switch } from '../../components/switch/Switch'
import { PauseButton, ProgressLine, SectionHeading, SectionVariants, brl, cx, useAutoplay } from '../sections'

/* Dados de exemplo (fictícios). O "hoje" da demo é sábado, 21/11/2026; nada usa new Date() na renderização. */

/** R$ 3.000 (whole reais, for limits and round prices). */
const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 0 })
const brlWhole = (n: number) => reais.format(n)

/** The quiet window chrome around every product preview: a title bar and the content. */
function AppPreview({ title, meta, children, className }: { title: string; meta?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cx('@container flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm', className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border bg-background-subtle px-4 py-2.5">
        <span className="flex min-w-0 items-center gap-2 text-xs font-medium text-fg-muted">
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-primary" />
          <span className="truncate">{title}</span>
        </span>
        {meta && <span className="shrink-0 text-2xs text-fg-subtle tabular-nums">{meta}</span>}
      </div>
      <div className="flex flex-col gap-3 p-4">{children}</div>
    </div>
  )
}

/* ---------------------------------------------------------------------- */
/* 1. Auto tabs: four tabs of a clinic system that move on by themselves    */
/* ---------------------------------------------------------------------- */

type ClinicTabId = 'agenda' | 'prontuario' | 'cobranca' | 'lembretes'

const clinicTabs: Array<{ id: ClinicTabId; label: string; hint: string; icon: IconSvgElement; title: string; text: string; benefits: string[] }> = [
  {
    id: 'agenda',
    label: 'Agenda',
    hint: 'Horários de toda a equipe',
    icon: Calendar03Icon,
    title: 'A agenda da clínica inteira numa tela só',
    text: 'Cada profissional vê os próprios horários, e a recepção encaixa pacientes sem precisar ligar para ninguém.',
    benefits: ['Encaixes e retornos em dois cliques', 'Agenda por sala, profissional ou especialidade', 'Pacientes marcam pela internet a qualquer hora'],
  },
  {
    id: 'prontuario',
    label: 'Prontuário',
    hint: 'Histórico de cada paciente',
    icon: MedicalFileIcon,
    title: 'O histórico do paciente aberto antes de ele sentar',
    text: 'Queixas, exames, alergias e receitas ficam no mesmo lugar, com modelos prontos para cada especialidade.',
    benefits: ['Modelos de consulta por especialidade', 'Alergias em destaque em toda consulta', 'Receita impressa ou enviada por mensagem'],
  },
  {
    id: 'cobranca',
    label: 'Cobrança',
    hint: 'Pix, cartão e convênio',
    icon: MoneyReceive01Icon,
    title: 'O caixa do mês fechado sem planilha',
    text: 'Cada consulta vira uma cobrança sozinha, e o pagamento por Pix aparece conciliado na mesma hora.',
    benefits: ['Pix e cartão no balcão ou por link', 'Repasse dos profissionais calculado sozinho', 'Guias de convênio sem digitar tudo de novo'],
  },
  {
    id: 'lembretes',
    label: 'Lembretes',
    hint: 'Menos faltas na agenda',
    icon: Notification03Icon,
    title: 'Menos faltas, com lembretes que o paciente responde',
    text: 'Um dia antes, o paciente recebe uma mensagem e confirma ou remarca com uma resposta só.',
    benefits: ['Confirmação com uma resposta só', 'Horário cancelado volta livre para a agenda', 'Mensagens com o nome e o endereço da clínica'],
  },
]

const agendaSlots: Array<{ time: string; patient?: string; kind?: string; status?: string; tone?: BadgeTone }> = [
  { time: '08:00', patient: 'Ana Souza', kind: 'Consulta de rotina', status: 'Confirmada', tone: 'success' },
  { time: '08:30' },
  { time: '09:00', patient: 'Rafael Lima', kind: 'Retorno', status: 'Aguardando', tone: 'warning' },
  { time: '09:30', patient: 'Beatriz Alves', kind: 'Primeira consulta', status: 'Confirmada', tone: 'success' },
  { time: '10:00', patient: 'Carlos Pereira', kind: 'Encaixe', status: 'Na recepção', tone: 'info' },
]

function AgendaPreview() {
  return (
    <AppPreview title="Agenda · Dra. Marina Costa" meta="Seg, 23/11">
      <ol className="flex flex-col gap-1.5">
        {agendaSlots.map((s) => (
          <li
            key={s.time}
            className={cx(
              'flex min-h-12 items-center gap-3 rounded-lg px-3 py-2',
              s.patient ? 'border border-border bg-background' : 'border border-dashed border-border-strong',
            )}
          >
            <span className="w-10 shrink-0 font-mono text-xs text-fg-subtle tabular-nums">{s.time}</span>
            {s.patient ? (
              <>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-medium break-words">{s.patient}</span>
                  <span className="text-xs text-fg-subtle">{s.kind}</span>
                </span>
                {s.status && (
                  <StatusBadge tone={s.tone} dot>
                    {s.status}
                  </StatusBadge>
                )}
              </>
            ) : (
              <span className="text-sm text-fg-muted">Horário livre para encaixe</span>
            )}
          </li>
        ))}
      </ol>
    </AppPreview>
  )
}

const recordFields: Array<{ label: string; value: string; wide?: boolean }> = [
  { label: 'Queixa principal', value: 'Dor de cabeça há 3 dias, pior no fim da tarde.', wide: true },
  { label: 'Pressão arterial', value: '12 por 8' },
  { label: 'Peso', value: '64 kg' },
  { label: 'Conduta', value: 'Paracetamol 750 mg de 8 em 8 horas, por 3 dias. Retorno em 15 dias.', wide: true },
]

function RecordPreview() {
  return (
    <AppPreview title="Prontuário" meta="Consulta de 23/11">
      <div className="flex items-center gap-3">
        <Avatar name="Carla Mendes" src="/fotos/pessoas/carla.webp" size="md" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium">Carla Mendes</span>
          <span className="text-xs text-fg-subtle">34 anos · particular · última consulta em 12/08/2026</span>
        </span>
      </div>
      <p className="flex items-center gap-2 rounded-md border border-error/30 bg-error/8 px-2.5 py-1.5 text-xs font-medium text-error">
        <HugeiconsIcon icon={Alert02Icon} className="size-3.5 shrink-0" aria-hidden />
        Alergia a dipirona
      </p>
      <dl className="grid gap-2 @md:grid-cols-2">
        {recordFields.map((f) => (
          <div key={f.label} className={cx('flex flex-col gap-0.5 rounded-md border border-border bg-background px-2.5 py-2', f.wide && '@md:col-span-2')}>
            <dt className="text-2xs text-fg-subtle">{f.label}</dt>
            <dd className="text-sm">{f.value}</dd>
          </div>
        ))}
      </dl>
    </AppPreview>
  )
}

const clinicCharges: Array<{ who: string; what: string; value: number; status: string; tone: BadgeTone }> = [
  { who: 'Ana Souza', what: 'Consulta de rotina', value: 250, status: 'Pago no Pix', tone: 'success' },
  { who: 'Rafael Lima', what: 'Retorno', value: 150, status: 'Pendente', tone: 'warning' },
  { who: 'Beatriz Alves', what: 'Primeira consulta', value: 320, status: 'Pago no cartão', tone: 'success' },
  { who: 'Carlos Pereira', what: 'Exame de rotina', value: 380, status: 'Guia do convênio', tone: 'info' },
]

function ChargesPreview() {
  return (
    <AppPreview title="Cobranças de hoje" meta="23/11">
      <dl className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-background p-2.5">
          <dt className="text-2xs text-fg-subtle">Recebido em novembro</dt>
          <dd className="text-sm font-semibold tabular-nums">{brl(18420)}</dd>
        </div>
        <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-background p-2.5">
          <dt className="text-2xs text-fg-subtle">A receber</dt>
          <dd className="text-sm font-semibold tabular-nums">{brl(2140)}</dd>
        </div>
      </dl>
      <ul className="flex flex-col divide-y divide-border">
        {clinicCharges.map((c) => (
          <li key={c.who} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium">{c.who}</span>
              <span className="truncate text-xs text-fg-subtle">{c.what}</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="text-sm tabular-nums">{brl(c.value)}</span>
              <StatusBadge tone={c.tone}>{c.status}</StatusBadge>
            </span>
          </li>
        ))}
      </ul>
    </AppPreview>
  )
}

function RemindersPreview() {
  return (
    <AppPreview title="Lembretes" meta="24 horas antes">
      <div className="flex flex-col gap-2">
        <p className="max-w-sm self-start rounded-xl rounded-bl-sm border border-border bg-background px-3 py-2 text-sm">
          Olá, Ana! Sua consulta com a Dra. Marina Costa é amanhã, segunda, 23/11, às 8h. Responda 1 para confirmar ou 2 para remarcar.
          <span className="mt-1 block text-2xs text-fg-subtle">Clínica Sálvia · domingo, 22/11, às 8h</span>
        </p>
        <p className="self-end rounded-xl rounded-br-sm bg-primary px-3 py-2 text-sm text-primary-fg">
          1<span className="ml-2 text-2xs opacity-80">Ana · 8h12</span>
        </p>
        <p className="flex items-center gap-1.5 self-center text-xs font-medium text-success">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5" aria-hidden />
          Consulta confirmada na agenda
        </p>
      </div>
      <dl className="grid grid-cols-3 gap-2 border-t border-border pt-3">
        {[
          ['Enviados na semana', '186'],
          ['Confirmados', '92%'],
          ['Faltas em novembro', '3%'],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col gap-0.5">
            <dt className="text-2xs text-fg-subtle">{k}</dt>
            <dd className="text-sm font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </AppPreview>
  )
}

const clinicPreviews: Record<ClinicTabId, () => ReactNode> = {
  agenda: AgendaPreview,
  prontuario: RecordPreview,
  cobranca: ChargesPreview,
  lembretes: RemindersPreview,
}

/** Four tabs that move on every 6 s with a time bar; the pointer or focus inside pauses, a click takes over. */
export function FeaturesAutoTabs() {
  const base = useId()
  const [manual, setManual] = useState(false)
  const [held, setHeld] = useState(false)
  const { ref, index, setIndex, progress, reduce } = useAutoplay<HTMLElement>(clinicTabs.length, { interval: 6000, paused: manual || held })
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const row = useRef<HTMLDivElement>(null)
  const tab = clinicTabs[index]
  const Preview = clinicPreviews[tab.id]

  // On narrow screens the tab row scrolls: keep the active tab in view, moving only the row (never the page).
  useEffect(() => {
    const list = row.current
    const el = tabs.current[index]
    if (!list || !el || list.scrollWidth <= list.clientWidth) return
    const start = el.offsetLeft
    const end = start + el.offsetWidth
    const behavior = reduce ? 'auto' : 'smooth'
    if (start < list.scrollLeft) list.scrollTo({ left: start - 16, behavior })
    else if (end > list.scrollLeft + list.clientWidth) list.scrollTo({ left: end - list.clientWidth + 16, behavior })
  }, [index, reduce])

  const choose = (i: number) => {
    setIndex(i)
    setManual(true)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = clinicTabs.length - 1
    const next = e.key === 'ArrowRight' ? (i === last ? 0 : i + 1) : e.key === 'ArrowLeft' ? (i === 0 ? last : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1
    if (next < 0) return
    e.preventDefault()
    choose(next)
    tabs.current[next]?.focus()
  }

  const status = reduce
    ? 'Escolha uma aba para ver cada recurso.'
    : manual
      ? 'Você escolheu uma aba. O passeio automático parou.'
      : held
        ? 'Pausado enquanto você lê.'
        : 'As abas avançam sozinhas a cada 6 s.'

  // The pointer or the focus on the tabs or the panel holds the tour; the pause button sits outside,
  // so "Retomar o movimento" starts it again right away.
  const hold = {
    onPointerEnter: () => setHeld(true),
    onPointerLeave: () => setHeld(false),
    onFocus: () => setHeld(true),
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false)
    },
  }

  return (
    <section ref={ref} aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Sálvia para clínicas"
          title="Da marcação ao pagamento, a clínica inteira num sistema só"
          description="Agenda, prontuário, cobrança e lembretes trabalham juntos. A recepção para de copiar dados de um lugar para outro, e você fecha o mês sem planilha."
        />

        <div className="flex flex-col gap-2">
          <div
            ref={row}
            role="tablist"
            aria-label="Recursos do Sálvia"
            {...hold}
            className="relative -mx-4 flex gap-2 overflow-x-auto px-4 py-1 scrollbar-none @3xl:mx-0 @3xl:grid @3xl:grid-cols-4 @3xl:overflow-visible @3xl:px-0"
          >
            {clinicTabs.map((t, i) => {
              const selected = i === index
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabs.current[i] = el
                  }}
                  type="button"
                  role="tab"
                  id={`${base}-tab-${t.id}`}
                  aria-selected={selected}
                  aria-controls={`${base}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => choose(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={cx(
                    'relative flex h-control-lg shrink-0 items-center overflow-hidden rounded-lg border px-3 text-left transition-colors duration-150 @3xl:h-auto @3xl:flex-col @3xl:items-start @3xl:gap-1 @3xl:px-4 @3xl:py-3',
                    selected ? 'border-border-strong bg-surface-elevated text-fg shadow-xs' : 'border-border text-fg-muted hover:bg-muted hover:text-fg',
                  )}
                >
                  <span className="flex items-center gap-2 text-sm font-medium whitespace-nowrap">
                    <HugeiconsIcon icon={t.icon} className={cx('size-4', selected && 'text-primary-emphasis')} aria-hidden />
                    {t.label}
                  </span>
                  <span className="hidden text-xs text-fg-subtle @3xl:block">{t.hint}</span>
                  {selected && !manual && !reduce && <ProgressLine progress={progress} className="absolute inset-x-0 bottom-0 rounded-none" />}
                </button>
              )
            })}
          </div>
          <div className="flex min-h-control-sm items-center justify-between gap-2">
            <p className="text-xs text-fg-subtle">{status}</p>
            <PauseButton
              paused={manual}
              onPausedChange={(p) => {
                setManual(p)
                if (!p) setIndex(index)
              }}
            />
          </div>
        </div>

        <div
          id={`${base}-panel`}
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={`${base}-tab-${tab.id}`}
          {...hold}
          className="rounded-2xl border border-border bg-background-subtle p-4 @3xl:p-6 @4xl:min-h-96"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 gap-6 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @4xl:items-center @4xl:gap-10"
            >
              <div className="flex flex-col gap-4 @4xl:py-2">
                <h3 className="text-lg font-semibold tracking-tight text-balance @4xl:text-xl">{tab.title}</h3>
                <p className="text-sm text-fg-muted @3xl:text-base">{tab.text}</p>
                <ul className="flex flex-col gap-2.5">
                  {tab.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-sm">
                      <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
              <Preview />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Accordion with preview: one feature open, its screen beside the list  */
/* ---------------------------------------------------------------------- */

type StoreFeatureId = 'estoque' | 'nota' | 'caixa' | 'fidelidade' | 'relatorios'

const storeFeatures: Array<{ id: StoreFeatureId; icon: IconSvgElement; title: string; text: string }> = [
  {
    id: 'estoque',
    icon: Package01Icon,
    title: 'Um estoque só para a loja e o site',
    text: 'Vendeu no balcão, baixou no site na mesma hora. Ninguém compra pela internet o que já acabou na prateleira.',
  },
  {
    id: 'nota',
    icon: Invoice01Icon,
    title: 'Nota fiscal em um clique',
    text: 'A nota sai junto com a venda, com os impostos já calculados, e o cliente recebe a cópia por e-mail.',
  },
  {
    id: 'caixa',
    icon: Wallet01Icon,
    title: 'Caixa fechado em cinco minutos',
    text: 'Dinheiro, Pix e cartão somados por turno. Se faltar ou sobrar dinheiro na gaveta, você vê antes de ir embora.',
  },
  {
    id: 'fidelidade',
    icon: StarIcon,
    title: 'Clientes que voltam',
    text: 'Cartão fidelidade sem papel: a cada 10 compras, o cliente ganha o desconto que você escolher.',
  },
  {
    id: 'relatorios',
    icon: ChartLineData01Icon,
    title: 'Relatórios que cabem no celular',
    text: 'O que mais vende, em que dia e em que horário, num resumo que chega toda segunda de manhã.',
  },
]

const stockItems = [
  { name: 'Caneca de cerâmica', src: '/fotos/produtos/caneca-p.webp', store: 7, site: 7 },
  { name: 'Mochila de lona cinza', src: '/fotos/produtos/mochila-p.webp', store: 3, site: 3 },
  { name: 'Relógio com pulseira de couro', src: '/fotos/produtos/relogio-p.webp', store: 0, site: 0 },
  { name: 'Óculos de sol dourado', src: '/fotos/produtos/oculos-de-sol-p.webp', store: 12, site: 12 },
]

function StockPreview() {
  return (
    <AppPreview title="Balcão · Estoque" meta="Atualizado agora">
      <p className="flex items-center gap-2 rounded-md bg-primary/8 px-2.5 py-1.5 text-xs text-fg-muted">
        <HugeiconsIcon icon={RefreshIcon} className="size-3.5 shrink-0 text-primary-emphasis" aria-hidden />1 caneca vendida no balcão às 14:32. O site já mostra 7.
      </p>
      <ul className="flex flex-col divide-y divide-border">
        {stockItems.map((p) => (
          <li key={p.name} className="flex items-center gap-3 py-2">
            <img src={p.src} width={40} height={40} alt="" loading="lazy" decoding="async" className="size-10 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
            <span className="min-w-0 flex-1 text-sm font-medium">{p.name}</span>
            {p.store === 0 ? (
              <StatusBadge tone="error">Esgotado</StatusBadge>
            ) : (
              <span className="flex shrink-0 items-center gap-3 text-xs text-fg-muted tabular-nums">
                <span>Loja {p.store}</span>
                <span>Site {p.site}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </AppPreview>
  )
}

function InvoicePreview() {
  return (
    <AppPreview title="Balcão · Nota fiscal" meta="21/11/2026 · 10:14">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold tabular-nums">NF-e nº 000.482</span>
        <StatusBadge tone="success" icon={<HugeiconsIcon icon={Tick02Icon} aria-hidden />}>
          Autorizada
        </StatusBadge>
      </div>
      <p className="text-xs text-fg-subtle">Cliente: Juliana Ribeiro</p>
      <dl className="flex flex-col gap-1.5 border-y border-border py-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-fg-muted">2 × Caneca de cerâmica</dt>
          <dd className="tabular-nums">{brl(99.8)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-fg-muted">1 × Óculos de sol dourado</dt>
          <dd className="tabular-nums">{brl(189)}</dd>
        </div>
        <div className="flex justify-between gap-3 font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{brl(288.8)}</dd>
        </div>
      </dl>
      <p className="text-xs text-fg-subtle">Impostos aproximados: {brl(41.3)} (14,3%)</p>
      <p className="flex items-center gap-1.5 text-xs text-fg-muted">
        <HugeiconsIcon icon={Mail01Icon} className="size-3.5 shrink-0" aria-hidden />
        <span className="min-w-0 break-all">Cópia enviada para juliana.ribeiro@exemplo.com.br</span>
      </p>
    </AppPreview>
  )
}

function CashPreview() {
  return (
    <AppPreview title="Balcão · Fechamento de caixa" meta="Turno da manhã">
      <div className="flex items-center gap-2">
        <Avatar name="Camila Rocha" src="/fotos/pessoas/camila.webp" size="sm" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">Camila Rocha</span>
          <span className="text-xs text-fg-subtle">Caixa 1 · sábado, 21/11</span>
        </span>
      </div>
      <dl className="flex flex-col gap-1.5 text-sm">
        {[
          ['Dinheiro', 640],
          ['Pix', 1980.5],
          ['Cartão', 2310],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="text-fg-muted">{k}</dt>
            <dd className="tabular-nums">{brl(v as number)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-3 border-t border-border pt-1.5 font-semibold">
          <dt>Total do turno</dt>
          <dd className="tabular-nums">{brl(4930.5)}</dd>
        </div>
      </dl>
      <p className="flex items-start gap-2 rounded-md border border-warning/30 bg-warning/8 px-2.5 py-2 text-xs">
        <HugeiconsIcon icon={Alert02Icon} className="mt-px size-3.5 shrink-0 text-warning" aria-hidden />
        <span>
          Contado na gaveta: <strong className="tabular-nums">{brl(630)}</strong>. Faltam <strong className="tabular-nums">{brl(10)}</strong>: anote o motivo antes de fechar.
        </span>
      </p>
    </AppPreview>
  )
}

function LoyaltyPreview() {
  const stamps = 7
  return (
    <AppPreview title="Balcão · Fidelidade" meta="Cliente desde 03/2025">
      <div className="flex items-center gap-3">
        <Avatar name="Lucas Martins" src="/fotos/pessoas/lucas.webp" size="md" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">Lucas Martins</span>
          <span className="text-xs text-fg-subtle">Última compra em 18/11, de {brl(84.9)}</span>
        </span>
      </div>
      <div role="img" aria-label={`${stamps} de 10 compras no cartão fidelidade`} className="grid grid-cols-5 gap-2">
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className={cx(
              'grid aspect-square place-items-center rounded-full border',
              i < stamps ? 'border-primary/50 bg-primary/14 text-primary-emphasis' : 'border-dashed border-border-strong text-fg-subtle',
            )}
          >
            {i < stamps ? <HugeiconsIcon icon={Tick02Icon} className="size-4" aria-hidden /> : <span className="text-2xs tabular-nums">{i + 1}</span>}
          </span>
        ))}
      </div>
      <p className="text-sm">
        Faltam <strong className="font-semibold">3 compras</strong> para o Lucas ganhar 15% de desconto.
      </p>
    </AppPreview>
  )
}

const weekSales = [
  { day: 'Seg', value: 2140 },
  { day: 'Ter', value: 1890 },
  { day: 'Qua', value: 2460 },
  { day: 'Qui', value: 2980 },
  { day: 'Sex', value: 3720 },
  { day: 'Sáb', value: 4310 },
  { day: 'Dom', value: 1260 },
]

function ReportPreview() {
  const max = Math.max(...weekSales.map((d) => d.value))
  const total = weekSales.reduce((s, d) => s + d.value, 0)
  return (
    <AppPreview title="Balcão · Resumo da semana" meta="09/11 a 15/11">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs text-fg-subtle">Vendas na semana</span>
        <span className="text-md font-semibold tabular-nums">{brlWhole(total)}</span>
      </div>
      <ul className="flex flex-col gap-1.5">
        {weekSales.map((d) => (
          <li key={d.day} className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-2 text-xs">
            <span className="text-fg-muted">{d.day}</span>
            <span className="h-2 overflow-hidden rounded-full bg-muted">
              <span className={cx('block h-full rounded-full', d.value === max ? 'bg-primary' : 'bg-chart-2')} style={{ width: `${(d.value / max) * 100}%` }} />
            </span>
            <span className="w-16 text-right tabular-nums">{brlWhole(d.value)}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-fg-muted">Sábado foi o dia mais forte: 23% das vendas da semana.</p>
    </AppPreview>
  )
}

const storePreviews: Record<StoreFeatureId, () => ReactNode> = {
  estoque: StockPreview,
  nota: InvoicePreview,
  caixa: CashPreview,
  fidelidade: LoyaltyPreview,
  relatorios: ReportPreview,
}

/**
 * A disclosure panel that animates its height. Closed, it is inert at once and
 * hidden after the animation, so it leaves the tab order and the screen reader.
 */
function Collapse({ id, labelledBy, open, children }: { id: string; labelledBy: string; open: boolean; children: ReactNode }) {
  const reduce = useReducedMotionConfig() ?? false
  const [shown, setShown] = useState(open)
  if (open && !shown) setShown(true)
  return (
    <motion.div
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      hidden={reduce ? !open : !shown}
      inert={!open || undefined}
      initial={false}
      animate={open ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
      transition={reduce ? { duration: 0 } : { duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
      onAnimationComplete={() => {
        if (!open) setShown(false)
      }}
      className="overflow-hidden"
    >
      {children}
    </motion.div>
  )
}

/** Five features, one open at a time; from 768 px its preview sits beside the list, below that inside the open item. */
export function FeaturesAccordion() {
  const base = useId()
  const [open, setOpen] = useState<StoreFeatureId>('estoque')
  const buttons = useRef<Array<HTMLButtonElement | null>>([])
  const Current = storePreviews[open]

  // Up and Down move between the headers; Home and End jump to the ends (WAI-ARIA accordion).
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = storeFeatures.length - 1
    const next = e.key === 'ArrowDown' ? (i === last ? 0 : i + 1) : e.key === 'ArrowUp' ? (i === 0 ? last : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1
    if (next < 0) return
    e.preventDefault()
    buttons.current[next]?.focus()
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Balcão para lojas"
          title="Tudo o que acontece no balcão, organizado sozinho"
          description="Estoque, notas, caixa e clientes no mesmo sistema. Abra cada recurso para ver como ele aparece na tela."
        />
        <div className="grid grid-cols-1 gap-8 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] @3xl:items-start @5xl:gap-14">
          <ul className="flex flex-col divide-y divide-border border-y border-border">
            {storeFeatures.map((f, i) => {
              const isOpen = f.id === open
              const Preview = storePreviews[f.id]
              return (
                <li key={f.id}>
                  <h3>
                    <button
                      ref={(el) => {
                        buttons.current[i] = el
                      }}
                      type="button"
                      id={`${base}-${f.id}-button`}
                      aria-expanded={isOpen}
                      aria-controls={`${base}-${f.id}-panel`}
                      // One item always stays open: the open header cannot collapse it (WAI-ARIA accordion).
                      aria-disabled={isOpen || undefined}
                      onClick={() => setOpen(f.id)}
                      onKeyDown={(e) => onKeyDown(e, i)}
                      className="group flex w-full items-center gap-3 rounded-md py-4 text-left outline-offset-2 aria-disabled:cursor-default"
                    >
                      <span
                        className={cx(
                          'grid size-9 shrink-0 place-items-center rounded-lg border transition-colors duration-200',
                          isOpen ? 'border-primary/40 bg-primary/14 text-primary-emphasis' : 'border-border bg-surface text-fg-muted group-hover:text-fg',
                        )}
                      >
                        <HugeiconsIcon icon={f.icon} className="size-4" aria-hidden />
                      </span>
                      <span className={cx('min-w-0 flex-1 text-base font-medium transition-colors', isOpen ? 'text-fg' : 'text-fg-muted group-hover:text-fg')}>{f.title}</span>
                      <HugeiconsIcon
                        icon={ArrowDown01Icon}
                        className={cx('size-4 shrink-0 text-fg-subtle transition-transform duration-200 ease-emphasized', isOpen && 'rotate-180')}
                        aria-hidden
                      />
                    </button>
                  </h3>
                  <Collapse id={`${base}-${f.id}-panel`} labelledBy={`${base}-${f.id}-button`} open={isOpen}>
                    <div className="flex flex-col gap-4 pb-5">
                      <p className="pl-12 text-sm text-fg-muted">{f.text}</p>
                      <div className="@3xl:hidden">
                        <Preview />
                      </div>
                    </div>
                  </Collapse>
                </li>
              )
            })}
          </ul>

          <div className="hidden @3xl:sticky @3xl:top-6 @3xl:block">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={open}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <Current />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Live grid: six cells, each with a small piece of interface that works */
/* ---------------------------------------------------------------------- */

function GridCell({ icon, title, text, children }: { icon: IconSvgElement; title: string; text: string; children: ReactNode }) {
  return (
    <li className="flex flex-col gap-5 bg-background p-5 @3xl:p-6">
      <div className="flex flex-col gap-2">
        <span className="mb-1 grid size-8 place-items-center rounded-lg border border-border bg-surface text-fg-muted">
          <HugeiconsIcon icon={icon} className="size-4" aria-hidden />
        </span>
        <h3 className="text-base font-medium">{title}</h3>
        <p className="text-sm text-fg-muted">{text}</p>
      </div>
      <div className="mt-auto flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">{children}</div>
    </li>
  )
}

function ReceiptSwitch() {
  const [on, setOn] = useState(true)
  return (
    <>
      <Switch
        checked={on}
        onCheckedChange={setOn}
        label="Avisar o cliente por e-mail"
        description={on ? 'Ligado: o recibo sai assim que o pagamento cai.' : 'Desligado: só você fica sabendo do pagamento.'}
      />
      <p className={cx('flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs transition-colors', on ? 'border-border bg-background text-fg-muted' : 'border-dashed border-border-strong text-fg-subtle')}>
        <HugeiconsIcon icon={Mail01Icon} className="size-3.5 shrink-0" aria-hidden />
        <span className="min-w-0">{on ? 'Recibo de R$ 250,00 enviado para Ana Souza' : 'Nenhum e-mail será enviado'}</span>
      </p>
    </>
  )
}

function SpendLimit() {
  const [limit, setLimit] = useState(3000)
  return (
    <>
      <Slider
        label="Limite de gastos do cartão"
        value={limit}
        onValueChange={setLimit}
        min={500}
        max={10000}
        step={250}
        format={brlWhole}
        marks={[
          { value: 500, label: 'R$ 500' },
          { value: 10000, label: 'R$ 10 mil' },
        ]}
      />
      <p className="text-xs text-fg-muted">Compras acima de {brlWhole(limit)} no mês pedem a sua aprovação pelo celular.</p>
    </>
  )
}

const expenseCategories = ['Aluguel', 'Fornecedores', 'Folha de pagamento', 'Impostos', 'Marketing', 'Transporte']

function CategoryTags() {
  const labelId = useId()
  const [picked, setPicked] = useState<string[]>(['Fornecedores', 'Impostos'])
  const toggle = (c: string) => setPicked((cur) => (cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]))
  const n = picked.length
  return (
    <>
      <span id={labelId} className="text-sm font-medium">
        Categorias no relatório
      </span>
      <div role="group" aria-labelledby={labelId} className="flex flex-wrap gap-1.5">
        {expenseCategories.map((c) => {
          const on = picked.includes(c)
          return (
            <button
              key={c}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(c)}
              className={cx(
                'inline-flex h-control-sm items-center gap-1 rounded-full border px-2.5 text-xs font-medium transition-colors duration-150',
                on ? 'border-primary/50 bg-primary/14 text-primary-emphasis' : 'border-border bg-background text-fg-muted hover:border-border-strong hover:text-fg',
              )}
            >
              {on && <HugeiconsIcon icon={Tick02Icon} className="size-3" aria-hidden />}
              {c}
            </button>
          )
        })}
      </div>
      <p className="text-xs text-fg-muted tabular-nums">
        {n === 0 ? 'Nenhuma categoria escolhida: o relatório mostra tudo junto.' : `${n} de ${expenseCategories.length} categorias separadas no relatório do mês.`}
      </p>
    </>
  )
}

function StatementSync() {
  const [state, setState] = useState<'idle' | 'syncing' | 'done'>('idle')
  const [syncs, setSyncs] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const sync = () => {
    setState('syncing')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setSyncs((n) => n + 1)
      setState('done')
    }, 900)
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-2xs font-semibold text-fg-muted">
          BC
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">Banco Cerrado</span>
          <span className="text-xs text-fg-subtle tabular-nums">Conta 48213-7 · agência 0001</span>
        </span>
      </div>
      <Button variant="secondary" size="sm" loading={state === 'syncing'} leftIcon={<HugeiconsIcon icon={RefreshIcon} aria-hidden />} onClick={sync} className="self-start">
        Sincronizar extrato
      </Button>
      <p role="status" className={cx('flex items-center gap-1.5 text-xs', state === 'done' ? 'text-success' : 'text-fg-muted')}>
        {state === 'done' && <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5 shrink-0" aria-hidden />}
        {state === 'syncing'
          ? 'Buscando os lançamentos…'
          : state === 'done'
            ? syncs === 1
              ? 'Sincronizado agora: 4 lançamentos novos.'
              : 'Sincronizado agora: nenhum lançamento novo.'
            : 'Última sincronização: hoje, às 08:12.'}
      </p>
    </>
  )
}

const PIX_KEY = '12.345.678/0001-90'

function PixKey() {
  return (
    <>
      <span className="text-sm font-medium">Chave Pix (CNPJ)</span>
      <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background py-1 pr-1 pl-2.5">
        <code className="min-w-0 truncate font-mono text-sm tabular-nums">{PIX_KEY}</code>
        <CopyButton value={PIX_KEY} label="Copiar chave" showLabel size="sm" variant="secondary" className="shrink-0 whitespace-nowrap" />
      </div>
      <p className="text-xs text-fg-subtle">Padaria Trigo Bom Ltda. · Banco Ipê</p>
    </>
  )
}

const ratingFeedback = (n: number) =>
  n === 0
    ? 'Escolha de 1 a 5 estrelas.'
    : n <= 2
      ? 'Sentimos muito. Um gerente vai ligar hoje para entender o que houve.'
      : n === 3
        ? 'Obrigado! Conte o que faltou para ser nota 5.'
        : 'Que bom! Obrigado pela avaliação.'

function ServiceRating() {
  const [score, setScore] = useState(0)
  return (
    <>
      <Rating label="Avalie o atendimento" showLabel value={score} onValueChange={setScore} labels={['Ruim', 'Fraco', 'Bom', 'Muito bom', 'Excelente']} />
      <p role="status" className="text-xs text-fg-muted">
        {ratingFeedback(score)}
      </p>
    </>
  )
}

/** Six cells divided by hairlines (3, 2 or 1 column), each with a piece of interface that really works. */
export function FeaturesLiveGrid() {
  const base = useId()
  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          align="center"
          eyebrow="Ipê para empresas"
          title="Pequenos recursos que poupam horas toda semana"
          description="Experimente aqui mesmo: cada quadro funciona como no aplicativo."
        />
        <div className="overflow-hidden rounded-2xl border border-border">
          <ul className="grid grid-cols-1 gap-px bg-border @2xl:grid-cols-2 @4xl:grid-cols-3">
            <GridCell icon={Mail01Icon} title="Recibo automático" text="O cliente recebe o recibo por e-mail assim que paga, sem ninguém digitar nada.">
              <ReceiptSwitch />
            </GridCell>
            <GridCell icon={CreditCardIcon} title="Cartões para a equipe" text="Cada pessoa tem o próprio cartão, com o limite que você define e muda quando quiser.">
              <SpendLimit />
            </GridCell>
            <GridCell icon={Tag01Icon} title="Gastos por categoria" text="Etiquete as despesas uma vez e veja no relatório quanto vai para cada área.">
              <CategoryTags />
            </GridCell>
            <GridCell icon={RefreshIcon} title="Extrato sempre em dia" text="Traga os lançamentos de outros bancos e concilie tudo num lugar só.">
              <StatementSync />
            </GridCell>
            <GridCell icon={QrCodeIcon} title="Receba por Pix" text="Mande a chave para o cliente ou gere um QR Code com o valor certo da venda.">
              <PixKey />
            </GridCell>
            <GridCell icon={CustomerSupportIcon} title="Suporte que escuta" text="Depois de cada atendimento você dá uma nota, e a resposta vem no mesmo dia.">
              <ServiceRating />
            </GridCell>
          </ul>
        </div>
      </div>
    </section>
  )
}

/**
 * Feature sections: what a product does, in three variations. Tabs that move
 * on by themselves with a time bar, a one-open list whose preview follows the
 * open item, and a hairline grid of six small interfaces that really work.
 */
export default function FeatureSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        {
          id: 'abas',
          label: 'Abas automáticas',
          description: 'Quatro abas de um sistema para clínicas que avançam sozinhas, com barra de tempo e pausa; cada aba mostra benefícios e uma prévia da tela.',
          Component: FeaturesAutoTabs,
        },
        {
          id: 'lista',
          label: 'Lista com prévia',
          description: 'Cinco recursos de um sistema para lojas numa lista em que só um fica aberto; a prévia ao lado acompanha o item aberto.',
          Component: FeaturesAccordion,
        },
        {
          id: 'grade',
          label: 'Grade com interfaces vivas',
          description: 'Seis recursos de uma conta para empresas numa grade de linhas finas, cada um com um pedaço de interface que funciona.',
          Component: FeaturesLiveGrid,
        },
      ]}
    />
  )
}
