import { useEffect, useId, useRef, useState, type MouseEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, InformationCircleIcon } from '@hugeicons/core-free-icons'
import { motion, useInView, useReducedMotionConfig } from 'motion/react'
import { buttonClasses } from '../../components/button/Button'
import { StatusBadge } from '../../components/badge/StatusBadge'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Slider } from '../../components/slider/Slider'
import { CountUp, PauseButton, RollingNumber, SectionHeading, SectionVariants, brl, cx, int, scrollToElement } from '../sections'

/* Dados de exemplo (fictícios). O "hoje" da demo é sábado, 21/11/2026. */

const demoLink = (e: { preventDefault: () => void }) => e.preventDefault()
const brl0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const oneDecimal = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const twoDecimals = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/* ---------------------------------------------------------------------- */
/* 1. Live counter: invoices issued today, ticking up, over three figures   */
/* ---------------------------------------------------------------------- */

const START = 128_430
/* How many invoices each tick adds: a fixed sequence, so the server and every visit agree. */
const STEPS = [3, 7, 2, 5, 9, 1, 4, 6, 8, 2, 5, 3, 7, 1, 6, 4]
const TICK = 1400

const indicators = [
  { value: 2.3, format: (v: number) => `R$ ${oneDecimal.format(v)} bi`, label: 'em notas emitidas por mês', source: 'Soma das notas emitidas em outubro de 2026, segundo o painel de faturamento da empresa.' },
  { value: 4100, format: int, label: 'empresas emitem as notas com a gente', source: 'Empresas com pelo menos uma nota emitida nos 30 dias até 20/11/2026.' },
  { value: 99.98, format: (v: number) => `${twoDecimals.format(v)}%`, label: 'do tempo no ar em 2026', source: 'Disponibilidade do emissor de 01/01 a 31/10/2026, medida a cada minuto por um monitor de fora da empresa.' },
]

/** Live counter: a big number whose digits roll as invoices come in, and three figures with numbered sources. */
export function StatsOdometer() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const counter = useRef<HTMLDivElement>(null)
  const inView = useInView(counter)
  const [paused, setPaused] = useState(false)
  const [count, setCount] = useState(START)
  const step = useRef(0)
  const running = !paused && !reduce && inView

  // Only in the browser, after mount, while on screen: the server and the first render show START.
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      const add = STEPS[step.current % STEPS.length]
      step.current += 1
      setCount((c) => c + add)
    }, TICK)
    return () => clearInterval(t)
  }, [running])

  // Footnote links move inside the preview (or the page) and hand the focus over, without touching the address bar.
  const jump = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    const target = document.getElementById(id)
    scrollToElement(target, 96)
    target?.focus({ preventScroll: true })
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Em números"
          title="Um emissor de notas que não para no fim do mês"
          description="Lojas, clínicas e escritórios de todo o Brasil emitem as notas fiscais pelo Fluxo. Veja o movimento de hoje."
          align="center"
        />

        <div ref={counter} className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-xl border border-border bg-surface px-5 py-8 text-center shadow-xs">
          <div className="flex items-center gap-2">
            <StatusBadge tone={running ? 'success' : 'neutral'} dot={running ? 'pulse' : true}>
              {running ? 'Ao vivo' : reduce ? 'Hoje' : 'Pausado'}
            </StatusBadge>
            <PauseButton paused={paused} onPausedChange={setPaused} />
          </div>
          <RollingNumber value={count} className="text-4xl font-semibold tracking-tight text-fg" />
          <p className="flex flex-col gap-1">
            <span className="text-sm font-medium text-fg">Notas fiscais emitidas hoje pelos nossos clientes</span>
            <span className="text-xs text-fg-subtle">Notas autorizadas desde 0h de sábado, 21/11/2026, no horário de Brasília.</span>
          </p>
        </div>

        <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border @3xl:grid-cols-3">
          {indicators.map((item, i) => (
            <li key={item.label} className="flex flex-col gap-1 bg-background p-6">
              <span className="flex items-start gap-1">
                <CountUp value={item.value} format={item.format} className="text-3xl font-semibold tracking-tight text-fg tabular-nums" />
                <sup className="text-xs">
                  <a
                    id={`${base}-ref-${i + 1}`}
                    href={`#${base}-note-${i + 1}`}
                    onClick={(e) => jump(e, `${base}-note-${i + 1}`)}
                    aria-label={`Nota ${i + 1}: de onde vem o número`}
                    className="grid size-5 place-items-center rounded-full border border-border-strong font-mono text-2xs text-fg-muted transition-colors hover:border-fg-subtle hover:text-fg"
                  >
                    {i + 1}
                  </a>
                </sup>
              </span>
              <span className="text-sm text-fg-muted">{item.label}</span>
            </li>
          ))}
        </ul>

        <footer aria-labelledby={`${base}-notes`} className="flex flex-col gap-2 border-t border-border pt-5">
          <h3 id={`${base}-notes`} className="text-xs font-medium text-fg-muted">
            De onde vêm os números
          </h3>
          <ol className="flex flex-col gap-1.5">
            {indicators.map((item, i) => (
              <li key={item.label} id={`${base}-note-${i + 1}`} tabIndex={-1} className="flex gap-2 rounded-sm text-xs text-fg-subtle outline-offset-2">
                <span className="w-3 shrink-0 font-mono tabular-nums">{i + 1}</span>
                <span>
                  {item.source}{' '}
                  <a
                    href={`#${base}-ref-${i + 1}`}
                    onClick={(e) => jump(e, `${base}-ref-${i + 1}`)}
                    className="rounded-sm text-primary-emphasis underline-offset-2 hover:underline"
                  >
                    Voltar ao número
                  </a>
                </span>
              </li>
            ))}
          </ol>
        </footer>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Revenue calculator: three sliders and the money they bring back       */
