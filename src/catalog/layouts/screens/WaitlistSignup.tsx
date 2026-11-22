import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import {
  Calendar03Icon,
  Camera01Icon,
  ChartLineData01Icon,
  CheckmarkCircle02Icon,
  Coins01Icon,
  File01Icon,
  Invoice01Icon,
  Layers01Icon,
  Location01Icon,
  Note01Icon,
  Notification01Icon,
  QuoteDownIcon,
  SmartPhone01Icon,
  Tick02Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import { useInView, useReducedMotionConfig } from 'motion/react'
import { AvatarStack } from '../../components/avatar/Avatar'
import { StatusBadge } from '../../components/badge/StatusBadge'
import { Button } from '../../components/button/Button'
import { CopyButton } from '../../components/button/CopyButton'
import { Field, Input, TextField } from '../../components/input/Input'
import { Select } from '../../components/select/Select'
import { BrandMark, Marquee, PauseButton, RollingNumber, SectionVariants, cx, int } from '../sections'

/* Dados de exemplo (fictícios): produtos em pré-lançamento, filas e links de convite de demonstração. */

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v)
const emailProblem = (v: string) => (!v ? 'Informe o seu e-mail.' : !isEmail(v) ? 'Confira o e-mail: parece faltar o @ ou o domínio (como .com.br).' : null)
const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? ''

function useTimer() {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (fn: () => void, ms: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(fn, ms)
  }
}

/* ---------------------------------------------------------------------- */
/* 1. Live queue: the line grows, you join it and climb it with invites    */
/* ---------------------------------------------------------------------- */

const QUEUE_START = 12_418
const QUEUE_TICK = 4000
const INVITE_JUMP = 25
const queueFaces = [
  { name: 'Beatriz Nunes', src: '/fotos/pessoas/beatriz.webp' },
  { name: 'Carlos Mendes', src: '/fotos/pessoas/carlos.webp' },
  { name: 'Fernanda Dias', src: '/fotos/pessoas/fernanda.webp' },
  { name: 'Thiago Rocha', src: '/fotos/pessoas/thiago.webp' },
]
const inviteSlug = (email: string) =>
  email
    .split('@')[0]
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'convite'

