import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Alert02Icon,
  ArrowRight02Icon,
  Calendar03Icon,
  ChartLineData01Icon,
  CheckmarkCircle02Icon,
  Folder01Icon,
  Location01Icon,
  PlayIcon,
  Tick02Icon,
} from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'motion/react'
import { AvatarStack } from '../../components/avatar/Avatar'
import { Button } from '../../components/button/Button'
import type { DateRange } from '../../components/date-picker/Calendar'
import { DatePicker } from '../../components/date-picker/DatePicker'
import { BrowserFrame } from '../../components/device-frame/DeviceFrame'
import { Field, Input } from '../../components/input/Input'
import { NumberField } from '../../components/number-field/NumberField'
import { Rating } from '../../components/rating/Rating'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { BrandMark, PauseButton, ProgressLine, SectionVariants, brl, cx, useAutoplay, ScreenTitle } from '../sections'

/* Dados de exemplo (fictícios). O "hoje" da demo é fixo: 21/11/2026, nunca new Date() na renderização. */
const TODAY = new Date(2026, 10, 21)
const DAY = 86_400_000
const shortDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v)

/* ---------------------------------------------------------------------- */
/* 1. Product window: copy beside an app window whose sidebar switches views */
/* ---------------------------------------------------------------------- */

type ViewId = 'projetos' | 'agenda' | 'relatorios'
const views: Array<{ id: ViewId; label: string; icon: typeof Folder01Icon }> = [
  { id: 'projetos', label: 'Projetos', icon: Folder01Icon },
  { id: 'agenda', label: 'Agenda', icon: Calendar03Icon },
  { id: 'relatorios', label: 'Relatórios', icon: ChartLineData01Icon },
]

const projects = [
  { name: 'Site institucional', client: 'Clínica Bem Viver', progress: 72, due: '28/11', status: 'Em dia' },
  { name: 'Campanha de Natal', client: 'Padaria Trigo Bom', progress: 45, due: '05/12', status: 'Atenção' },
  { name: 'Identidade visual', client: 'Café Serra Azul', progress: 90, due: '24/11', status: 'Em dia' },
  { name: 'Loja virtual', client: 'Ótica Visão Clara', progress: 18, due: '19/12', status: 'Atrasado' },
] as const
const statusTone = { 'Em dia': 'bg-success/14 text-success', Atenção: 'bg-warning/14 text-warning', Atrasado: 'bg-error/14 text-error' }

const agenda = [
  { time: 'Seg 23/11 · 09:30', title: 'Revisão do site com a Clínica Bem Viver', who: 'Ana e Rafael' },
  { time: 'Ter 24/11 · 14:00', title: 'Entrega da identidade visual', who: 'Camila' },
  { time: 'Qua 25/11 · 10:00', title: 'Briefing da campanha de Natal', who: 'Equipe toda' },
  { time: 'Sex 27/11 · 16:30', title: 'Fechamento das horas do mês', who: 'Lucas' },
]

const hours = [
  { client: 'Clínica Bem Viver', value: 128 },
  { client: 'Padaria Trigo Bom', value: 96 },
  { client: 'Café Serra Azul', value: 112 },
  { client: 'Ótica Visão Clara', value: 76 },
]

const team = [
  { name: 'Ana Souza', src: '/fotos/pessoas/ana.webp' },
  { name: 'Rafael Lima', src: '/fotos/pessoas/rafael.webp' },
  { name: 'Camila Rocha', src: '/fotos/pessoas/camila.webp' },
  { name: 'Lucas Martins', src: '/fotos/pessoas/lucas.webp' },
]

