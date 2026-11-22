import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  CheckmarkCircle02Icon,
  MoneyReceive01Icon,
  RepeatIcon,
  SecurityCheckIcon,
  Tick02Icon,
  Upload04Icon,
} from '@hugeicons/core-free-icons'
import { AnimatePresence, motion, useInView, useReducedMotionConfig } from 'motion/react'
import { Avatar } from '../../components/avatar/Avatar'
import { StatusBadge, type BadgeTone } from '../../components/badge/StatusBadge'
import { Button } from '../../components/button/Button'
import { Checkbox } from '../../components/checkbox/Checkbox'
import { Progress } from '../../components/progress/Progress'
import { Stepper } from '../../components/stepper/Stepper'
import { PauseButton, ProgressLine, SectionHeading, SectionVariants, brl, cx, useAutoplay } from '../sections'

/* Dados de exemplo (fictícios). O "hoje" da demo é sábado, 21/11/2026; a primeira semana começa na segunda, 23/11. */

/* ---------------------------------------------------------------------- */
/* 1. Steps with a connector that draws itself when the section shows up    */
/* ---------------------------------------------------------------------- */

const openSteps: Array<{ title: string; text: string; detail: string; icon: IconSvgElement }> = [
  {
    title: 'Envie os documentos',
    text: 'Contrato social e um documento com foto de cada sócio, fotografados pelo celular.',
    detail: 'Leva uns 5 minutos',
    icon: Upload04Icon,
  },
  {
    title: 'Validamos em até 1 dia útil',
    text: 'Uma pessoa da nossa equipe confere tudo e avisa por e-mail se faltar alguma coisa.',
    detail: 'Você acompanha cada etapa',
    icon: SecurityCheckIcon,
  },
  {
    title: 'Comece a receber',
    text: 'Conta aprovada, chave Pix pronta e o primeiro boleto pode sair no mesmo dia.',
    detail: 'Pix, boleto e cartão',
    icon: MoneyReceive01Icon,
  },
]

/** Seconds between one step lighting up and the next. */
const STEP_GAP = 0.8

