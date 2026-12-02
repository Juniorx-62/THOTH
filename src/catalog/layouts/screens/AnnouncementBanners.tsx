import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, Cancel01Icon, CheckmarkCircle02Icon, Clock01Icon, CookieIcon, Location01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion, useInView, useReducedMotionConfig } from 'motion/react'
import { AvatarStack } from '../../components/avatar/Avatar'
import { StatusBadge } from '../../components/badge/StatusBadge'
import { Button, buttonClasses } from '../../components/button/Button'
import { CopyButton } from '../../components/button/CopyButton'
import { TextField } from '../../components/input/Input'
import { Meter } from '../../components/progress/Progress'
import { Switch } from '../../components/switch/Switch'
import { Tooltip } from '../../components/tooltip/Tooltip'
import { BrandMark, SectionVariants, brl, cx, scrollToElement } from '../sections'

/* Dados de exemplo (fictícios). O "hoje" da demo é sábado, 21/11/2026; nada usa a data real na renderização. */

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v)
const stay = (e: MouseEvent<HTMLAnchorElement>) => e.preventDefault()
const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? ''
const listPt = (items: string[]) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`)
const ease: [number, number, number, number] = [0.16, 1, 0.3, 1]

/* ---------------------------------------------------------------------- */
/* 1. Announcement bar with a countdown, dismissible                       */
/* ---------------------------------------------------------------------- */

/** 2 d 14 h 05 min 09 s: the same on the server and in the first render. */
const LAUNCH_LEFT = 2 * 86_400 + 14 * 3_600 + 5 * 60 + 9

const pad = (n: number) => String(n).padStart(2, '0')
const parts = (s: number) => ({ d: Math.floor(s / 86_400), h: Math.floor((s % 86_400) / 3_600), m: Math.floor((s % 3_600) / 60), s: s % 60 })
const shortLeft = (total: number) => {
  const { d, h, m, s } = parts(total)
  return `${d} d ${pad(h)} h ${pad(m)} min ${pad(s)} s`
}
const longLeft = (total: number) => {
  const { d, h, m, s } = parts(total)
  const unit = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
  return `${unit(d, 'dia', 'dias')}, ${unit(h, 'hora', 'horas')}, ${unit(m, 'minuto', 'minutos')} e ${unit(s, 'segundo', 'segundos')}`
}

/** Seconds left, counted from when the page mounted. It only ticks while on screen, and never drifts. */
function useCountdown(start: number) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const [left, setLeft] = useState(start)
  const mountedAt = useRef<number | null>(null)
  useEffect(() => {
    if (mountedAt.current === null) mountedAt.current = Date.now()
    if (!inView) return
    const tick = () => setLeft(Math.max(0, start - Math.floor((Date.now() - (mountedAt.current ?? Date.now())) / 1000)))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [inView, start])
  return { ref, left }
}

const news = [
  { date: '17/11/2026', title: 'Exportação direta para o contador', text: 'O livro-caixa do mês vai para o escritório de contabilidade em um clique, no formato que ele já usa.', fresh: true },
  { date: '10/11/2026', title: 'Dois bancos na mesma conciliação', text: 'Junte o extrato da conta da loja e o da maquininha e confira tudo numa lista só.', fresh: false },
  { date: '03/11/2026', title: 'Lembrete de impostos no celular', text: 'Um aviso três dias antes do vencimento do DAS, com o valor e o código para pagar.', fresh: false },
]

/** A dismissible announcement bar at the top of a sample page, with a link and a launch countdown. */
export function BannerAnnouncement() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const { ref, left } = useCountdown(LAUNCH_LEFT)
  const [visible, setVisible] = useState(true)
  const focusAfter = useRef<'banner' | 'reopen' | null>(null)
  const bannerRef = useRef<HTMLDivElement>(null)
  const reopenRef = useRef<HTMLButtonElement>(null)
  const newsRef = useRef<HTMLHeadingElement>(null)
  const newsId = `${base}-news`

  // After closing, focus goes to "Mostrar o aviso de novo"; after reopening, to the bar's close button.
  useEffect(() => {
    const target = focusAfter.current
    focusAfter.current = null
    if (target === 'reopen') reopenRef.current?.focus()
    if (target === 'banner') bannerRef.current?.querySelector<HTMLElement>('[data-close]')?.focus()
  }, [visible])

  const goNews = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    scrollToElement(document.getElementById(newsId))
    newsRef.current?.focus({ preventScroll: true })
  }

  return (
    <div ref={ref} className="@container flex flex-col">
      <AnimatePresence initial={false}>
        {visible && (
          <motion.div
            key="banner"
            ref={bannerRef}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.26, ease }}
            className="overflow-hidden"
          >
            <section aria-label="Aviso do site" className="relative border-b border-border bg-surface-elevated">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1.5 py-2.5 pr-12 pl-4 text-center text-sm @3xl:pl-12">
                <StatusBadge tone="primary">Novo</StatusBadge>
                <span className="font-medium text-fg">Exportação direta para o contador</span>
                <a
                  href={`#${newsId}`}
                  onClick={goNews}
                  className="inline-flex items-center gap-1 rounded-sm font-medium text-primary-emphasis underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Ver novidades
                  <HugeiconsIcon icon={ArrowRight02Icon} className="size-3.5" aria-hidden />
                </a>
                <span aria-hidden className="hidden h-4 w-px bg-border-strong @3xl:block" />
                <span className="text-fg-muted">
                  {left > 0 ? (
                    <>
                      Condição de lançamento termina em{' '}
                      <span role="timer" aria-label={longLeft(left)} className="font-medium whitespace-nowrap text-fg tabular-nums">
                        {shortLeft(left)}
                      </span>
                    </>
                  ) : (
                    'A condição de lançamento terminou.'
                  )}
                </span>
              </div>
              <div className="absolute top-1.5 right-2">
                <Tooltip content="Fechar o aviso">
                  <Button
                    data-close
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Fechar o aviso"
                    onClick={() => {
                      focusAfter.current = 'reopen'
                      setVisible(false)
                    }}
                  >
                    <HugeiconsIcon icon={Cancel01Icon} aria-hidden />
                  </Button>
                </Tooltip>
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 @3xl:px-8">
          <BrandMark name="Mandacaru" />
          <nav aria-label="Principal" className="ml-6 hidden items-center gap-1 @3xl:flex">
            {['Recursos', 'Preços', 'Para contadores'].map((l) => (
              <a key={l} href="#" onClick={stay} className="rounded-md px-2.5 py-1.5 text-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
                {l}
              </a>
            ))}
          </nav>
          <a href="#" onClick={stay} className={cx(buttonClasses('secondary', 'sm'), 'ml-auto')}>
            Entrar
          </a>
        </div>
      </header>

      <section aria-labelledby={`${base}-title`} className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-4 pt-12 pb-10 @3xl:px-8">
        {!visible && (
          <div role="status" className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-dashed border-border-strong px-4 py-3 text-sm">
            <span className="text-fg-muted">Aviso fechado.</span>
            <Button
              ref={reopenRef}
              size="sm"
              variant="secondary"
              onClick={() => {
                focusAfter.current = 'banner'
                setVisible(true)
              }}
            >
              Mostrar o aviso de novo
            </Button>
          </div>
        )}
        <span className="inscription text-fg-subtle">Livro-caixa para pequenas empresas</span>
        <h2 id={`${base}-title`} className="max-w-2xl text-2xl font-semibold tracking-tight text-balance">
          O caixa da sua empresa pronto para o contador, sem planilha no fim do mês
        </h2>
        <p className="max-w-2xl text-base text-fg-muted">Lance as vendas e as despesas pelo celular. No dia 1º, o mês já está fechado e conferido.</p>
        <a href="#" onClick={stay} className={buttonClasses('primary', 'lg')}>
          Testar grátis por 30 dias
        </a>
      </section>

      <section aria-labelledby={newsId} id={newsId} className="border-t border-border bg-background-subtle">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-10 @3xl:px-8">
          <h2 ref={newsRef} id={`${newsId}-title`} tabIndex={-1} className="text-xl font-semibold tracking-tight focus:outline-none">
            Novidades de novembro
          </h2>
          <ul className="grid gap-3 @3xl:grid-cols-3">
            {news.map((n) => (
              <li key={n.title} className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4">
                <span className="flex items-center gap-2 text-xs text-fg-subtle tabular-nums">
                  {n.date}
                  {n.fresh && <StatusBadge tone="primary">Novo</StatusBadge>}
                </span>
                <h3 className="text-base font-medium">{n.title}</h3>
                <p className="text-sm text-fg-muted">{n.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Event card: date, place, speakers, seats and sign-up                 */
/* ---------------------------------------------------------------------- */

const speakers = [
  { name: 'Ana Souza', src: '/fotos/pessoas/ana.webp' },
  { name: 'Rafael Lima', src: '/fotos/pessoas/rafael.webp' },
  { name: 'Juliana Prado', src: '/fotos/pessoas/eduarda.webp' },
  { name: 'Diego Alves', src: '/fotos/pessoas/diego.webp' },
]
const SEATS = 120
const EVENT_URL = 'https://eventos.mandacaru.example/recife-27-11-2026'

/** An event card with the date up front, the venue photo, speakers, seats left and sign-up right on the card. */
export function BannerEvent() {
  const base = useId()
  const [taken, setTaken] = useState(82)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [confirmed, setConfirmed] = useState<{ name: string; email: string } | null>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const left = SEATS - taken

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (status === 'done') doneRef.current?.focus()
  }, [status])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending' || left <= 0) return
    const n = name.trim()
    const m = email.trim()
    const next = {
      name: n ? undefined : 'Informe o seu nome para o crachá.',
      email: !m ? 'Informe o seu e-mail para receber o ingresso.' : !isEmail(m) ? 'Confira o e-mail: parece faltar o @ ou o domínio.' : undefined,
    }
    setErrors(next)
    if (next.name) return nameRef.current?.focus()
    if (next.email) return emailRef.current?.focus()
    setStatus('sending')
    timer.current = setTimeout(() => {
      setTaken((t) => Math.min(SEATS, t + 1))
      setConfirmed({ name: n, email: m })
      setStatus('done')
    }, 800)
  }

  const seatsLabel = left <= 0 ? 'Vagas esgotadas' : left === 1 ? 'Resta 1 vaga' : `Restam ${left} vagas`

  return (
    <section aria-labelledby={`${base}-title`} className="@container px-4 py-10 @3xl:px-8 @3xl:py-14">
      <article className="mx-auto flex max-w-5xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <img
          src="/fotos/lugares/recife-mar.webp"
          width={1600}
          height={400}
          alt="Mar e quebra-mar em Recife, perto do local do encontro"
          loading="lazy"
          decoding="async"
          className="aspect-[2/1] w-full bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10 @xl:aspect-[4/1]"
        />
        <div className="grid gap-8 p-5 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,340px)] @3xl:p-8">
          <div className="flex min-w-0 flex-col gap-5">
            <div className="flex flex-col items-start gap-3 @md:flex-row @md:gap-4">
              <time
                dateTime="2026-11-27"
                className="-mt-12 flex w-16 shrink-0 flex-col items-center gap-0.5 rounded-xl border border-border-strong bg-surface-elevated py-2.5 shadow-md @3xl:-mt-16"
              >
                <span aria-hidden className="text-2xl font-semibold tracking-tight tabular-nums">
                  27
                </span>
                <span aria-hidden className="inscription text-primary-emphasis">
                  NOV
                </span>
                <span className="sr-only">Sexta-feira, 27/11/2026</span>
              </time>
              <div className="flex min-w-0 flex-col gap-1">
                <span className="inscription text-fg-subtle">Evento presencial e gratuito</span>
                <h2 id={`${base}-title`} className="text-2xl font-semibold tracking-tight text-balance">
                  Encontro de pequenos negócios do Recife
                </h2>
              </div>
            </div>
            <p className="text-base text-fg-muted">Um dia de conversas práticas sobre caixa, vendas pela internet e contratação, com quem já passou pelos mesmos apertos.</p>
            <dl className="grid gap-3 text-sm @xl:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <HugeiconsIcon icon={Location01Icon} className="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden />
                <div className="flex flex-col">
                  <dt className="text-xs text-fg-subtle">Local</dt>
                  <dd>Centro de Convenções Mar Azul, Recife (PE)</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <HugeiconsIcon icon={Clock01Icon} className="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden />
                <div className="flex flex-col">
                  <dt className="text-xs text-fg-subtle">Horário</dt>
                  <dd>Sexta, 27/11/2026, das 9h às 18h</dd>
                </div>
              </div>
            </dl>
            <div className="flex flex-col gap-2">
              <span className="text-xs text-fg-subtle">Palestrantes</span>
              <AvatarStack people={speakers} size="sm" label="Ana Souza, Rafael Lima, Juliana Prado e Diego Alves" />
            </div>
            <Meter value={taken} max={SEATS} high={100} label={seatsLabel} valueText={`${taken} de ${SEATS} inscritos`} />
          </div>

          <div className="flex flex-col">
            {status === 'done' && confirmed ? (
              <div ref={doneRef} tabIndex={-1} role="status" className="flex flex-col items-start gap-3 rounded-xl border border-success/30 bg-background-subtle p-4 @3xl:p-5">
                <p className="flex items-center gap-2 text-base font-medium">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-5 shrink-0 text-success" aria-hidden />
                  Vaga garantida, {firstName(confirmed.name)}!
                </p>
                <p className="text-sm text-fg-muted">
                  O ingresso foi para <strong className="font-medium break-all text-fg">{confirmed.email}</strong>. Leve um documento com foto no dia. Agora {seatsLabel.toLowerCase()}.
                </p>
                <CopyButton value={EVENT_URL} label="Copiar link do evento" showLabel variant="secondary" />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setStatus('idle')
                    setName('')
                    setEmail('')
                    setConfirmed(null)
                  }}
                >
                  Inscrever outra pessoa
                </Button>
              </div>
            ) : (
              <form noValidate onSubmit={submit} className="flex flex-col gap-4 rounded-xl border border-border bg-background-subtle p-4 @3xl:p-5">
                <h3 className="text-md font-semibold tracking-tight">Inscrição</h3>
                <TextField
                  ref={nameRef}
                  label="Nome"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (errors.name) setErrors((er) => ({ ...er, name: undefined }))
                  }}
                  error={errors.name}
                />
                <TextField
                  ref={emailRef}
                  label="E-mail"
                  type="email"
                  autoComplete="email"
                  placeholder="voce@empresa.com.br"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errors.email) setErrors((er) => ({ ...er, email: undefined }))
                  }}
                  error={errors.email}
                />
                <Button type="submit" fullWidth loading={status === 'sending'} disabledReason={left <= 0 ? 'As vagas acabaram.' : undefined}>
                  Garantir minha vaga
                </Button>
                <p className="text-xs text-fg-subtle">Grátis. O ingresso chega por e-mail.</p>
              </form>
            )}
          </div>
        </div>
      </article>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Cookie consent panel with preferences per category                    */