function ProjectsView() {
  return (
    <ul className="flex flex-col divide-y divide-border">
      {projects.map((p) => (
        <li key={p.name} className="flex flex-col gap-2 py-2.5 @md:flex-row @md:items-center @md:gap-3">
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium">{p.name}</span>
            <span className="truncate text-xs text-fg-subtle">{p.client}</span>
          </span>
          <span className="flex items-center gap-3">
            <span className="flex w-24 items-center gap-2">
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${p.progress}%` }} />
              </span>
              <span className="w-8 text-right text-2xs text-fg-subtle tabular-nums">{p.progress}%</span>
            </span>
            <span className="w-12 text-xs text-fg-muted tabular-nums">{p.due}</span>
            <span className={cx('rounded-sm px-1.5 py-0.5 text-2xs font-medium', statusTone[p.status])}>{p.status}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

function AgendaView() {
  return (
    <ol className="flex flex-col gap-2">
      {agenda.map((e) => (
        <li key={e.time} className="flex gap-3 rounded-lg border border-border bg-surface p-2.5">
          <span aria-hidden className="w-1 shrink-0 rounded-full bg-primary/60" />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-2xs text-fg-subtle tabular-nums">{e.time}</span>
            <span className="text-sm font-medium">{e.title}</span>
            <span className="text-xs text-fg-muted">{e.who}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}

function ReportsView() {
  const max = Math.max(...hours.map((h) => h.value))
  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-3 gap-2">
        {[
          ['Horas no mês', '412 h'],
          ['Faturado', 'R$ 86,4 mil'],
          ['Margem', '38%'],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col gap-0.5 rounded-lg border border-border bg-surface p-2.5">
            <dt className="text-2xs text-fg-subtle">{k}</dt>
            <dd className="text-sm font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-fg-muted">Horas por cliente em novembro</span>
        <ul className="flex flex-col gap-1.5">
          {hours.map((h) => (
            <li key={h.client} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] items-center gap-2 text-xs">
              <span className="truncate text-fg-muted">{h.client}</span>
              <span className="h-2 overflow-hidden rounded-full bg-muted">
                <span className="block h-full rounded-full bg-chart-1" style={{ width: `${(h.value / max) * 100}%` }} />
              </span>
              <span className="w-10 text-right tabular-nums">{h.value} h</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** Split hero: the copy on one side, the product on the other, touring its own views until someone takes over. */
export function HeroProductWindow() {
  const base = useId()
  const [manual, setManual] = useState(false)
  const [held, setHeld] = useState(false)
  const { ref, index, setIndex, progress, reduce } = useAutoplay<HTMLDivElement>(views.length, { interval: 4500, paused: manual || held })
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const view = views[index]

  const choose = (i: number) => {
    setIndex(i)
    setManual(true)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = views.length - 1
    const next =
      e.key === 'ArrowDown' || e.key === 'ArrowRight'
        ? i === last
          ? 0
          : i + 1
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
          ? i === 0
            ? last
            : i - 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : -1
    if (next < 0) return
    e.preventDefault()
    choose(next)
    tabs.current[next]?.focus()
  }

  return (
    <div className="@container flex flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 @3xl:px-8">
          <BrandMark name="Trama" />
          <nav aria-label="Principal" className="ml-6 hidden items-center gap-1 @3xl:flex">
            {['Recursos', 'Preços', 'Clientes'].map((l) => (
              <a key={l} href="#" onClick={(e) => e.preventDefault()} className="rounded-md px-2.5 py-1.5 text-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg">
                {l}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            {/* On the narrowest frames (small phones) the header keeps only the main action. */}
            <span className="hidden @[20rem]:inline-flex">
              <Button size="sm" variant="ghost">
                Entrar
              </Button>
            </span>
            <Button size="sm">Testar grátis</Button>
          </div>
        </div>
      </header>

      <section aria-labelledby={`${base}-title`} className="overflow-hidden">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-10 pb-14 @3xl:px-8 @5xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] @5xl:items-center @5xl:py-16">
          <div className="flex flex-col items-start gap-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface py-1 pr-3 pl-1 text-xs text-fg-muted">
              <span className="rounded-full bg-primary/14 px-2 py-0.5 text-2xs font-medium text-primary-emphasis">Novo</span>
              Relatórios de horas por cliente
            </span>
            <ScreenTitle id={`${base}-title`} className="text-3xl font-semibold tracking-tight text-balance @5xl:text-4xl">
              Os projetos da sua agência num lugar só, do briefing à fatura
            </ScreenTitle>
            <p className="max-w-lg text-base text-fg-muted">
              Prazos, horas e custos de cada cliente sempre à vista. A equipe sabe o que fazer hoje, e você sabe quanto cada projeto rende.
            </p>
            <div className="flex w-full flex-col gap-2 @md:w-auto @md:flex-row">
              <Button size="lg" rightIcon={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden />}>
                Testar grátis por 14 dias
              </Button>
              <Button
                size="lg"
                variant="secondary"
                leftIcon={<HugeiconsIcon icon={PlayIcon} aria-hidden />}
                onClick={() => {
                  // Replays the tour from the first screen and brings the window into view (below the copy on phones).
                  setManual(false)
                  setIndex(0)
                  ref.current?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
                }}
              >
                Ver demonstração
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <AvatarStack people={team} size="sm" label="Usado por 3.200 equipes" />
              <span className="flex items-center gap-2 text-xs text-fg-muted">
                <Rating label="Nota média dos clientes" value={4.8} readOnly size="sm" />
                4,8 de 5 em 1.240 avaliações
              </span>
            </div>
          </div>

          <div
            ref={ref}
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setHeld(false)}
            className="flex min-w-0 flex-col gap-2"
          >
            <BrowserFrame url="app.trama.example" label="Prévia do Trama: projetos, agenda e relatórios">
              <div className="flex min-h-72 flex-col @xl:flex-row">
                <div
                  role="tablist"
                  aria-label="Telas do Trama"
                  aria-orientation="vertical"
                  className="flex shrink-0 gap-1 overflow-x-auto border-b border-border bg-background-subtle p-2 [scrollbar-width:none] @xl:w-40 @xl:flex-col @xl:border-r @xl:border-b-0"
                >
                  {views.map((v, i) => {
                    const selected = i === index
                    return (
                      <button
                        key={v.id}
                        ref={(el) => {
                          tabs.current[i] = el
                        }}
                        type="button"
                        role="tab"
                        id={`${base}-tab-${v.id}`}
                        aria-selected={selected}
                        aria-controls={`${base}-panel`}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => choose(i)}
                        onKeyDown={(e) => onKeyDown(e, i)}
                        className={cx(
                          'relative flex h-control-md shrink-0 flex-col justify-center gap-1 rounded-md px-2.5 text-left text-sm transition-colors',
                          selected ? 'bg-surface-elevated text-fg shadow-xs' : 'text-fg-muted hover:bg-muted hover:text-fg',
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <HugeiconsIcon icon={v.icon} className="size-4" aria-hidden />
                          {v.label}
                        </span>
                        {selected && !manual && <ProgressLine progress={progress} className="absolute inset-x-2.5 bottom-1" />}
                      </button>
                    )
                  })}
                </div>
                <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${view.id}`} className="min-w-0 flex-1 p-3 @xl:p-4">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={view.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
                      {view.id === 'projetos' ? <ProjectsView /> : view.id === 'agenda' ? <AgendaView /> : <ReportsView />}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </BrowserFrame>
            <div className="flex items-center justify-between gap-2 px-1">
              <p className="text-xs text-fg-subtle">{manual ? 'Você escolheu a tela. O passeio automático parou.' : 'As telas se alternam sozinhas. Clique em uma para escolher.'}</p>
              <PauseButton
                paused={manual}
                onPausedChange={(p) => {
                  setManual(p)
                  if (!p) setIndex(index)
                }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Flip word: a headline whose last word changes, with a matching template */
/* ---------------------------------------------------------------------- */

const businesses = [
  {
    id: 'padaria',
    word: 'padaria',
    name: 'Padaria Trigo Bom',
    photo: { src: '/fotos/lugares/padaria-paes.webp', width: 640, height: 360, alt: 'Cesta de pães franceses' },
    items: ['Pães de fermentação natural', 'Encomendas para festas', 'Café da manhã aos sábados'],
    hours: 'Todos os dias, das 6h às 20h',
  },
  {
    id: 'cafeteria',
    word: 'cafeteria',
    name: 'Café Serra Azul',
    photo: { src: '/fotos/cafe/cafe-coado.webp', width: 1200, height: 900, alt: 'Café passado no coador' },
    items: ['Cafés especiais do sul de Minas', 'Grãos moídos na hora', 'Bolos da casa'],
    hours: 'Segunda a sábado, das 7h às 19h',
  },
  {
    id: 'pousada',
    word: 'pousada',
    name: 'Pousada Lago Azul',
    photo: { src: '/fotos/viagens/gramado.webp', width: 1600, height: 900, alt: 'Lago com pedalinhos em Gramado' },
    items: ['Doze suítes com lareira', 'Café colonial incluído', 'A 5 minutos do centro'],
    hours: 'Recepção 24 horas',
  },
  {
    id: 'loja',
    word: 'loja',
    name: 'Loja Maré',
    photo: { src: '/fotos/produtos/mochila.webp', width: 600, height: 450, alt: 'Mochila verde-escura' },
    items: ['Mochilas e acessórios de lona', 'Entrega para todo o Brasil', 'Troca grátis em 30 dias'],
    hours: 'Pedidos pelo site a qualquer hora',
  },
] as const

/** Centred hero: the business type in the headline changes by itself; the template below follows it. */
export function HeroFlipWord() {
  const base = useId()
  const [manual, setManual] = useState(false)
  const { ref, index, setIndex } = useAutoplay<HTMLElement>(businesses.length, { interval: 2600, paused: manual })
  const biz = businesses[index]
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState<{ email: string; template: string } | null>(null)
  const emailRef = useRef<HTMLInputElement>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const value = email.trim()
    if (!value) setError('Informe o seu e-mail para receber o modelo.')
    else if (!isEmail(value)) setError('Confira o e-mail: parece faltar o @ ou o domínio (como .com.br).')
    else {
      setError(null)
      setSent({ email: value, template: biz.name })
      setManual(true)
      return
    }
    emailRef.current?.focus()
  }

  return (
    <section ref={ref} aria-labelledby={`${base}-title`} className="@container relative overflow-hidden">
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-construction opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 pt-12 pb-14 text-center @3xl:pt-16">
        <BrandMark name="Quintal" />
        <ScreenTitle id={`${base}-title`} className="text-3xl font-semibold tracking-tight text-balance @5xl:text-4xl">
          <span className="sr-only">Um site pronto para o seu negócio</span>
          <span aria-hidden>
            Um site pronto para a sua{' '}
            <span className="relative inline-grid overflow-hidden align-bottom text-primary-emphasis">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={biz.word}
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '-100%', opacity: 0 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="col-start-1 row-start-1"
                >
                  {biz.word}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
        </ScreenTitle>
        <p className="max-w-xl text-base text-fg-muted">Escolha um modelo, troque as fotos e os textos e publique hoje, com domínio próprio e sem escrever código.</p>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <SegmentedControl
            label="Tipo de negócio"
            size="sm"
            value={biz.id}
            onValueChange={(id) => {
              setIndex(businesses.findIndex((b) => b.id === id))
              setManual(true)
            }}
            options={businesses.map((b) => ({ value: b.id, label: b.word[0].toUpperCase() + b.word.slice(1) }))}
          />
          <PauseButton paused={manual} onPausedChange={setManual} />
        </div>

        <figure className="m-0 grid w-full max-w-3xl overflow-hidden rounded-2xl border border-border-strong bg-surface text-left shadow-lg @2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.img
              key={biz.photo.src}
              src={biz.photo.src}
              width={biz.photo.width}
              height={biz.photo.height}
              alt={biz.photo.alt}
              loading="lazy"
              decoding="async"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="aspect-video h-full w-full object-cover @2xl:aspect-auto"
            />
          </AnimatePresence>
          <figcaption className="flex flex-col gap-3 p-5">
            <span className="inscription text-fg-subtle">Modelo {biz.word}</span>
            <span className="text-md font-semibold tracking-tight">{biz.name}</span>
            <ul className="flex flex-col gap-1.5 text-sm text-fg-muted">
              {biz.items.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <HugeiconsIcon icon={Tick02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
            <span className="mt-auto text-xs text-fg-subtle">{biz.hours}</span>
          </figcaption>
        </figure>

        {sent ? (
          <div role="status" className="flex w-full max-w-md flex-col items-center gap-2 rounded-xl border border-success/30 bg-surface p-4">
            <span className="flex items-center gap-2 text-sm font-medium">
              <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 text-success" aria-hidden />
              Modelo enviado
            </span>
            <p className="text-sm text-fg-muted">
              O modelo da {sent.template} está em <strong className="font-medium break-all text-fg">{sent.email}</strong>. Abra o link para começar a editar.
            </p>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setSent(null)
                setEmail('')
              }}
            >
              Escolher outro modelo
            </Button>
          </div>
        ) : (
          <form noValidate onSubmit={submit} className="flex w-full max-w-md flex-col gap-2 text-left">
            <Field label={`Receba o modelo de ${biz.word} no seu e-mail`} error={error ?? undefined}>
              {(f) => (
                <div className="flex flex-col gap-2 @md:flex-row">
                  <Input
                    {...f}
                    ref={emailRef}
                    type="email"
                    autoComplete="email"
                    placeholder="voce@seunegocio.com.br"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (error) setError(null)
                    }}
                    className="flex-1"
                  />
                  <Button type="submit">Usar este modelo</Button>
                </div>
              )}
            </Field>
            <p className="text-xs text-fg-subtle">Grátis por 30 dias. Você só escolhe um plano se quiser publicar.</p>
          </form>
        )}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Booking: full-bleed photo, a stay switch and a date search            */
/* ---------------------------------------------------------------------- */

const stays = [
  {
    id: 'chale',
    label: 'Chalé na serra',
    place: 'Gramado, RS',
    nightly: 590,
    maxGuests: 4,
    photo: { src: '/fotos/viagens/gramado.webp', alt: 'Lago com pedalinhos em Gramado' },
  },
  {
    id: 'cerrado',
    label: 'Casa no cerrado',
    place: 'Alto Paraíso de Goiás, GO',
    nightly: 480,
    maxGuests: 6,
    photo: { src: '/fotos/viagens/chapada-dos-veadeiros.webp', alt: 'Cachoeira na Chapada dos Veadeiros' },
  },
  {
    id: 'praia',
    label: 'Bangalô na praia',
    place: 'Fernando de Noronha, PE',
    nightly: 890,
    maxGuests: 2,
    photo: { src: '/fotos/viagens/fernando-de-noronha.webp', alt: 'Morro Dois Irmãos, em Fernando de Noronha' },
  },
] as const
type StayId = (typeof stays)[number]['id']
const CLEANING_FEE = 150
const MIN_NIGHTS = 2

/** Booking hero: the photo is the place; the card searches dates and prices the stay. */
export function HeroBooking() {
  const base = useId()
  const [stayId, setStayId] = useState<StayId>('chale')
  const stay = stays.find((s) => s.id === stayId) ?? stays[0]
  const [range, setRange] = useState<DateRange | null>(null)
  const [guests, setGuests] = useState(2)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'checking' | 'available' | 'requested'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const nights = range?.end ? Math.round((range.end.getTime() - range.start.getTime()) / DAY) : 0
  const total = nights * stay.nightly + CLEANING_FEE

  const reset = () => {
    if (timer.current) clearTimeout(timer.current)
    setStatus('idle')
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!range) return setError('Escolha as datas de entrada e de saída.')
    if (!range.end) return setError('Escolha também a data de saída.')
    if (nights < MIN_NIGHTS) return setError(`A estadia mínima é de ${MIN_NIGHTS} noites.`)
    setError(null)
    setStatus('checking')
    timer.current = setTimeout(() => setStatus('available'), 700)
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container relative isolate flex min-h-[640px] flex-col overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.img
          key={stay.photo.src}
          src={stay.photo.src}
          width={1600}
          height={900}
          alt={stay.photo.alt}
          loading="lazy"
          decoding="async"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0 -z-20 size-full object-cover"
        />
      </AnimatePresence>
      <span aria-hidden className="absolute inset-0 -z-10 bg-background/70 @4xl:bg-linear-to-r @4xl:from-background/95 @4xl:via-background/70 @4xl:to-background/10" />

      <header className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 @3xl:px-8">
        <BrandMark name="Refúgios" />
        <Button size="sm" variant="secondary">
          Entrar
        </Button>
      </header>

      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-4 pt-6 pb-12 @3xl:px-8 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
        <div className="flex flex-col items-start gap-4">
          <ScreenTitle id={`${base}-title`} className="text-3xl font-semibold tracking-tight text-balance @5xl:text-4xl">
            Fins de semana longe da cidade, a poucas horas de casa
          </ScreenTitle>
          <p className="max-w-md text-base text-fg-muted">Chalés, casas e bangalôs escolhidos um a um, com café da manhã e cancelamento grátis até 7 dias antes.</p>
          <SegmentedControl<StayId>
            label="Tipo de hospedagem"
            size="sm"
            value={stayId}
            onValueChange={(id) => {
              setStayId(id)
              setGuests((g) => Math.min(g, stays.find((s) => s.id === id)?.maxGuests ?? g))
              reset()
            }}
            options={stays.map((s) => ({ value: s.id, label: s.label }))}
          />
          <p className="flex items-center gap-1.5 text-sm text-fg-muted">
            <HugeiconsIcon icon={Location01Icon} className="size-4" aria-hidden />
            {stay.place} · a partir de <strong className="font-semibold text-fg tabular-nums">{brl(stay.nightly)}</strong> por noite
          </p>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-border-strong bg-surface/95 p-4 shadow-lg backdrop-blur @md:p-5">
          <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            <span className="text-md font-semibold tracking-tight">{stay.label}</span>
            <div className="flex flex-col gap-1.5">
              <DatePicker
                mode="range"
                label="Entrada e saída"
                placeholder="Escolha as datas"
                presets={false}
                min={TODAY}
                value={range}
                onChange={(r) => {
                  setRange(r)
                  setError(null)
                  reset()
                }}
              />
              {error && (
                <p id={`${base}-error`} role="alert" className="flex items-center gap-1.5 text-xs text-error">
                  <HugeiconsIcon icon={Alert02Icon} className="size-3.5 shrink-0" aria-hidden />
                  {error}
                </p>
              )}
            </div>
            <NumberField
              label="Hóspedes"
              value={guests}
              min={1}
              max={stay.maxGuests}
              onValueChange={(g) => {
                setGuests(g)
                reset()
              }}
              hint={`Até ${stay.maxGuests} pessoas nesta hospedagem.`}
            />
            <Button type="submit" loading={status === 'checking'} fullWidth>
              Ver disponibilidade
            </Button>
          </form>

          <div aria-live="polite">
            {status === 'available' && range?.end && (
              <div className="flex flex-col gap-3 border-t border-border pt-4">
                <span className="flex items-center gap-2 text-sm font-medium">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 text-success" aria-hidden />
                  Disponível de {shortDate.format(range.start)} a {shortDate.format(range.end)}
                </span>
                <dl className="flex flex-col gap-1 text-sm">
                  <div className="flex justify-between gap-2 text-fg-muted">
                    <dt>
                      {nights} noites × {brl(stay.nightly)}
                    </dt>
                    <dd className="tabular-nums">{brl(nights * stay.nightly)}</dd>
                  </div>
                  <div className="flex justify-between gap-2 text-fg-muted">
                    <dt>Taxa de limpeza</dt>
                    <dd className="tabular-nums">{brl(CLEANING_FEE)}</dd>
                  </div>
                  <div className="flex justify-between gap-2 font-semibold">
                    <dt>Total para {guests} {guests === 1 ? 'hóspede' : 'hóspedes'}</dt>
                    <dd className="tabular-nums">{brl(total)}</dd>
                  </div>
                </dl>
                <Button variant="secondary" onClick={() => setStatus('requested')}>
                  Pedir reserva
                </Button>
              </div>
            )}
            {status === 'requested' && (
              <p className="flex items-start gap-2 border-t border-border pt-4 text-sm text-fg-muted">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                Pedido enviado. O anfitrião confirma em até 2 horas, e você só paga depois disso.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Hero sections: the first block of a website, in three variations. A split
 * hero touring the product, a centred hero whose headline changes word with a
 * matching template, and a booking hero over a full-bleed photo.
 */
export default function HeroSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'janela', label: 'Janela do produto', description: 'Texto ao lado de uma janela do produto que alterna entre as telas sozinha até alguém escolher uma.', Component: HeroProductWindow },
        { id: 'palavra', label: 'Palavra que troca', description: 'Título com uma palavra que troca sozinha, um modelo que acompanha a palavra e um cadastro por e-mail.', Component: HeroFlipWord },
        { id: 'reserva', label: 'Reserva com foto', description: 'Foto em tela cheia que muda com o tipo de hospedagem e uma busca de datas que calcula o valor da estadia.', Component: HeroBooking },
      ]}
    />
  )
}