/* ---------------------------------------------------------------------- */

/** Out of every 10 carts that are opened, 7 are left behind (the premise written under the result). */
const ABANDONED = 0.7

/** Abandoned-cart calculator: orders, average order and recovery rate give the revenue recovered per month and per year. */
export function StatsCalculator() {
  const base = useId()
  const [orders, setOrders] = useState(1200)
  const [ticket, setTicket] = useState(150)
  const [rate, setRate] = useState(12)

  const abandoned = Math.round((orders * ABANDONED) / (1 - ABANDONED))
  const recovered = Math.round((abandoned * rate) / 100)
  const monthly = recovered * ticket
  const yearly = monthly * 12
  const today = orders * ticket
  const withRecovery = today + monthly

  // Screen readers hear the new result once the slider rests, not at every step of a drag.
  const [announcement, setAnnouncement] = useState('')
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const t = setTimeout(() => setAnnouncement(`Receita recuperada: ${brl(monthly)} por mês, ${brl(yearly)} por ano.`), 700)
    return () => clearTimeout(t)
  }, [monthly, yearly])

  const bars = [
    { label: 'Faturamento de hoje', value: today, tone: 'bg-fg-subtle/45' },
    { label: 'Com os carrinhos recuperados', value: withRecovery, tone: 'bg-primary' },
  ]

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 @3xl:px-8 @3xl:py-20 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] @4xl:items-start @4xl:gap-14">
        <div className="flex flex-col gap-8">
          <SectionHeading
            id={`${base}-title`}
            eyebrow="Calculadora"
            title="Quanto a sua loja recupera com os lembretes de carrinho"
            description="Mova os controles com os números da sua loja. O resultado muda na hora."
          />
          <div className="flex flex-col gap-7 rounded-xl border border-border bg-background-subtle p-5">
            <Slider
              label="Pedidos por mês"
              value={orders}
              onValueChange={setOrders}
              min={100}
              max={5000}
              step={100}
              format={(v) => `${int(v)} pedidos`}
              marks={[
                { value: 100, label: '100' },
                { value: 5000, label: '5.000' },
              ]}
            />
            <Slider
              label="Valor médio do pedido"
              value={ticket}
              onValueChange={setTicket}
              min={20}
              max={500}
              step={10}
              format={(v) => brl0.format(v)}
              marks={[
                { value: 20, label: 'R$ 20' },
                { value: 500, label: 'R$ 500' },
              ]}
            />
            <Slider
              label="Carrinhos recuperados"
              value={rate}
              onValueChange={setRate}
              min={5}
              max={30}
              step={1}
              format={(v) => `${v}%`}
              marks={[
                { value: 5, label: '5%' },
                { value: 30, label: '30%' },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-col gap-6 rounded-xl border border-border-strong bg-surface p-5 shadow-sm @md:p-6">
          <div className="flex flex-col gap-1">
            <span className="inscription text-fg-subtle">Receita recuperada</span>
            <span className="flex flex-wrap items-baseline gap-x-2">
              <RollingNumber value={monthly} format={brl} className="text-2xl font-semibold tracking-tight text-fg @md:text-3xl @5xl:text-4xl" />
              <span className="text-sm text-fg-muted">por mês</span>
            </span>
            <span className="flex flex-wrap items-baseline gap-x-1.5 text-sm text-fg-muted">
              ou <RollingNumber value={yearly} format={brl} className="font-semibold text-fg" /> por ano
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border text-sm">
            <div className="flex flex-col gap-0.5 bg-surface p-3">
              <dt className="text-xs text-fg-muted">Carrinhos abandonados por mês</dt>
              <dd className="font-medium tabular-nums">{int(abandoned)}</dd>
            </div>
            <div className="flex flex-col gap-0.5 bg-surface p-3">
              <dt className="text-xs text-fg-muted">Viram pedido com o lembrete</dt>
              <dd className="font-medium tabular-nums">{int(recovered)}</dd>
            </div>
          </dl>

          <figure className="m-0 flex flex-col gap-3">
            <figcaption className="text-xs font-medium text-fg-muted">Faturamento por mês</figcaption>
            <ul className="flex flex-col gap-3">
              {bars.map((b) => (
                <li key={b.label} className="flex flex-col gap-1.5">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs">
                    <span className="text-fg-muted">{b.label}</span>
                    <span className="font-medium text-fg tabular-nums">{brl0.format(b.value)}</span>
                  </span>
                  <span aria-hidden className="h-3 overflow-hidden rounded-full bg-muted">
                    <motion.span
                      className={cx('block h-full rounded-full', b.tone)}
                      initial={false}
                      animate={{ width: `${(b.value / withRecovery) * 100}%` }}
                      transition={{ type: 'spring', stiffness: 160, damping: 26 }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </figure>

          <div className="flex flex-col gap-3 border-t border-border pt-5">
            <a href="#" onClick={demoLink} className={buttonClasses('primary', 'lg', 'self-start')}>
              Falar com vendas
              <HugeiconsIcon icon={ArrowRight02Icon} aria-hidden />
            </a>
            <p className="flex items-start gap-2 text-xs text-fg-subtle">
              <HugeiconsIcon icon={InformationCircleIcon} className="mt-px size-3.5 shrink-0" aria-hidden />
              A conta considera 70% de carrinhos abandonados, a média do comércio on-line: para cada 3 pedidos fechados, 7 carrinhos ficam pelo caminho. É uma estimativa, não uma
              promessa de resultado.
            </p>
          </div>
          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Waffle chart: 100 squares split by payment method                    */
/* ---------------------------------------------------------------------- */

type Year = '2025' | '2026'
type Method = 'pix' | 'cartao' | 'boleto' | 'outros'

const methods: Array<{ id: Method; label: string; fill: string }> = [
  { id: 'pix', label: 'Pix', fill: 'bg-chart-1' },
  { id: 'cartao', label: 'Cartão', fill: 'bg-chart-2' },
  { id: 'boleto', label: 'Boleto', fill: 'bg-chart-3' },
  { id: 'outros', label: 'Outros', fill: 'bg-chart-4' },
]

/* Sales from January to October of each year; the shares add up to 100. */
const sales: Record<Year, { total: number; share: Record<Method, number> }> = {
  '2025': { total: 3_950_000, share: { pix: 38, cartao: 35, boleto: 20, outros: 7 } },
  '2026': { total: 4_820_000, share: { pix: 46, cartao: 31, boleto: 15, outros: 8 } },
}
const years: Year[] = ['2025', '2026']
const amount = (year: Year, m: Method) => (sales[year].total * sales[year].share[m]) / 100
const millions = (v: number) => `R$ ${twoDecimals.format(v / 1_000_000)} milhões`

/** Waffle chart: one square per 1% of sales; the legend highlights a payment method and the year switch moves the squares. */
export function StatsWaffle() {
  const base = useId()
  const [year, setYear] = useState<Year>('2026')
  const [preview, setPreview] = useState<Method | null>(null)
  const [pinned, setPinned] = useState<Method | null>(null)
  const active = preview ?? pinned
  const data = sales[year]
  const cells = methods.flatMap((m) => Array.from({ length: data.share[m.id] }, () => m))
  const growth = Math.round((sales['2026'].total / sales['2025'].total - 1) * 100)
  const activeMethod = methods.find((m) => m.id === active)

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <div className="flex flex-col gap-5 @3xl:flex-row @3xl:items-end @3xl:justify-between">
          <SectionHeading
            id={`${base}-title`}
            eyebrow="Vendas por forma de pagamento"
            title="De onde vêm as vendas"
            description="Cada quadrado é 1% do que as lojas clientes venderam de janeiro a outubro. Passe o mouse ou foque numa forma de pagamento para destacá-la."
          />
          <SegmentedControl<Year> label="Ano" value={year} onValueChange={setYear} options={years.map((y) => ({ value: y, label: y }))} className="shrink-0 self-start @3xl:self-end" />
        </div>

        <div className="grid gap-8 @3xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)] @3xl:items-center @3xl:gap-12">
          <div
            role="img"
            aria-label={`Vendas de janeiro a outubro de ${year} por forma de pagamento: ${methods.map((m) => `${m.label} ${data.share[m.id]}%`).join(', ')}.`}
            className="mx-auto grid w-full max-w-90 grid-cols-10 gap-1 @3xl:mx-0"
          >
            {cells.map((m, i) => (
              <span
                key={i}
                className={cx(
                  'aspect-square rounded-sm transition-[background-color,opacity] duration-300 ease-standard motion-reduce:transition-none',
                  m.fill,
                  active && active !== m.id && 'opacity-20',
                )}
                // A wave: each square starts its colour change a moment after the previous one.
                style={{ transitionDelay: `${i * 2}ms` }}
              />
            ))}
          </div>

          <div className="flex flex-col gap-5">
            <p className="flex flex-col gap-0.5">
              <span className="text-2xl font-semibold tracking-tight tabular-nums">{millions(data.total)}</span>
              <span className="text-sm text-fg-muted">
                em vendas de janeiro a outubro de {year}
                {year === '2026' && `, ${growth}% a mais que em 2025`}
              </span>
            </p>

            <ul aria-label="Formas de pagamento" className="grid gap-2 @md:grid-cols-2">
              {methods.map((m) => {
                const on = active === m.id
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      aria-pressed={pinned === m.id}
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setPreview(m.id)}
                      onPointerLeave={(e) => e.pointerType === 'mouse' && setPreview(null)}
                      onFocus={() => setPreview(m.id)}
                      onBlur={() => setPreview(null)}
                      onClick={() => setPinned((p) => (p === m.id ? null : m.id))}
                      className={cx(
                        'flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors',
                        on ? 'border-border-strong bg-surface-elevated' : 'border-border bg-surface hover:border-border-strong',
                        pinned === m.id && 'shadow-[0_0_0_1px_var(--color-border-strong)]',
                      )}
                    >
                      <span aria-hidden className={cx('size-3 shrink-0 rounded-sm', m.fill)} />
                      <span className="flex-1 text-sm font-medium text-fg">{m.label}</span>
                      <span className="text-sm text-fg-muted tabular-nums">{data.share[m.id]}%</span>
                      <span className="sr-only">, {brl(amount(year, m.id))}</span>
                    </button>
                  </li>
                )
              })}
            </ul>

            <p className="min-h-10 text-sm text-fg-muted">
              {activeMethod ? (
                <>
                  <strong className="font-medium text-fg">{activeMethod.label}</strong>: {brl(amount(year, activeMethod.id))} de {brl(data.total)} em {year}
                  {pinned ? '. Clique de novo para soltar o destaque.' : '.'}
                </>
              ) : (
                'Toque ou clique numa forma de pagamento para manter o destaque.'
              )}
            </p>
          </div>
        </div>

        {/* sr-only on a <table> does not clip its height: the wrapper keeps the hidden table from adding scroll. */}
        <div className="sr-only">
          <table>
            <caption>Vendas de janeiro a outubro, por forma de pagamento</caption>
            <thead>
              <tr>
                <th scope="col">Forma de pagamento</th>
                {years.map((y) => (
                  <th key={y} scope="col">
                    {y}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {methods.map((m) => (
                <tr key={m.id}>
                  <th scope="row">{m.label}</th>
                  {years.map((y) => (
                    <td key={y}>
                      {sales[y].share[m.id]}% ({brl(amount(y, m.id))})
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row">Total</th>
                {years.map((y) => (
                  <td key={y}>{brl(sales[y].total)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

/**
 * Highlighted numbers: a live counter with rolling digits over three sourced
 * figures, a revenue calculator driven by sliders, and a waffle chart whose
 * legend highlights each payment method.
 */
export default function StatsSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'contador', label: 'Contador ao vivo', description: 'Um número grande que sobe sozinho com dígitos que rolam, com pausa, e três indicadores com a fonte de cada um.', Component: StatsOdometer },
        { id: 'calculadora', label: 'Calculadora', description: 'Pedidos, valor médio e taxa de recuperação mudam na hora a receita recuperada por mês e por ano.', Component: StatsCalculator },
        { id: 'waffle', label: 'Gráfico de waffle', description: 'Cem quadrados por forma de pagamento; a legenda destaca cada parte e o ano redistribui os quadrados.', Component: StatsWaffle },
      ]}
    />
  )
}