/* ---------------------------------------------------------------------- */

type CookieKey = 'desempenho' | 'funcionalidade' | 'publicidade'
type CookiePrefs = Record<CookieKey, boolean>
const optional: Array<{ key: CookieKey; label: string; description: string }> = [
  { key: 'desempenho', label: 'Desempenho', description: 'Contam as visitas e mostram quais páginas demoram a abrir, sem identificar você.' },
  { key: 'funcionalidade', label: 'Funcionalidade', description: 'Lembram suas escolhas, como o CEP para calcular o frete e os produtos que você viu.' },
  { key: 'publicidade', label: 'Publicidade', description: 'Mostram anúncios da Loja Maré em outros sites, com base no que você viu aqui.' },
]
const NONE: CookiePrefs = { desempenho: false, funcionalidade: false, publicidade: false }
const ALL: CookiePrefs = { desempenho: true, funcionalidade: true, publicidade: true }

const summarize = (p: CookiePrefs) => {
  const on = optional.filter((c) => p[c.key]).map((c) => c.label.toLowerCase())
  const off = optional.filter((c) => !p[c.key]).map((c) => c.label.toLowerCase())
  if (!off.length) return 'Todos os cookies estão ligados.'
  if (!on.length) return 'Só os necessários estão ligados; os opcionais ficaram desligados.'
  return `Ligados: necessários e ${listPt(on)}. Desligados: ${listPt(off)}.`
}