/** Three steps joined by a stroke that draws itself (horizontal from 768 px, vertical below); each number lights up in turn. */
export function HowConnector() {
  const base = useId()
  const ref = useRef<HTMLOListElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const reduce = useReducedMotionConfig() ?? false
  const [run, setRun] = useState(0)
  const lit = reduce || inView
  const last = openSteps.length - 1

  const light = (i: number) => (reduce ? { duration: 0 } : { delay: i * STEP_GAP, duration: 0.3, ease: [0.16, 1, 0.3, 1] as const })
  const draw = (i: number) => (reduce ? { duration: 0 } : { delay: i * STEP_GAP + 0.15, duration: 0.6, ease: [0.65, 0, 0.35, 1] as const })

  const connector = (i: number, vertical: boolean) => (
    <span aria-hidden className={cx('pointer-events-none absolute', vertical ? 'top-12 bottom-2 left-5 w-0.5 -translate-x-1/2 @3xl:hidden' : 'top-5 -right-6 left-14 hidden h-0.5 -translate-y-1/2 @3xl:block')}>
    <svg viewBox={vertical ? '0 0 2 100' : '0 0 100 2'} preserveAspectRatio="none" className="block size-full overflow-visible">
      <line x1={vertical ? 1 : 0} y1={vertical ? 0 : 1} x2={vertical ? 1 : 100} y2={vertical ? 100 : 1} className="stroke-border-strong" strokeWidth={2} strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
      <motion.line
        x1={vertical ? 1 : 0}
        y1={vertical ? 0 : 1}
        x2={vertical ? 1 : 100}
        y2={vertical ? 100 : 1}
        className="stroke-primary"
        strokeWidth={2}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: reduce ? 1 : 0 }}
        animate={{ pathLength: lit ? 1 : 0 }}
        transition={draw(i)}
      />
    </svg>
    </span>
  )

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <div className="flex flex-col items-start gap-5 @3xl:flex-row @3xl:items-end @3xl:justify-between">
          <SectionHeading
            id={`${base}-title`}
            eyebrow="Conta PJ do Ipê"
            title="A conta da sua empresa aberta em três passos"
            description="Sem fila, sem papel e sem ir ao banco. Tudo pelo celular, com uma pessoa de verdade conferindo os seus dados."
          />
          {!reduce && (
            <Button variant="secondary" size="sm" leftIcon={<HugeiconsIcon icon={RepeatIcon} aria-hidden />} onClick={() => setRun((r) => r + 1)} className="shrink-0">
              Ver de novo
            </Button>
          )}
        </div>

        <ol key={run} ref={ref} className="grid grid-cols-1 @3xl:grid-cols-3 @3xl:gap-8">
          {openSteps.map((s, i) => (
            <li key={s.title} className={cx('relative flex gap-4 @3xl:flex-col @3xl:gap-5', i < last && 'pb-10 @3xl:pb-0')}>
              {i < last && connector(i, true)}
              {i < last && connector(i, false)}
              <span aria-hidden className="relative grid size-10 shrink-0 place-items-center rounded-full border border-border-strong bg-surface text-sm font-semibold text-fg-subtle tabular-nums">
                {i + 1}
                <motion.span
                  className="absolute -inset-px grid place-items-center rounded-full bg-primary text-primary-fg shadow-sm"
                  initial={reduce ? false : { opacity: 0, scale: 0.6 }}
                  animate={lit ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
                  transition={light(i)}
                >
                  {i === last ? <HugeiconsIcon icon={Tick02Icon} className="size-4" strokeWidth={2.5} aria-hidden /> : i + 1}
                </motion.span>
              </span>
              <div className="flex min-w-0 flex-col gap-2 pt-1.5 @3xl:pt-0">
                <h3 className="flex items-center gap-2 text-base font-medium">
                  <HugeiconsIcon icon={s.icon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
                  {s.title}
                </h3>
                <p className="max-w-sm text-sm text-fg-muted">{s.text}</p>
                <span className="text-xs text-fg-subtle">{s.detail}</span>
              </div>
            </li>
          ))}
        </ol>

        <div className="flex flex-col items-start gap-3 border-t border-border pt-8 @xl:flex-row @xl:items-center @xl:justify-between">
          <p className="text-sm text-fg-muted">Grátis para abrir e sem mensalidade no primeiro ano.</p>
          <Button size="lg" rightIcon={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden />}>
            Abrir a conta da empresa
          </Button>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Steps with details: a stepper, a checklist per step and the progress  */
/* ---------------------------------------------------------------------- */

const setupSteps: Array<{ title: string; description: string; intro: string; items: Array<{ id: string; label: string; hint: string }> }> = [
  {
    title: 'Dados da empresa',
    description: 'CNPJ, endereço e sócios',
    intro: 'Confira o que veio do cadastro da Receita Federal e complete o que faltar.',
    items: [
      { id: 'cnpj', label: 'Confirmar o CNPJ e a razão social', hint: 'Padaria Trigo Bom Ltda. · 12.345.678/0001-90' },
      { id: 'endereco', label: 'Conferir o endereço da sede', hint: 'Rua das Acácias, 120, Belo Horizonte (MG)' },
      { id: 'contrato', label: 'Enviar o contrato social', hint: 'Arquivo PDF ou foto, até 10 MB' },
      { id: 'socios', label: 'Cadastrar os sócios', hint: 'Ana Souza e Rafael Lima' },
    ],
  },
  {
    title: 'Conta e Pix',
    description: 'Chaves, limites e acessos',
    intro: 'Deixe a conta pronta para receber e defina quem pode movimentar o dinheiro.',
    items: [
      { id: 'chave', label: 'Escolher a chave Pix', hint: 'CNPJ, e-mail ou uma chave aleatória' },
      { id: 'limite', label: 'Definir o limite diário de pagamentos', hint: 'Sugestão para o seu porte: R$ 5.000 por dia' },
      { id: 'aprovadores', label: 'Convidar quem aprova pagamentos', hint: 'Até 5 pessoas no plano atual' },
      { id: 'cartao', label: 'Ativar o cartão virtual', hint: 'Para compras pela internet' },
    ],
  },
  {
    title: 'Cobranças',
    description: 'Clientes, boletos e lembretes',
    intro: 'Traga os seus clientes e mande a primeira cobrança ainda hoje.',
    items: [
      { id: 'clientes', label: 'Importar a lista de clientes', hint: 'Uma planilha com nome, documento e e-mail' },
      { id: 'boleto', label: 'Criar o primeiro boleto', hint: 'Com o Pix no mesmo documento' },
      { id: 'lembretes', label: 'Ligar os lembretes de vencimento', hint: '3 dias antes e no dia' },
      { id: 'recibo', label: 'Personalizar o recibo', hint: 'Logotipo e uma mensagem de agradecimento' },
    ],
  },
  {
    title: 'Contabilidade',
    description: 'Contador e fechamento',
    intro: 'Dê ao contador o que ele precisa, sem mandar extrato por e-mail todo mês.',
    items: [
      { id: 'contador', label: 'Convidar o contador', hint: 'Ele vê tudo, mas não movimenta a conta' },
      { id: 'plano', label: 'Escolher o plano de contas', hint: 'Modelo pronto para comércio e serviços' },
      { id: 'exportacao', label: 'Ligar a exportação do extrato', hint: 'Todo dia 1º, no formato que o sistema dele lê' },
      { id: 'fechamento', label: 'Agendar o fechamento do mês', hint: 'Um lembrete para os dois no dia 5' },
    ],
  },
]
const TOTAL_ITEMS = setupSteps.reduce((n, s) => n + s.items.length, 0)

/** A stepper beside the current step: a checklist to tick, Previous and Next, the overall progress and a success state. */
export function HowSteps() {
  const base = useId()
  const [current, setCurrent] = useState(0)
  const [checked, setChecked] = useState<Record<string, boolean>>({ cnpj: true, endereco: true })
  const title = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const finished = current >= setupSteps.length
  const step = setupSteps[Math.min(current, setupSteps.length - 1)]
  const doneHere = step.items.filter((i) => checked[i.id]).length
  const doneAll = Object.values(checked).filter(Boolean).length

  // Moving between steps puts the focus on the panel title, so keyboard and screen-reader users land on the new content.
  useEffect(() => {
    if (!moved.current) return
    title.current?.focus()
  }, [current])

  const go = (i: number) => {
    moved.current = true
    setCurrent(i)
  }

  const stepperSteps = setupSteps.map((s) => ({ title: s.title, description: s.description }))

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Primeiros passos no Ipê"
          title="Quatro etapas e a conta fica do jeito da sua empresa"
          description="Marque o que já fez e avance no seu ritmo. Dá para parar no meio e voltar depois: nada se perde."
        />
        <div className="grid grid-cols-1 gap-6 @4xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] @4xl:gap-10">
          <div className="flex flex-col gap-6">
            <Stepper steps={stepperSteps} current={current} orientation="vertical" onStepClick={go} label="Etapas da configuração" className="hidden @4xl:block" />
            <Stepper steps={stepperSteps} current={current} onStepClick={go} label="Etapas da configuração" className="@4xl:hidden" />
            <div className="flex flex-col gap-1.5 rounded-xl border border-border bg-surface p-4">
              <Progress value={doneAll} max={TOTAL_ITEMS} label="Configuração da conta" showValue />
              <p className="text-xs text-fg-subtle tabular-nums">
                {doneAll} de {TOTAL_ITEMS} tarefas feitas
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-5 @3xl:p-6">
            {finished ? (
              <div className="flex flex-col items-start gap-4">
                <span className="grid size-10 place-items-center rounded-full bg-success/14 text-success">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-5" aria-hidden />
                </span>
                <h3 ref={title} tabIndex={-1} className="text-lg font-semibold tracking-tight outline-none">
                  Tudo pronto para começar
                </h3>
                <p className="text-sm text-fg-muted">
                  A conta da Padaria Trigo Bom está configurada: {doneAll} de {TOTAL_ITEMS} tarefas feitas.
                  {doneAll < TOTAL_ITEMS && ` As ${TOTAL_ITEMS - doneAll} que faltam ficam na sua lista de pendências, no início do aplicativo.`}
                </p>
                <Button variant="secondary" onClick={() => go(0)}>
                  Revisar as etapas
                </Button>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-1.5">
                  <span className="inscription text-fg-subtle">
                    Etapa {current + 1} de {setupSteps.length}
                  </span>
                  <h3 ref={title} tabIndex={-1} className="text-lg font-semibold tracking-tight outline-none">
                    {step.title}
                  </h3>
                  <p className="text-sm text-fg-muted">{step.intro}</p>
                </div>
                <fieldset className="flex flex-col gap-1">
                  <legend className="sr-only">Tarefas da etapa {step.title}</legend>
                  {step.items.map((item) => (
                    <Checkbox
                      key={item.id}
                      checked={!!checked[item.id]}
                      onCheckedChange={(v) => setChecked((c) => ({ ...c, [item.id]: v }))}
                      label={item.label}
                      description={item.hint}
                      className="py-2.5"
                    />
                  ))}
                </fieldset>
                <div className="flex flex-col gap-1.5">
                  <Progress value={doneHere} max={step.items.length} size="sm" label={`${doneHere} de ${step.items.length} itens`} />
                  {doneHere < step.items.length && <p className="text-xs text-fg-subtle">Você pode avançar e voltar depois para os itens que faltam.</p>}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-5">
                  <Button variant="secondary" disabled={current === 0} onClick={() => go(current - 1)} leftIcon={<HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden />}>
                    Anterior
                  </Button>
                  <Button onClick={() => go(current + 1)} rightIcon={<HugeiconsIcon icon={current === setupSteps.length - 1 ? Tick02Icon : ArrowRight02Icon} aria-hidden />}>
                    {current === setupSteps.length - 1 ? 'Concluir' : 'Próxima'}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. First week: day 1 to day 5, each with what is ready that day          */
/* ---------------------------------------------------------------------- */

/** The quiet card that shows a piece of the app for each day. */
function DayCard({ title, badge, children }: { title: string; badge?: ReactNode; children: ReactNode }) {
  return (
    <div className="@container flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-background-subtle px-4 py-2.5">
        <span className="flex min-w-0 items-center gap-2 text-xs font-medium text-fg-muted">
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-primary" />
          <span className="truncate">{title}</span>
        </span>
        {badge}
      </div>
      <div className="flex flex-col gap-3 p-4">{children}</div>
    </div>
  )
}

const team: Array<{ name: string; src: string; role: string; status: string; tone: BadgeTone }> = [
  { name: 'Ana Souza', src: '/fotos/pessoas/ana.webp', role: 'Dona', status: 'Você', tone: 'neutral' },
  { name: 'Rafael Lima', src: '/fotos/pessoas/rafael.webp', role: 'Financeiro', status: 'Convite aceito', tone: 'success' },
  { name: 'Camila Rocha', src: '/fotos/pessoas/camila.webp', role: 'Caixa', status: 'Convite enviado', tone: 'warning' },
]

function AccountDay() {
  return (
    <DayCard title="Ipê · Conta da empresa" badge={<StatusBadge tone="success" dot>Conta ativa</StatusBadge>}>
      <div className="flex items-center gap-3">
        <img src="/fotos/lugares/padaria-paes.webp" alt="" width={40} height={40} loading="lazy" decoding="async" className="size-10 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-fg/10 ring-1 ring-black/10 dark:ring-white/10" />
        <span className="flex min-w-0 flex-col">
          <span className="text-sm font-medium">Padaria Trigo Bom Ltda.</span>
          <span className="text-xs text-fg-subtle tabular-nums">Agência 0001 · conta 48213-7</span>
        </span>
      </div>
      <ul className="flex flex-col divide-y divide-border border-t border-border">
        {team.map((p) => (
          <li key={p.name} className="flex items-center gap-3 py-2">
            <Avatar name={p.name} src={p.src} size="sm" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-medium">{p.name}</span>
              <span className="text-xs text-fg-subtle">{p.role}</span>
            </span>
            <StatusBadge tone={p.tone}>{p.status}</StatusBadge>
          </li>
        ))}
      </ul>
    </DayCard>
  )
}

function ChargeDay() {
  return (
    <DayCard title="Cobrança nº 0001" badge={<StatusBadge tone="info" dot>Enviada</StatusBadge>}>
      <dl className="grid grid-cols-2 gap-3">
        <div className="col-span-2 flex flex-col gap-0.5">
          <dt className="text-2xs text-fg-subtle">Cliente</dt>
          <dd className="text-sm font-medium">Mercadinho Bom Preço</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-2xs text-fg-subtle">Valor</dt>
          <dd className="text-md font-semibold tabular-nums">{brl(1280)}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-2xs text-fg-subtle">Vencimento</dt>
          <dd className="text-sm tabular-nums">02/12/2026</dd>
        </div>
      </dl>
      <ol className="flex flex-col gap-1.5 border-t border-border pt-3 text-xs">
        {[
          ['Criada', 'ter, 24/11 às 14:05'],
          ['Enviada por e-mail e mensagem', 'ter, 24/11 às 14:06'],
          ['Vista pelo cliente', 'ter, 24/11 às 14:32'],
        ].map(([what, when]) => (
          <li key={what} className="flex items-center gap-2">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5 shrink-0 text-success" aria-hidden />
            <span className="min-w-0 flex-1">{what}</span>
            <span className="shrink-0 text-fg-subtle tabular-nums">{when}</span>
          </li>
        ))}
      </ol>
      <p className="text-xs text-fg-subtle">Pix e boleto no mesmo documento: o cliente escolhe como pagar.</p>
    </DayCard>
  )
}

const reconciled: Array<{ what: string; who: string; value: number; match: string }> = [
  { what: 'Pix recebido', who: 'Mercadinho Bom Preço', value: 1280, match: 'Cobrança nº 0001' },
  { what: 'Boleto pago', who: 'Distribuidora Sul', value: -860, match: 'Fornecedores' },
  { what: 'Cartão', who: 'Vendas no balcão de 24/11', value: 342.5, match: 'Vendas' },
  { what: 'Tarifa', who: 'Boleto emitido', value: -4.9, match: 'Tarifas' },
]

function ReconcileDay() {
  return (
    <DayCard title="Extrato de 25/11" badge={<StatusBadge tone="success" dot>12 de 12 conciliados</StatusBadge>}>
      <ul className="flex flex-col divide-y divide-border">
        {reconciled.map((r) => (
          <li key={r.who} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-medium">{r.what}</span>
              <span className="text-xs text-fg-subtle">{r.who}</span>
            </span>
            <span className="flex flex-col items-end gap-0.5">
              <span className={cx('text-sm tabular-nums', r.value > 0 ? 'text-success' : 'text-fg')}>
                {r.value > 0 ? '+' : '−'} {brl(Math.abs(r.value))}
              </span>
              <span className="flex items-center gap-1 text-2xs text-fg-subtle">
                <HugeiconsIcon icon={Tick02Icon} className="size-3" aria-hidden />
                {r.match}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </DayCard>
  )
}

const weeks = [
  { label: '1 a 7/11', income: 5840, spent: 4120 },
  { label: '8 a 14/11', income: 6210, spent: 3980 },
  { label: '15 a 21/11', income: 7120, spent: 4460 },
  { label: '22 a 26/11', income: 5210, spent: 3360 },
]

function ReportDay() {
  const max = Math.max(...weeks.map((w) => w.income))
  return (
    <DayCard title="Relatório de novembro" badge={<span className="text-2xs text-fg-subtle tabular-nums">01/11 a 26/11</span>}>
      <dl className="grid grid-cols-3 gap-2">
        {[
          ['Entradas', 24380],
          ['Saídas', 15920],
          ['Resultado', 8460],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col gap-0.5 rounded-lg border border-border bg-background p-2.5">
            <dt className="text-2xs text-fg-subtle">{k}</dt>
            <dd className={cx('text-sm font-semibold tabular-nums', k === 'Resultado' && 'text-success')}>{brl(v as number)}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xs text-fg-subtle">
          Entradas e saídas por semana
          <span className="flex items-center gap-1">
            <span aria-hidden className="size-2 rounded-full bg-chart-1" />
            entradas
          </span>
          <span className="flex items-center gap-1">
            <span aria-hidden className="size-2 rounded-full bg-chart-3" />
            saídas
          </span>
        </span>
        <ul className="flex flex-col gap-2">
          {weeks.map((w) => (
            <li key={w.label} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-2 text-2xs">
              <span className="text-fg-muted tabular-nums">{w.label}</span>
              <span className="flex flex-col gap-1">
                <span className="flex items-center gap-2">
                  <span className="h-1.5 rounded-full bg-chart-1" style={{ width: `${(w.income / max) * 75}%` }} />
                  <span className="tabular-nums">{brl(w.income)}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-1.5 rounded-full bg-chart-3" style={{ width: `${(w.spent / max) * 75}%` }} />
                  <span className="text-fg-subtle tabular-nums">{brl(w.spent)}</span>
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </DayCard>
  )
}

function RemindersDay() {
  return (
    <DayCard title="Lembretes automáticos" badge={<StatusBadge tone="success" dot>Ligados</StatusBadge>}>
      <ul className="flex flex-col gap-2">
        {['3 dias antes do vencimento', 'No dia do vencimento, às 9h', '2 dias depois, se o cliente não pagar'].map((r) => (
          <li key={r} className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 shrink-0 text-success" aria-hidden />
            {r}
          </li>
        ))}
      </ul>
      <p className="rounded-lg bg-primary/8 px-3 py-2 text-xs text-fg-muted">
        Próximo envio: segunda, 30/11, para 4 clientes com boletos vencendo em 03/12.
      </p>
    </DayCard>
  )
}

const week: Array<{ id: string; day: string; date: string; title: string; text: string; time: string; Card: () => ReactNode }> = [
  { id: 'dia-1', day: 'Dia 1', date: 'Seg, 23/11', title: 'Conta criada e equipe convidada', text: 'Você entra, confirma os dados da empresa e chama quem trabalha com você. Cada pessoa recebe um convite por e-mail e escolhe a própria senha.', time: '15 minutos', Card: AccountDay },
  { id: 'dia-2', day: 'Dia 2', date: 'Ter, 24/11', title: 'Primeira cobrança enviada', text: 'Escolha o cliente, digite o valor e mande por e-mail e mensagem. Você vê quando ele abre, e ele paga por Pix ou boleto.', time: '5 minutos', Card: ChargeDay },
  { id: 'dia-3', day: 'Dia 3', date: 'Qua, 25/11', title: 'Extrato conciliado', text: 'Os pagamentos que caíram já aparecem ligados às cobranças e às categorias. Você só confere o que o sistema não reconheceu.', time: '10 minutos', Card: ReconcileDay },
  { id: 'dia-4', day: 'Dia 4', date: 'Qui, 26/11', title: 'Relatório do mês', text: 'Entradas, saídas e o resultado de novembro até agora, semana a semana, prontos para mandar ao contador com um clique.', time: '2 minutos', Card: ReportDay },
  { id: 'dia-5', day: 'Dia 5', date: 'Sex, 27/11', title: 'Lembretes automáticos ligados', text: 'A partir de agora, os clientes recebem um aviso antes do vencimento e outro se esquecerem de pagar. Você para de cobrar um por um.', time: '3 minutos', Card: RemindersDay },
]

/** A day 1 to day 5 trail (tabs); each day shows what is ready as a small piece of the app. Moves every 5 s until someone picks a day. */
export function HowFirstWeek() {
  const base = useId()
  const [manual, setManual] = useState(false)
  const [held, setHeld] = useState(false)
  const { ref, index, setIndex, progress, reduce } = useAutoplay<HTMLElement>(week.length, { interval: 5000, paused: manual || held })
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const scroller = useRef<HTMLDivElement>(null)
  const day = week[index]
  const Card = day.Card
  const last = week.length - 1

  // On narrow screens the trail scrolls sideways: keep the chosen day in view, moving only the trail.
  useEffect(() => {
    const box = scroller.current
    const el = tabs.current[index]
    if (!box || !el || box.scrollWidth <= box.clientWidth) return
    const start = el.offsetLeft
    const end = start + el.offsetWidth
    const behavior = reduce ? 'auto' : 'smooth'
    if (start < box.scrollLeft) box.scrollTo({ left: start - 16, behavior })
    else if (end > box.scrollLeft + box.clientWidth) box.scrollTo({ left: end - box.clientWidth + 16, behavior })
  }, [index, reduce])

  const choose = (i: number) => {
    setIndex(i)
    setManual(true)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = e.key === 'ArrowRight' ? (i === last ? 0 : i + 1) : e.key === 'ArrowLeft' ? (i === 0 ? last : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1
    if (next < 0) return
    e.preventDefault()
    choose(next)
    tabs.current[next]?.focus()
  }

  const hold = {
    onPointerEnter: () => setHeld(true),
    onPointerLeave: () => setHeld(false),
    onFocus: () => setHeld(true),
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false)
    },
  }
  const status = reduce
    ? 'Escolha um dia para ver o que fica pronto.'
    : manual
      ? 'Você escolheu o dia. O avanço automático parou.'
      : held
        ? 'Pausado enquanto você lê.'
        : 'Os dias avançam sozinhos a cada 5 s.'

  return (
    <section ref={ref} aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          align="center"
          eyebrow="A primeira semana"
          title="Em cinco dias, o financeiro da empresa anda sozinho"
          description="Um pouco por dia, cerca de 35 minutos no total. Veja o que fica pronto em cada um."
        />

        <div className="flex flex-col gap-2">
          <div ref={scroller} className="-mx-4 overflow-x-auto px-4 scrollbar-none @3xl:mx-0 @3xl:px-0" {...hold}>
            <div role="tablist" aria-label="Dias da primeira semana" className="relative flex w-max min-w-full">
              {week.map((d, i) => {
                const selected = i === index
                const done = i < index
                return (
                  <button
                    key={d.id}
                    ref={(el) => {
                      tabs.current[i] = el
                    }}
                    type="button"
                    role="tab"
                    id={`${base}-tab-${d.id}`}
                    aria-selected={selected}
                    aria-controls={`${base}-panel`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => choose(i)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    className="group relative flex w-32 shrink-0 flex-col items-center gap-2 rounded-lg px-2 pt-3 pb-4 text-center outline-offset-[-2px] @3xl:w-auto @3xl:flex-1"
                  >
                    {i > 0 && <span aria-hidden className={cx('absolute top-7 right-1/2 left-0 h-px transition-colors duration-300', i <= index ? 'bg-primary' : 'bg-border-strong')} />}
                    {i < last && <span aria-hidden className={cx('absolute top-7 right-0 left-1/2 h-px transition-colors duration-300', i < index ? 'bg-primary' : 'bg-border-strong')} />}
                    <span
                      aria-hidden
                      className={cx(
                        'relative grid size-8 place-items-center rounded-full border text-xs font-semibold tabular-nums transition-colors duration-200',
                        selected ? 'border-primary bg-primary text-primary-fg' : done ? 'border-primary bg-surface text-primary-emphasis' : 'border-border-strong bg-surface text-fg-subtle group-hover:text-fg',
                      )}
                    >
                      {done ? <HugeiconsIcon icon={Tick02Icon} className="size-3.5" strokeWidth={2.5} aria-hidden /> : i + 1}
                    </span>
                    <span className={cx('text-sm font-medium', selected ? 'text-fg' : 'text-fg-muted group-hover:text-fg')}>{d.day}</span>
                    <span className="text-xs text-fg-subtle tabular-nums">{d.date}</span>
                    {selected && !manual && !reduce && <ProgressLine progress={progress} className="absolute inset-x-6 bottom-0" />}
                  </button>
                )
              })}
            </div>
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

        <div id={`${base}-panel`} role="tabpanel" tabIndex={0} aria-labelledby={`${base}-tab-${day.id}`} className="rounded-2xl border border-border bg-background-subtle p-4 @3xl:p-6" {...hold}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={day.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 gap-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] @3xl:items-center @3xl:gap-8"
            >
              <div className="flex flex-col items-start gap-3">
                <span className="inscription text-fg-subtle">
                  {day.day} · {day.date}
                </span>
                <h3 className="text-lg font-semibold tracking-tight text-balance">{day.title}</h3>
                <p className="text-sm text-fg-muted">{day.text}</p>
                <span className="rounded-md bg-muted px-2 py-1 text-xs text-fg-muted">Tempo que você gasta: {day.time}</span>
              </div>
              <Card />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

/**
 * How-it-works sections: the step by step of a service, in three variations.
 * Three steps joined by a stroke that draws itself, setup steps with a
 * checklist and a details panel, and a first-week trail of what each day delivers.
 */
export default function HowItWorksSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        {
          id: 'conector',
          label: 'Passos com conector',
          description: 'Três passos para abrir uma conta PJ ligados por um traço que se desenha quando a seção aparece; cada número acende na sua vez.',
          Component: HowConnector,
        },
        {
          id: 'etapas',
          label: 'Etapas com detalhes',
          description: 'Etapas com uma lista de tarefas para marcar, Anterior e Próxima, progresso geral e um estado de conclusão.',
          Component: HowSteps,
        },
        {
          id: 'semana',
          label: 'Primeira semana',
          description: 'Uma trilha do dia 1 ao dia 5 que avança sozinha até alguém escolher; cada dia mostra o que fica pronto.',
          Component: HowFirstWeek,
        },
      ]}
    />
  )
}
