import { useEffect, useId, useRef, useState, type MouseEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { CheckmarkCircle02Icon, CustomerSupportIcon, DatabaseRestoreIcon, Invoice03Icon, Tick02Icon, UserGroupIcon } from '@hugeicons/core-free-icons'
import { Alert } from '../../components/alert/Alert'
import { Button } from '../../components/button/Button'
import { NumberField } from '../../components/number-field/NumberField'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Slider } from '../../components/slider/Slider'
import { Switch } from '../../components/switch/Switch'
import { RollingNumber, SectionHeading, SectionVariants, brl, cx, int } from '../sections'

/* Dados de exemplo (fictícios). Preços em reais, sem impostos. A primeira cobrança da demo é em 21/12/2026. */
type Billing = 'monthly' | 'yearly'
const ANNUAL_OFF = 0.2
const FIRST_CHARGE = '21/12/2026'

/** A value that settles `ms` after the last change, so a live region speaks once per pause, not per slider step. */
function useSettled<T>(value: T, ms = 600) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setSettled(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return settled
}

/** One timer per variation, cleared when it unmounts. */
function useLater() {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (ms: number, fn: () => void) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(fn, ms)
  }
}

function BillingSwitch({ value, onValueChange }: { value: Billing; onValueChange: (b: Billing) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <SegmentedControl<Billing>
        label="Período de cobrança"
        value={value}
        onValueChange={onValueChange}
        options={[
          { value: 'monthly', label: 'Mensal' },
          { value: 'yearly', label: 'Anual' },
        ]}
      />
      <span className={cx('text-xs', value === 'yearly' ? 'text-success' : 'text-fg-subtle')}>
        {value === 'yearly' ? 'Anual com 20% de desconto em tudo' : 'No anual, tudo sai 20% mais barato'}
      </span>
    </div>
  )
}