const products = [
  { name: 'Caneca de cerâmica', price: 59.9, src: '/fotos/produtos/caneca.webp', alt: 'Caneca de cerâmica sobre uma mesa de madeira' },
  { name: 'Mochila de lona', price: 219, src: '/fotos/produtos/mochila.webp', alt: 'Mochila verde-escura' },
  { name: 'Óculos de sol', price: 189.9, src: '/fotos/produtos/oculos-de-sol.webp', alt: 'Óculos de sol com armação dourada' },
  { name: 'Relógio de couro', price: 349, src: '/fotos/produtos/relogio.webp', alt: 'Relógio com pulseira de couro' },
]

/** A sample store with a consent panel in its bottom corner: accept, refuse the optional ones or choose per category. */
export function BannerCookies() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const [mode, setMode] = useState<'banner' | 'prefs' | 'closed'>('banner')
  const [draft, setDraft] = useState<CookiePrefs>(NONE)
  const [saved, setSaved] = useState<CookiePrefs | null>(null)
  // The 'saved' confirmation shows for a few seconds and goes away; the button to reopen stays.
  const [showSaved, setShowSaved] = useState(false)
  const panelRef = useRef<HTMLElement>(null)
  const reopenRef = useRef<HTMLButtonElement>(null)
  const focusTo = useRef<'panel' | 'reopen' | null>(null)

  // Same panel, new content (Personalizar): focus it here. New elements focus themselves in their refs.
  useEffect(() => {
    const target = focusTo.current
    if (target === 'panel' && panelRef.current?.isConnected) {
      focusTo.current = null
      panelRef.current.focus()
    }
  }, [mode])

  useEffect(() => {
    if (!showSaved) return
    const t = setTimeout(() => setShowSaved(false), 5000)
    return () => clearTimeout(t)
  }, [showSaved])

  const save = (prefs: CookiePrefs) => {
    setSaved(prefs)
    setShowSaved(true)
    setDraft(prefs)
    focusTo.current = 'reopen'
    setMode('closed')
  }

  return (
    <div className="@container relative flex min-h-[700px] flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 @3xl:px-8">
          <BrandMark name="Loja Maré" />
          <nav aria-label="Categorias" className="ml-6 hidden items-center gap-1 @3xl:flex">
            {['Novidades', 'Casa', 'Acessórios', 'Promoções'].map((l) => (
              <a key={l} href="#" onClick={stay} className="rounded-md px-2.5 py-1.5 text-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
                {l}
              </a>
            ))}
          </nav>
          <a href="#" onClick={stay} className={cx(buttonClasses('ghost', 'sm'), 'ml-auto')}>
            Sacola (0)
          </a>
        </div>
      </header>

      <section aria-labelledby={`${base}-title`} className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-10 pb-12 @3xl:px-8">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 id={`${base}-title`} className="text-2xl font-semibold tracking-tight text-balance">
            Feito à mão, entregue em todo o Brasil
          </h2>
          <p className="text-base text-fg-muted">Peças de pequenos ateliês do litoral, com frete grátis a partir de {brl(250)}.</p>
        </div>
        <ul className="grid grid-cols-2 gap-4 @4xl:grid-cols-4">
          {products.map((p) => (
            <li key={p.name} className="flex flex-col gap-2">
              <img src={p.src} width={600} height={450} alt={p.alt} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-xl bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
              <span className="text-sm font-medium">{p.name}</span>
              <span className="text-sm text-fg-muted tabular-nums">{brl(p.price)}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Anchored to the foot of the store screen, like a real consent bar: it never covers the products. */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 @xl:inset-x-4 @xl:bottom-4">
        <div className={cx('flex w-full', mode === 'closed' ? 'justify-start' : 'justify-end')}>
          <AnimatePresence mode="wait" initial={false}>
            {mode === 'closed' ? (
              <motion.div
                key="notice"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: reduce ? 0 : 0.2, ease }}
                className="pointer-events-auto flex max-w-md flex-col items-start gap-2"
              >
                {showSaved && (
                  <p role="status" className="flex items-start gap-2 rounded-xl border border-border-strong bg-surface-overlay px-3.5 py-2.5 text-sm shadow-lg">
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                    <span>
                      <strong className="font-medium">Escolhas salvas.</strong> {saved ? summarize(saved) : ''}
                    </span>
                  </p>
                )}
                <Button
                  ref={(el) => {
                    reopenRef.current = el
                    // Mounted after the panel's exit animation: focus it as soon as it exists.
                    if (el && focusTo.current === 'reopen') {
                      focusTo.current = null
                      el.focus()
                    }
                  }}
                  size="sm"
                  variant="secondary"
                  leftIcon={<HugeiconsIcon icon={CookieIcon} aria-hidden />}
                  onClick={() => {
                    setDraft(saved ?? NONE)
                    focusTo.current = 'panel'
                    setMode('prefs')
                  }}
                >
                  Preferências de cookies
                </Button>
              </motion.div>
            ) : (
              <motion.section
                key="panel"
                ref={(el: HTMLElement | null) => {
                  panelRef.current = el
                  if (el && focusTo.current === 'panel') {
                    focusTo.current = null
                    el.focus()
                  }
                }}
                tabIndex={-1}
                aria-labelledby={`${base}-cookies`}
                aria-describedby={`${base}-cookies-desc`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: reduce ? 0 : 0.2, ease }}
                className={cx(
                  'pointer-events-auto flex w-full flex-col gap-4 rounded-xl border border-border-strong bg-surface-overlay p-4 shadow-xl @md:p-5',
                  // The first notice is a bar across the foot of the store; choosing by category opens a card.
                  mode === 'prefs' ? 'max-w-md' : '@3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:gap-8',
                )}
              >
                <div className="flex items-start gap-3">
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-fg-muted">
                    <HugeiconsIcon icon={CookieIcon} className="size-4" />
                  </span>
                  <div className="flex min-w-0 flex-col gap-1">
                    <h2 id={`${base}-cookies`} className="text-md font-semibold tracking-tight">
                      {mode === 'prefs' ? 'Preferências de cookies' : 'Cookies nesta loja'}
                    </h2>
                    <p id={`${base}-cookies-desc`} className="text-sm text-fg-muted">
                      {mode === 'prefs'
                        ? 'Ligue só o que você quer permitir. Dá para mudar quando quiser.'
                        : 'Usamos cookies para a loja funcionar e, se você permitir, para medir visitas e mostrar anúncios. Você escolhe o que fica ligado.'}
                    </p>
                  </div>
                </div>

                {mode === 'prefs' && (
                  <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
                    <li className="p-3">
                      <Switch
                        label="Necessários"
                        description="Mantêm o carrinho, o login e a segurança da loja. Ficam sempre ligados, porque sem eles o site não funciona."
                        checked
                        disabled
                        onCheckedChange={() => undefined}
                        labelPosition="start"
                      />
                    </li>
                    {optional.map((c) => (
                      <li key={c.key} className="p-3">
                        <Switch
                          label={c.label}
                          description={c.description}
                          checked={draft[c.key]}
                          onCheckedChange={(on) => setDraft((d) => ({ ...d, [c.key]: on }))}
                          labelPosition="start"
                        />
                      </li>
                    ))}
                  </ul>
                )}

                <div className={cx('flex flex-wrap gap-2', mode !== 'prefs' && 'shrink-0')}>
                  {mode === 'prefs' ? (
                    <>
                      <Button onClick={() => save(draft)}>Salvar escolhas</Button>
                      <Button variant="secondary" onClick={() => save(ALL)}>
                        Aceitar todos
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button onClick={() => save(ALL)}>Aceitar todos</Button>
                      <Button variant="secondary" onClick={() => save(NONE)}>
                        Recusar opcionais
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          focusTo.current = 'panel'
                          setMode('prefs')
                        }}
                      >
                        Personalizar
                      </Button>
                    </>
                  )}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

/**
 * Site notices: a dismissible announcement bar with a countdown, an event
 * card with sign-up, and a cookie consent panel with per-category choices.
 */
export default function AnnouncementBannersLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'anuncio', label: 'Faixa de anúncio', description: 'Faixa no topo da página com novidade, link e contagem regressiva; ao fechar, um botão mostra o aviso de novo.', Component: BannerAnnouncement },
        { id: 'evento', label: 'Cartão de evento', description: 'Data em destaque, local, palestrantes e vagas; a inscrição valida nome e e-mail e diminui as vagas.', Component: BannerEvent },
        { id: 'cookies', label: 'Cookies', description: 'Faixa no pé da loja de exemplo: aceitar, recusar os opcionais ou escolher por categoria num cartão, com as escolhas revisáveis.', Component: BannerCookies },
      ]}
    />
  )
}