/** A pre-launch waitlist whose queue grows live; joining shows your place, and each invite moves you up. */
export function WaitlistQueue() {
  const base = useId()
  const later = useTimer()
  const reduce = useReducedMotionConfig() ?? false
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)
  const [paused, setPaused] = useState(false)
  const [queue, setQueue] = useState(QUEUE_START)
  const queueNow = useRef(QUEUE_START)
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [joining, setJoining] = useState(false)
  const [me, setMe] = useState<{ email: string; position: number } | null>(null)
  const [invite, setInvite] = useState('')
  const [inviteError, setInviteError] = useState<string | null>(null)
  const [invited, setInvited] = useState<string[]>([])
  const [announce, setAnnounce] = useState('')
  const emailRef = useRef<HTMLInputElement>(null)
  const inviteRef = useRef<HTMLInputElement>(null)
  const placeRef = useRef<HTMLHeadingElement>(null)

  // New people join every few seconds, only after mounting, only on screen and never with reduced motion (the pause button is hidden then).
  useEffect(() => {
    if (paused || reduce || !inView) return
    const id = setInterval(() => setQueue((q) => q + 1), QUEUE_TICK)
    return () => clearInterval(id)
  }, [paused, reduce, inView])
  useEffect(() => {
    queueNow.current = queue
  }, [queue])
  useEffect(() => {
    if (me) placeRef.current?.focus()
    // Only when joining, not on every move up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!me])

  const join = (e: FormEvent) => {
    e.preventDefault()
    if (joining) return
    const v = email.trim()
    const problem = emailProblem(v)
    setError(problem)
    if (problem) return emailRef.current?.focus()
    setJoining(true)
    later(() => {
      const position = queueNow.current + 1
      setQueue(position)
      setMe({ email: v, position })
      setJoining(false)
    }, 900)
  }

  const sendInvite = (e: FormEvent) => {
    e.preventDefault()
    if (!me) return
    const v = invite.trim().toLowerCase()
    const problem = !v
      ? 'Informe o e-mail de quem você quer convidar.'
      : !isEmail(v)
        ? 'Confira o e-mail: parece faltar o @ ou o domínio.'
        : v === me.email.toLowerCase()
          ? 'Esse é o seu e-mail. Convide outra pessoa.'
          : invited.includes(v)
            ? 'Você já convidou esse e-mail.'
            : null
    setInviteError(problem)
    if (problem) return inviteRef.current?.focus()
    const next = Math.max(1, me.position - INVITE_JUMP)
    const climbed = me.position - next
    setMe({ ...me, position: next })
    setInvited((list) => [v, ...list])
    setInvite('')
    setAnnounce(`Convite enviado para ${v}. Você subiu ${climbed} ${climbed === 1 ? 'posição' : 'posições'} e agora é o nº ${int(next)} da fila.`)
  }

  const link = me ? `https://contaipe.example/convite/${inviteSlug(me.email)}` : ''

  return (
    <section ref={ref} aria-labelledby={`${base}-title`} className="@container relative isolate overflow-hidden">
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-construction opacity-60 [mask-image:radial-gradient(ellipse_at_top,#000,transparent_70%)]" />
      <div className="mx-auto flex max-w-md flex-col items-center gap-6 px-4 pt-12 pb-14 text-center">
        <BrandMark name="Conta Ipê" />
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-fg-muted">Pré-lançamento · abre em março de 2027</span>
        <h2 id={`${base}-title`} className="text-2xl font-semibold tracking-tight text-balance">
          A conta da empresa separada da sua, sem tarifa de manutenção
        </h2>
        <p className="text-base text-fg-muted">Pix, boletos e maquininha na mesma conta, com o dinheiro do negócio longe do seu. As primeiras contas abrem por ordem de chegada.</p>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          <AvatarStack people={queueFaces} size="sm" />
          <p className="text-sm text-fg-muted">
            <RollingNumber value={queue} className="font-semibold text-fg" /> pessoas na fila
          </p>
          <PauseButton paused={paused} onPausedChange={setPaused} />
        </div>

        {me ? (
          <div className="flex w-full flex-col gap-5 rounded-xl border border-border-strong bg-surface p-5 text-left shadow-sm">
            <div className="flex flex-col gap-1.5">
              <span className="flex items-center gap-2 text-sm font-medium text-success">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 shrink-0" aria-hidden />
                Você entrou na fila
              </span>
              <h3 ref={placeRef} tabIndex={-1} className="text-xl font-semibold tracking-tight focus:outline-none">
                Você é o nº <RollingNumber value={me.position} /> da fila
              </h3>
              <p className="text-sm text-fg-muted">
                Avisamos <strong className="font-medium break-all text-fg">{me.email}</strong> quando a sua conta abrir. Cada pessoa que você convidar faz você subir {INVITE_JUMP} posições.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">Seu link de convite</span>
              <div className="flex h-control-lg min-w-0 items-center gap-2 rounded-md border border-border-strong bg-background-subtle pr-1 pl-3">
                <span className="min-w-0 flex-1 truncate font-mono text-xs text-fg-muted">{link}</span>
                <CopyButton value={link} label="Copiar link de convite" />
              </div>
            </div>

            <form noValidate onSubmit={sendInvite}>
              <Field label="Convidar por e-mail" error={inviteError ?? undefined}>
                {(f) => (
                  <div className="flex flex-col gap-2 @md:flex-row">
                    <Input
                      {...f}
                      ref={inviteRef}
                      type="email"
                      placeholder="amiga@empresa.com.br"
                      value={invite}
                      onChange={(e) => {
                        setInvite(e.target.value)
                        if (inviteError) setInviteError(null)
                      }}
                      className="@md:flex-1"
                    />
                    <Button type="submit" variant="secondary">
                      Enviar convite
                    </Button>
                  </div>
                )}
              </Field>
            </form>

            {invited.length > 0 && (
              <div className="flex flex-col gap-2">
                <h4 className="text-xs font-medium text-fg-muted">
                  Convites enviados ({invited.length})
                </h4>
                <ul className="flex flex-col gap-1.5">
                  {invited.map((m) => (
                    <li key={m} className="flex items-center justify-between gap-2 rounded-md bg-background-subtle px-3 py-2 text-sm">
                      <span className="min-w-0 truncate">{m}</span>
                      <StatusBadge tone="success" icon={<HugeiconsIcon icon={Tick02Icon} />}>
                        Convite enviado
                      </StatusBadge>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p aria-live="polite" className="sr-only">
              {announce}
            </p>
          </div>
        ) : (
          <form noValidate onSubmit={join} className="flex w-full flex-col gap-2 text-left">
            <Field label="Seu e-mail" hint="Só usamos para avisar quando a sua vez chegar." error={error ?? undefined}>
              {(f) => (
                <div className="flex flex-col gap-2 @md:flex-row">
                  <Input
                    {...f}
                    ref={emailRef}
                    type="email"
                    autoComplete="email"
                    placeholder="voce@empresa.com.br"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (error) setError(null)
                    }}
                    className="@md:flex-1"
                  />
                  <Button type="submit" loading={joining}>
                    Entrar na fila
                  </Button>
                </div>
              )}
            </Field>
          </form>
        )}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Scrolling columns of features behind a sign-up card                  */
/* ---------------------------------------------------------------------- */

const lumeFeatures: Array<{ icon: IconSvgElement; title: string; text: string }> = [
  { icon: Invoice01Icon, title: 'Orçamento em 2 minutos', text: 'Monte pelo celular e envie como link.' },
  { icon: Note01Icon, title: 'Aprovação na tela', text: 'O cliente aceita o orçamento com um toque.' },
  { icon: Notification01Icon, title: 'Lembrete de pagamento', text: 'Aviso automático um dia antes.' },
  { icon: Coins01Icon, title: 'Pix na hora', text: 'QR Code no próprio orçamento.' },
  { icon: Calendar03Icon, title: 'Agenda de visitas', text: 'O cliente escolhe um horário livre.' },
  { icon: Camera01Icon, title: 'Fotos do serviço', text: 'Antes e depois, guardados por cliente.' },
  { icon: File01Icon, title: 'Recibo automático', text: 'Gerado quando o pagamento cai.' },
  { icon: ChartLineData01Icon, title: 'Resumo do mês', text: 'Quanto entrou e quanto falta receber.' },
  { icon: Layers01Icon, title: 'Catálogo de serviços', text: 'Preços prontos para o orçamento.' },
  { icon: Location01Icon, title: 'Rota do dia', text: 'Visitas em ordem, com o endereço.' },
  { icon: UserGroupIcon, title: 'Histórico do cliente', text: 'Tudo o que foi feito em cada casa.' },
  { icon: SmartPhone01Icon, title: 'Funciona sem sinal', text: 'Sincroniza quando a internet voltar.' },
]
const columns = [lumeFeatures.slice(0, 4), lumeFeatures.slice(4, 8), lumeFeatures.slice(8, 12)]
const columnMotion = [
  { direction: 'up' as const, speed: 16 },
  { direction: 'down' as const, speed: 22 },
  { direction: 'up' as const, speed: 19 },
]

/** A sign-up card over slow, decorative columns of feature cards (hidden from screen readers, with a pause). */
export function WaitlistMarquee() {
  const base = useId()
  const later = useTimer()
  const [paused, setPaused] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [saved, setSaved] = useState('')
  const emailRef = useRef<HTMLInputElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === 'done') doneRef.current?.focus()
  }, [status])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    const v = email.trim()
    const problem = emailProblem(v)
    setError(problem)
    if (problem) return emailRef.current?.focus()
    setStatus('sending')
    later(() => {
      setSaved(v)
      setStatus('done')
    }, 700)
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container relative isolate flex min-h-[600px] items-center justify-center overflow-hidden px-4 py-14">
      {/* Decorative background: hidden from screen readers and out of the Tab order. */}
      <div aria-hidden inert className="absolute inset-0 -z-20 grid grid-cols-1 gap-4 px-4 opacity-80 @xl:grid-cols-2 @3xl:grid-cols-3 @3xl:px-8">
        {columns.map((col, i) => (
          <Marquee
            key={i}
            direction={columnMotion[i].direction}
            speed={columnMotion[i].speed}
            gap={12}
            paused={paused}
            pauseOnHover={false}
            className={cx('h-full', i === 1 && 'hidden @xl:block', i === 2 && 'hidden @3xl:block')}
          >
            {col.map((f) => (
              <div key={f.title} className="flex w-full items-start gap-3 rounded-xl border border-border bg-surface p-3.5 shadow-xs">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-fg-muted">
                  <HugeiconsIcon icon={f.icon} className="size-4" />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm font-medium">{f.title}</span>
                  <span className="text-xs text-fg-subtle">{f.text}</span>
                </span>
              </div>
            ))}
          </Marquee>
        ))}
      </div>
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-radial from-background via-background/80 to-background/10" />
      <div className="absolute top-3 right-3">
        <PauseButton paused={paused} onPausedChange={setPaused} />
      </div>

      <div className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-border-strong bg-surface p-6 shadow-xl">
        <BrandMark name="Lume" />
        <div className="flex flex-col gap-2">
          <h2 id={`${base}-title`} className="text-2xl font-semibold tracking-tight text-balance">
            O orçamento pronto antes de sair da casa do cliente
          </h2>
          <p className="text-sm text-fg-muted">Orçamento, agenda e cobrança para quem presta serviço: eletricistas, encanadores, diaristas e técnicos. Abre em março de 2027.</p>
        </div>
        {status === 'done' ? (
          <div ref={doneRef} tabIndex={-1} role="status" className="flex flex-col items-start gap-2 rounded-xl border border-success/30 bg-background-subtle p-4">
            <p className="flex items-center gap-2 text-sm font-medium">
              <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 shrink-0 text-success" aria-hidden />
              Você está na lista!
            </p>
            <p className="text-sm text-fg-muted">
              Avisamos <strong className="font-medium break-all text-fg">{saved}</strong> assim que o Lume abrir.
            </p>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setStatus('idle')
                setEmail('')
              }}
            >
              Usar outro e-mail
            </Button>
          </div>
        ) : (
          <form noValidate onSubmit={submit} className="flex flex-col gap-2">
            <Field label="Seu e-mail" hint="Sem propaganda: só avisamos quando abrir." error={error ?? undefined}>
              {(f) => (
                <div className="flex flex-col gap-2 @md:flex-row">
                  <Input
                    {...f}
                    ref={emailRef}
                    type="email"
                    autoComplete="email"
                    placeholder="voce@email.com.br"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (error) setError(null)
                    }}
                    className="@md:flex-1"
                  />
                  <Button type="submit" loading={status === 'sending'}>
                    Entrar na lista
                  </Button>
                </div>
              )}
            </Field>
          </form>
        )}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Creators: name, e-mail and field of work, beside a testimonial       */
/* ---------------------------------------------------------------------- */

const areas = [
  { value: 'musica', label: 'Música' },
  { value: 'ilustracao', label: 'Ilustração' },
  { value: 'fotografia', label: 'Fotografia' },
  { value: 'educacao', label: 'Educação' },
  { value: 'culinaria', label: 'Culinária' },
  { value: 'outra', label: 'Outra' },
]
type CreatorErrors = Partial<Record<'name' | 'email' | 'area' | 'other', string>>

/** A creators' waitlist (name, e-mail, field of work with "Outra") beside a testimonial; ends with a text to share. */
export function WaitlistCreators() {
  const base = useId()
  const later = useTimer()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [area, setArea] = useState<string | null>(null)
  const [other, setOther] = useState('')
  const [errors, setErrors] = useState<CreatorErrors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const otherRef = useRef<HTMLInputElement>(null)
  const areaRef = useRef<HTMLDivElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)

  const areaLabel = area === 'outra' ? other.trim() : (areas.find((a) => a.value === area)?.label ?? '')
  const shareText = `Entrei na lista de espera do Palco, a loja para quem vive de criar. Se você também trabalha com ${areaLabel.toLowerCase()}, entra aqui: palco.example/espera`

  useEffect(() => {
    if (status === 'done') doneRef.current?.focus()
  }, [status])

  const clear = (key: keyof CreatorErrors) => errors[key] && setErrors((er) => ({ ...er, [key]: undefined }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    const next: CreatorErrors = {
      name: name.trim() ? undefined : 'Informe o seu nome.',
      email: emailProblem(email.trim()) ?? undefined,
      area: area ? undefined : 'Escolha a sua área.',
      other: area === 'outra' && !other.trim() ? 'Conte qual é a sua área.' : undefined,
    }
    setErrors(next)
    if (next.name) return nameRef.current?.focus()
    if (next.email) return emailRef.current?.focus()
    if (next.area) return areaRef.current?.querySelector<HTMLElement>('[role=combobox]')?.focus()
    if (next.other) return otherRef.current?.focus()
    setStatus('sending')
    later(() => setStatus('done'), 800)
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-14 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] @3xl:items-center @3xl:gap-12 @3xl:px-8">
        <div className="flex flex-col gap-5">
          <span className="inscription text-fg-subtle">Lista de espera para criadores</span>
          <h2 id={`${base}-title`} className="text-2xl font-semibold tracking-tight text-balance">
            Venda cursos, ingressos e artes num lugar só
          </h2>
          <p className="text-base text-fg-muted">O Palco abre primeiro para quem vive de criar. Conte a sua área e reservamos uma loja para você.</p>

          {status === 'done' ? (
            <div ref={doneRef} tabIndex={-1} role="status" className="flex flex-col items-start gap-3 rounded-xl border border-success/30 bg-surface p-5">
              <p className="flex items-center gap-2 text-md font-semibold">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-5 shrink-0 text-success" aria-hidden />
                Você está na lista, {firstName(name)}!
              </p>
              <p className="text-sm text-fg-muted">
                Avisamos <strong className="font-medium break-all text-fg">{email.trim()}</strong> quando abrirmos as lojas de {areaLabel.toLowerCase()}. Enquanto isso, chame outros criadores:
              </p>
              <div className="flex w-full flex-col items-start gap-2 rounded-lg border border-border bg-background-subtle p-3">
                <p className="text-sm break-words">{shareText}</p>
                <CopyButton value={shareText} label="Copiar o texto" showLabel size="sm" variant="secondary" />
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setStatus('idle')
                  setName('')
                  setEmail('')
                  setArea(null)
                  setOther('')
                }}
              >
                Inscrever outra pessoa
              </Button>
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="flex flex-col gap-4">
              <div className="grid gap-4 @md:grid-cols-2">
                <TextField
                  ref={nameRef}
                  label="Nome"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    clear('name')
                  }}
                  error={errors.name}
                />
                <TextField
                  ref={emailRef}
                  label="E-mail"
                  type="email"
                  autoComplete="email"
                  placeholder="voce@email.com.br"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    clear('email')
                  }}
                  error={errors.email}
                />
              </div>
              <div ref={areaRef}>
                <Field label="Qual é a sua área?" error={errors.area}>
                  {(f) => (
                    <Select
                      id={f.id}
                      aria-describedby={f['aria-describedby']}
                      invalid={!!f['aria-invalid']}
                      placeholder="Escolha uma área"
                      options={areas}
                      value={area}
                      onValueChange={(v) => {
                        setArea(v)
                        clear('area')
                        if (v !== 'outra') clear('other')
                      }}
                    />
                  )}
                </Field>
              </div>
              {area === 'outra' && (
                <TextField
                  ref={otherRef}
                  label="Conte qual é a sua área"
                  placeholder="Por exemplo: cerâmica, dança, podcast"
                  value={other}
                  onChange={(e) => {
                    setOther(e.target.value)
                    clear('other')
                  }}
                  error={errors.other}
                />
              )}
              <Button type="submit" loading={status === 'sending'} className="self-start">
                Entrar na lista
              </Button>
            </form>
          )}
        </div>

        <figure className="m-0 flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <HugeiconsIcon icon={QuoteDownIcon} className="size-6 text-fg-subtle" aria-hidden />
          <blockquote className="text-md text-fg">
            “Eu vendia meus cursos de aquarela em três sites diferentes. Na fase de testes do Palco, pela primeira vez soube quanto cada aula rendeu no fim do mês.”
          </blockquote>
          <figcaption className="flex items-center gap-3">
            <img src="/fotos/pessoas/luana.webp" width={160} height={160} alt="Retrato de Luana Ferreira" loading="lazy" decoding="async" className="size-14 shrink-0 rounded-full bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
            <span className="flex min-w-0 flex-col">
              <span className="text-sm font-semibold">Luana Ferreira</span>
              <span className="text-xs text-fg-muted">@luanapinta · Ilustração</span>
              <span className="text-xs text-fg-subtle">Florianópolis (SC)</span>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

/**
 * Waitlists: a live queue you climb with invites, a sign-up card over
 * scrolling feature columns, and a creators' list with a testimonial.
 */
export default function WaitlistSignupLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'fila', label: 'Fila ao vivo', description: 'A fila cresce ao vivo; ao entrar, a sua posição aparece e cada convite enviado faz você subir 25 posições.', Component: WaitlistQueue },
        { id: 'colunas', label: 'Colunas que rolam', description: 'Cartão de cadastro sobre colunas de recursos que se movem devagar ao fundo, com pausa.', Component: WaitlistMarquee },
        { id: 'criadores', label: 'Para criadores', description: 'Nome, e-mail e área de atuação validados ao enviar, depoimento ao lado e um texto pronto para compartilhar.', Component: WaitlistCreators },
      ]}
    />
  )
}