const Feature = ({ children }: { children: string }) => (
  <li className="flex items-start gap-2">
    <HugeiconsIcon icon={Tick02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
    {children}
  </li>
)

/* ---------------------------------------------------------------------- */
/* 1. Plans recalculated by usage                                           */
/* ---------------------------------------------------------------------- */

const usagePlans = [
  {
    id: 'essencial',
    name: 'Essencial',
    blurb: 'Para quem emite poucas notas por mês.',
    base: 49,
    included: 100,
    extra: 0.4,
    features: ['100 notas fiscais por mês', 'Envio da nota por e-mail', '1 pessoa na conta'],
  },
  {
    id: 'profissional',
    name: 'Profissional',
    blurb: 'Para quem vende todos os dias.',
    base: 149,
    included: 1000,
    extra: 0.25,
    features: ['1.000 notas fiscais por mês', 'Nota automática a cada venda', 'Até 5 pessoas na conta', 'Relatórios de impostos'],
  },
] as const
type UsagePlan = (typeof usagePlans)[number]

function usageCost(plan: UsagePlan, notes: number, billing: Billing) {
  const over = Math.max(0, notes - plan.included)
  const monthly = plan.base + over * plan.extra
  return { over, monthly: billing === 'yearly' ? monthly * (1 - ANNUAL_OFF) : monthly }
}

/** Two plans priced for the volume on the slider: the cheaper one is marked and the saving is spelled out. */
export function PricingUsage() {
  const base = useId()
  const [notes, setNotes] = useState(300)
  const [billing, setBilling] = useState<Billing>('monthly')
  const [chosen, setChosen] = useState<{ plan: string; notes: number; price: number; billing: Billing } | null>(null)
  const [pending, setPending] = useState<string | null>(null)
  const later = useLater()

  const costs = usagePlans.map((p) => ({ plan: p, ...usageCost(p, notes, billing) }))
  const [ess, pro] = costs
  const diff = Math.round((ess.monthly - pro.monthly) * 100) / 100
  const cheapest = diff === 0 ? null : diff > 0 ? pro.plan.id : ess.plan.id
  const savings = Math.abs(diff)

  const spoken = useSettled(
    `Para ${int(notes)} notas por mês: ${costs.map((c) => `${c.plan.name} ${brl(c.monthly)}`).join(', ')}. ${
      cheapest ? `O ${cheapest === pro.plan.id ? pro.plan.name : ess.plan.name} sai ${brl(savings)} mais barato.` : 'Os dois custam o mesmo.'
    }`,
  )

  const choose = (plan: UsagePlan, price: number) => {
    if (pending) return
    setPending(plan.id)
    later(900, () => {
      setPending(null)
      setChosen({ plan: plan.name, notes, price, billing })
    })
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container px-4 py-12 @3xl:px-8 @3xl:py-16">
      <div className="mx-auto flex max-w-4xl flex-col gap-8">
        <SectionHeading
          id={`${base}-title`}
          align="center"
          eyebrow="Preços da Nota Leve"
          title="Pague pelas notas que você emite"
          description="Diga quantas notas fiscais você emite por mês e veja na hora qual plano sai mais barato."
        />

        <div className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-5">
          <Slider
            label="Notas fiscais por mês"
            value={notes}
            onValueChange={(v) => {
              setNotes(v)
              setChosen(null)
            }}
            min={50}
            max={2000}
            step={10}
            format={(v) => `${int(v)} notas`}
            marks={[
              { value: 50, label: '50' },
              { value: 500, label: '500' },
              { value: 1000, label: '1.000' },
              { value: 1500, label: '1.500' },
              { value: 2000, label: '2.000' },
            ]}
          />
          <BillingSwitch
            value={billing}
            onValueChange={(b) => {
              setBilling(b)
              setChosen(null)
            }}
          />
        </div>
        <p className="sr-only" aria-live="polite">
          {spoken}
        </p>

        <ul className="grid gap-4 pt-2 @3xl:grid-cols-2">
          {costs.map(({ plan, over, monthly }) => {
            const best = cheapest === plan.id
            return (
              <li
                key={plan.id}
                className={cx('relative flex flex-col gap-5 rounded-xl border bg-surface p-5', best ? 'border-primary shadow-[0_0_0_1px_var(--color-primary)]' : 'border-border')}
              >
                {best && <span className="absolute -top-3 left-5 rounded-full bg-primary px-2.5 py-0.5 text-2xs font-medium text-primary-fg">Mais barato para você</span>}
                <div className="flex flex-col gap-1">
                  <h3 className="text-md font-semibold">{plan.name}</h3>
                  <p className="text-sm text-fg-muted">{plan.blurb}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="flex flex-wrap items-baseline gap-x-1.5">
                    <span className="text-3xl font-semibold tracking-tight">
                      <RollingNumber value={monthly} format={brl} />
                    </span>
                    <span className="text-sm text-fg-subtle">por mês</span>
                  </p>
                  <p className="text-xs text-fg-muted tabular-nums">
                    {brl(plan.base)} com {int(plan.included)} notas
                    {over > 0 ? ` + ${int(over)} notas a mais × ${brl(plan.extra)}` : `: você usa ${int(notes)}`}
                    {billing === 'yearly' ? ', menos 20% no anual' : ''}
                  </p>
                  {billing === 'yearly' && <p className="text-xs text-fg-subtle tabular-nums">Cobrado {brl(monthly * 12)} por ano</p>}
                </div>
                <p className={cx('flex min-h-5 items-center gap-1.5 text-sm', best ? 'text-success' : 'text-fg-subtle')}>
                  {best ? (
                    <>
                      <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 shrink-0" aria-hidden />
                      Você economiza {brl(savings)} por mês
                    </>
                  ) : cheapest ? (
                    `Custa ${brl(savings)} a mais por mês`
                  ) : (
                    'Mesmo preço do outro plano'
                  )}
                </p>
                <ul className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
                  {plan.features.map((f) => (
                    <Feature key={f}>{f}</Feature>
                  ))}
                  <Feature>{`Nota além do limite: ${brl(plan.extra)}`}</Feature>
                </ul>
                <Button variant={best ? 'primary' : 'secondary'} fullWidth className="mt-auto" loading={pending === plan.id} onClick={() => choose(plan, monthly)}>
                  Começar com o {plan.name}
                </Button>
              </li>
            )
          })}
        </ul>

        {!cheapest && (
          <p className="-mt-4 text-center text-sm text-fg-muted">
            Com {int(notes)} notas, os dois planos custam o mesmo. O Profissional tem mais notas incluídas se você crescer.
          </p>
        )}
        <div aria-live="polite">
          {chosen && (
            <Alert
              tone="success"
              title={`Teste grátis do ${chosen.plan} liberado`}
              actions={
                <Button size="sm" variant="ghost" onClick={() => setChosen(null)}>
                  Trocar de plano
                </Button>
              }
            >
              São 14 dias sem custo para {int(chosen.notes)} notas por mês. Depois, {brl(chosen.price)} por mês{chosen.billing === 'yearly' ? ', cobrados uma vez por ano' : ''}.
            </Alert>
          )}
        </div>
        <p className="text-center text-xs text-fg-subtle">Preços em reais, sem impostos. Notas além do limite entram na fatura do mês seguinte.</p>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Plan builder with add-ons                                             */
/* ---------------------------------------------------------------------- */

const BASE_PRICE = 79
const SEAT_PRICE = 15
const addons = [
  { id: 'nota', name: 'Nota fiscal automática', price: 29, detail: 'Emite a nota sozinha a cada venda paga.', icon: Invoice03Icon },
  { id: 'prioridade', name: 'Atendimento prioritário', price: 49, detail: 'Resposta em até 1 hora, por chat e telefone.', icon: CustomerSupportIcon },
  { id: 'copia', name: 'Cópia diária dos dados', price: 19, detail: 'Uma cópia por dia, guardada por 90 dias.', icon: DatabaseRestoreIcon },
] as const
type AddonId = (typeof addons)[number]['id']

/** Base plan, switches for add-ons and extra people; the summary adds it all up and Assinar confirms in place. */
export function PricingBuilder() {
  const base = useId()
  const [on, setOn] = useState<Record<AddonId, boolean>>({ nota: true, prioridade: false, copia: false })
  const [seats, setSeats] = useState(0)
  const [billing, setBilling] = useState<Billing>('monthly')
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const later = useLater()

  const lines = [
    { label: 'Plano base', value: BASE_PRICE },
    ...addons.filter((a) => on[a.id]).map((a) => ({ label: a.name, value: a.price })),
    ...(seats ? [{ label: `${seats} ${seats === 1 ? 'pessoa extra' : 'pessoas extras'}`, value: seats * SEAT_PRICE }] : []),
  ]
  const subtotal = lines.reduce((s, l) => s + l.value, 0)
  const discount = billing === 'yearly' ? Math.round(subtotal * ANNUAL_OFF * 100) / 100 : 0
  const total = subtotal - discount
  const spoken = useSettled(`Total: ${brl(total)} por mês.`)

  const change = () => status === 'done' && setStatus('idle')
  const subscribe = () => {
    if (status !== 'idle') return
    setStatus('sending')
    later(1200, () => setStatus('done'))
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container px-4 py-12 @3xl:px-8 @3xl:py-16">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Monte seu plano"
          title="Pague só pelo que a sua loja usa"
          description="Comece pelo plano base do Balcão e ligue só os adicionais de que precisa. O total muda na hora."
        />

        <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_320px] @4xl:items-start">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-md font-semibold">Plano base</h3>
                <span className="text-sm font-semibold tabular-nums">{brl(BASE_PRICE)} por mês</span>
              </div>
              <ul className="grid gap-2 text-sm @xl:grid-cols-2">
                <Feature>1 loja e até 3 pessoas</Feature>
                <Feature>Caixa, estoque e vendas</Feature>
                <Feature>Relatórios do mês</Feature>
                <Feature>Funciona no celular</Feature>
              </ul>
            </div>

            <section aria-labelledby={`${base}-addons`} className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-5">
              <h3 id={`${base}-addons`} className="pb-1 text-md font-semibold">
                Adicionais
              </h3>
              <ul className="flex flex-col divide-y divide-border">
                {addons.map((a) => (
                  <li key={a.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-fg-muted">
                      <HugeiconsIcon icon={a.icon} className="size-4" aria-hidden />
                    </span>
                    <Switch
                      className="min-w-0 flex-1"
                      labelPosition="start"
                      checked={on[a.id]}
                      onCheckedChange={(v) => {
                        setOn((s) => ({ ...s, [a.id]: v }))
                        change()
                      }}
                      label={
                        <>
                          {a.name} <span className="font-normal text-fg-muted tabular-nums">+ {brl(a.price)}/mês</span>
                        </>
                      }
                      description={a.detail}
                    />
                  </li>
                ))}
              </ul>
            </section>

            <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 @xl:flex-row @xl:items-end @xl:justify-between">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-fg-muted">
                  <HugeiconsIcon icon={UserGroupIcon} className="size-4" aria-hidden />
                </span>
                <div className="flex flex-col gap-0.5">
                  <h3 className="text-sm font-medium">Pessoas extras</h3>
                  <p className="text-xs text-fg-subtle">O plano base já inclui 3 pessoas. Cada pessoa a mais custa {brl(SEAT_PRICE)} por mês.</p>
                </div>
              </div>
              <NumberField
                label="Pessoas extras"
                className="@xl:w-40 [&>label]:sr-only"
                value={seats}
                min={0}
                max={20}
                onValueChange={(v) => {
                  setSeats(v)
                  change()
                }}
              />
            </div>

            <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-5">
              <h3 className="text-sm font-medium">Cobrança</h3>
              <BillingSwitch
                value={billing}
                onValueChange={(b) => {
                  setBilling(b)
                  change()
                }}
              />
            </div>
          </div>

          <aside aria-labelledby={`${base}-summary`} className="flex flex-col gap-4 rounded-xl border border-border-strong bg-surface-elevated p-5 shadow-sm @4xl:sticky @4xl:top-4">
            <h3 id={`${base}-summary`} className="text-md font-semibold">
              Resumo
            </h3>
            <dl className="flex flex-col gap-2 text-sm">
              {lines.map((l) => (
                <div key={l.label} className="flex justify-between gap-3">
                  <dt className="text-fg-muted">{l.label}</dt>
                  <dd className="tabular-nums">{brl(l.value)}</dd>
                </div>
              ))}
              {discount > 0 && (
                <div className="flex justify-between gap-3 text-success">
                  <dt>Desconto anual (20%)</dt>
                  <dd className="tabular-nums">−{brl(discount)}</dd>
                </div>
              )}
              <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-border pt-3">
                <dt className="font-medium">Total por mês</dt>
                <dd className="text-2xl font-semibold tracking-tight">
                  <RollingNumber value={total} format={brl} />
                </dd>
              </div>
            </dl>
            {billing === 'yearly' && <p className="-mt-2 text-right text-xs text-fg-subtle tabular-nums">Cobrado {brl(total * 12)} por ano</p>}
            <p className="sr-only" aria-live="polite">
              {spoken}
            </p>
            <Button
              fullWidth
              loading={status === 'sending'}
              onClick={subscribe}
              disabledReason={status === 'done' ? 'A assinatura já foi criada. Use Alterar o plano para mudar.' : undefined}
            >
              {status === 'sending' ? 'Criando a assinatura…' : `Assinar por ${brl(total)}/mês`}
            </Button>
            <div aria-live="polite">
              {status === 'done' && (
                <Alert
                  tone="success"
                  title="Assinatura criada"
                  actions={
                    <Button size="sm" variant="ghost" onClick={() => setStatus('idle')}>
                      Alterar o plano
                    </Button>
                  }
                >
                  {lines.length - 1 > 0 ? `Plano base e mais ${lines.length - 1} ${lines.length - 1 === 1 ? 'item' : 'itens'}` : 'Plano base'} por {brl(total)} por mês. A primeira
                  cobrança é em {FIRST_CHARGE}.
                </Alert>
              )}
            </div>
            <p className="text-xs text-fg-subtle">Cancele quando quiser. Na demonstração, nada é cobrado.</p>
          </aside>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Plans in rows, priced per person                                      */
/* ---------------------------------------------------------------------- */

const seatPlans = [
  { id: 'basico', name: 'Básico', price: 19, min: 1, max: 5, start: 3, blurb: 'Agenda, tarefas e 5 GB por pessoa.' },
  { id: 'equipe', name: 'Equipe', price: 29, min: 3, max: 50, start: 12, blurb: 'Projetos sem limite, relatórios e 50 GB por pessoa.' },
  { id: 'empresa', name: 'Empresa', price: 39, min: 20, max: 500, start: 40, blurb: 'Permissões avançadas, entrada pela empresa (SSO) e suporte dedicado.' },
] as const
type SeatPlanId = (typeof seatPlans)[number]['id']

const rangeText = (p: (typeof seatPlans)[number]) => (p.id === 'empresa' ? `a partir de ${p.min} pessoas` : `de ${p.min} a ${p.max} pessoas`)

/** Three plans as rows: people within each plan's limits, the row's total, a radio to pick the row and a button that says what you get. */
export function PricingSeats() {
  const base = useId()
  const [choice, setChoice] = useState<SeatPlanId>('equipe')
  const [seats, setSeats] = useState<Record<SeatPlanId, number>>({ basico: 3, equipe: 12, empresa: 40 })
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [done, setDone] = useState<{ name: string; people: number; total: number } | null>(null)
  const later = useLater()

  const plan = seatPlans.find((p) => p.id === choice)!
  const total = plan.price * seats[choice]

  const pickRow = (id: SeatPlanId) => {
    setChoice(id)
    if (status === 'done') setStatus('idle')
  }
  // A click anywhere on a row picks it, except on the controls inside it.
  const onRowClick = (e: MouseEvent, id: SeatPlanId) => {
    if ((e.target as HTMLElement).closest('input, button, label')) return
    pickRow(id)
  }
  const confirm = () => {
    if (status === 'sending') return
    setStatus('sending')
    later(1000, () => {
      setDone({ name: plan.name, people: seats[choice], total })
      setStatus('done')
    })
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container px-4 py-12 @3xl:px-8 @3xl:py-16">
      <div className="mx-auto flex max-w-4xl flex-col gap-8">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Preços da Pauta"
          title="Um preço por pessoa, no tamanho da sua equipe"
          description="Escolha o plano e diga quantas pessoas vão usar. Cada plano tem os seus limites, e o total aparece na linha."
        />

        <fieldset className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
          <legend className="mb-1 text-sm font-medium">Escolha o plano</legend>
          {seatPlans.map((p) => {
            const selected = p.id === choice
            const people = seats[p.id]
            const atMax = people >= p.max && p.id !== 'empresa'
            return (
              <div
                key={p.id}
                onClick={(e) => onRowClick(e, p.id)}
                className={cx(
                  'grid cursor-pointer gap-4 rounded-xl border p-4 transition-colors @3xl:grid-cols-[minmax(0,1fr)_176px_150px] @3xl:items-center @3xl:p-5',
                  selected ? 'border-primary bg-primary/6' : 'border-border bg-surface hover:border-border-strong',
                )}
              >
                <div className="flex items-start gap-3">
                  <input
                    id={`${base}-${p.id}`}
                    type="radio"
                    name={`${base}-plan`}
                    value={p.id}
                    checked={selected}
                    onChange={() => pickRow(p.id)}
                    aria-describedby={`${base}-${p.id}-desc`}
                    className={cx(
                      'mt-1 grid size-4 shrink-0 appearance-none place-items-center rounded-full border border-border-strong bg-surface transition-colors duration-150',
                      "before:size-1.5 before:scale-0 before:rounded-full before:bg-primary-fg before:transition-transform before:duration-150 before:content-['']",
                      'checked:border-primary checked:bg-primary checked:before:scale-100 hover:border-fg-subtle checked:hover:border-primary',
                      'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
                    )}
                  />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <label htmlFor={`${base}-${p.id}`} className="cursor-pointer text-md font-semibold">
                      {p.name}
                    </label>
                    <span id={`${base}-${p.id}-desc`} className="flex flex-col gap-0.5">
                      <span className="text-sm text-fg tabular-nums">
                        {brl(p.price)} por pessoa por mês, {rangeText(p)}
                      </span>
                      <span className="text-xs text-fg-subtle">{p.blurb}</span>
                    </span>
                  </span>
                </div>
                <NumberField
                  label={`Pessoas no ${p.name}`}
                  value={people}
                  min={p.min}
                  max={p.max}
                  onValueChange={(v) => {
                    setSeats((s) => ({ ...s, [p.id]: v }))
                    pickRow(p.id)
                  }}
                  hint={atMax ? `Mais de ${p.max}? Veja o plano ${p.id === 'basico' ? 'Equipe' : 'Empresa'}.` : p.id === 'empresa' ? `Mínimo de ${p.min} pessoas.` : `De ${p.min} a ${p.max}.`}
                />
                <div className="flex items-baseline justify-between gap-2 border-t border-border pt-3 @3xl:flex-col @3xl:items-end @3xl:border-0 @3xl:pt-0">
                  <span className="text-xs text-fg-subtle">Total da linha</span>
                  <span className="flex flex-col items-end">
                    <span className="text-lg font-semibold tabular-nums">{brl(p.price * people)}</span>
                    <span className="text-xs text-fg-subtle">por mês</span>
                  </span>
                </div>
              </div>
            )
          })}
        </fieldset>

        <div className="flex flex-col gap-3 rounded-xl border border-border-strong bg-surface-elevated p-5 shadow-sm @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm text-fg-muted">
              Plano {plan.name} com {seats[choice]} {seats[choice] === 1 ? 'pessoa' : 'pessoas'}
            </span>
            <span className="text-2xl font-semibold tracking-tight">
              <RollingNumber value={total} format={brl} /> <span className="text-sm font-normal text-fg-subtle">por mês</span>
            </span>
          </div>
          <Button size="lg" loading={status === 'sending'} onClick={confirm} className="h-auto! min-h-control-lg w-full py-2 whitespace-normal! @2xl:w-auto @2xl:min-w-72">
            {status === 'sending' ? 'Reservando…' : `Assinar o ${plan.name} por ${brl(total)}/mês`}
          </Button>
        </div>
        <div aria-live="polite">
          {status === 'done' && done && (
            <Alert
              tone="success"
              title={`Plano ${done.name} reservado`}
              actions={
                <Button size="sm" variant="ghost" onClick={() => setStatus('idle')}>
                  Fechar
                </Button>
              }
            >
              {done.people} {done.people === 1 ? 'pessoa' : 'pessoas'} por {brl(done.total)} por mês. Enviamos o convite para a equipe e o resumo para o seu e-mail; a primeira
              cobrança é em {FIRST_CHARGE}.
            </Alert>
          )}
        </div>
      </div>
    </section>
  )
}

/**
 * Pricing that follows the customer's size, in three variations: two plans
 * recalculated from a usage slider, a plan built from add-ons with a live
 * total, and plans in rows priced per person within each plan's limits.
 */
export default function PricingPlansLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'consumo', label: 'Planos e consumo', description: 'O controle de notas por mês recalcula os dois planos, marca o mais barato e diz quanto você economiza, no mensal ou no anual.', Component: PricingUsage },
        { id: 'montar', label: 'Monte seu plano', description: 'Plano base, adicionais com interruptor e pessoas extras; o resumo soma tudo e Assinar confirma no lugar.', Component: PricingBuilder },
        { id: 'linhas', label: 'Planos em linhas', description: 'Três planos por pessoa em linhas, cada um com os seus limites e o total; o botão diz o plano e o valor escolhidos.', Component: PricingSeats },
      ]}
    />
  )
}
