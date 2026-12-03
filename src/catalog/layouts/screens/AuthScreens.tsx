import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  ArrowLeft02Icon,
  Building06Icon,
  CheckmarkCircle02Icon,
  FingerPrintIcon,
  Logout01Icon,
  Mail01Icon,
  MailOpen01Icon,
  MailSend01Icon,
  RefreshIcon,
  SmsCodeIcon,
} from '@hugeicons/core-free-icons'
import { Alert } from '../../components/alert/Alert'
import { Avatar } from '../../components/avatar/Avatar'
import { Button } from '../../components/button/Button'
import { Checkbox } from '../../components/checkbox/Checkbox'
import { TextField } from '../../components/input/Input'
import { OtpInput } from '../../components/otp-input/OtpInput'
import { PasswordField, defaultRules } from '../../components/password-field/PasswordField'
import { RadioGroup } from '../../components/radio-group/RadioGroup'
import { BrandMark, Marquee, PauseButton, SectionVariants, cx, ScreenTitle } from '../sections'

/* Dados de exemplo (fictícios): a conta, a senha e o código da demonstração. */
const BRAND = 'Pauta'
const DEMO_PASSWORD = 'pauta2026'
const DEMO_CODE = '482913'
const DEMO_ACCOUNT = { name: 'Ana Souza', email: 'ana.souza@pauta.com.br', phone: '(11) 98765-4321', photo: '/fotos/pessoas/ana.webp' }

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v)
const EMAIL_HINT = 'Confira o e-mail: parece faltar o @ ou o domínio (como .com.br).'

/** "rafael.lima@x.com" → "Rafael Lima". */
const nameFromEmail = (email: string) => {
  const local = email.split('@')[0] ?? ''
  const words = local.split(/[._-]+/).filter(Boolean)
  return words.length ? words.map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') : local
}
/** "ana.souza@pauta.com.br" → "an•••@pauta.com.br". */
const maskEmail = (email: string) => {
  const [local = '', domain = ''] = email.split('@')
  return `${local.slice(0, 2)}•••@${domain}`
}
/** "(11) 98765-4321" → "(11) •••••-4321". */
const maskPhone = (phone: string) => phone.replace(/\d{5}-/, '•••••-')

const titleClass = 'text-2xl font-semibold tracking-tight text-balance outline-none'

/** One timer at a time per variation, cleared when it unmounts. */
function useLater() {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (ms: number, fn: () => void) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(fn, ms)
  }
}

/** Seconds left before something can be asked again; counts down only in the browser. */
function useCountdown(initial = 0) {
  const [left, setLeft] = useState(initial)
  useEffect(() => {
    if (left <= 0) return
    const t = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [left])
  return [left, setLeft] as const
}

/**
 * Moves focus to the heading after the content of a card is swapped (sign-in →
 * recovery → link sent), so keyboard and screen-reader users start from the top.
 */
function useHeadingFocus<T>(key: T) {
  const ref = useRef<HTMLHeadingElement>(null)
  const pending = useRef(false)
  useEffect(() => {
    if (!pending.current) return
    pending.current = false
    ref.current?.focus()
  }, [key])
  return { ref, request: () => (pending.current = true) }
}

/** Centred card over a quiet construction grid. */
function CardStage({ labelledBy, children }: { labelledBy: string; children: ReactNode }) {
  return (
    <section aria-labelledby={labelledBy} className="@container relative isolate flex min-h-[640px] flex-col items-center justify-center gap-5 overflow-hidden px-4 py-12">
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-construction opacity-70 [mask-image:radial-gradient(ellipse_at_center,#000,transparent_72%)]" />
      {children}
    </section>
  )
}

function OrDivider() {
  return (
    <p className="flex items-center gap-3 text-xs text-fg-subtle">
      <span aria-hidden className="h-px flex-1 bg-border" />
      ou
      <span aria-hidden className="h-px flex-1 bg-border" />
    </p>
  )
}

function IconTile({ icon, tone = 'primary' }: { icon: typeof Mail01Icon; tone?: 'primary' | 'success' }) {
  return (
    <span
      className={cx(
        'grid size-11 place-items-center rounded-xl border',
        tone === 'success' ? 'border-success/30 bg-success/10 text-success' : 'border-border-strong bg-surface-elevated text-primary-emphasis',
      )}
    >
      <HugeiconsIcon icon={icon} className="size-5" aria-hidden />
    </span>
  )
}

const demoLink = (label: string) => (
  <a href="#" onClick={(e) => e.preventDefault()} className="font-medium text-primary-emphasis underline-offset-4 hover:underline">
    {label}
  </a>
)

/* ---------------------------------------------------------------------- */
/* 1. E-mail and password, with recovery and company sign-in                */
/* ---------------------------------------------------------------------- */

type PasswordView = 'signin' | 'forgot' | 'sent' | 'signed'
type Method = 'password' | 'sso' | 'passkey'

const methodText: Record<Method, string> = {
  password: 'com e-mail e senha',
  sso: 'pela conta da empresa (SSO)',
  passkey: 'com a chave de acesso deste aparelho',
}

/** Classic sign-in card: validation on submit, a wrong-password alert, recovery inside the card and two other ways in. */
export function AuthPassword() {
  const base = useId()
  const [view, setView] = useState<PasswordView>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [failures, setFailures] = useState(0)
  const [wrong, setWrong] = useState(false)
  const [pending, setPending] = useState<Method | 'recover' | null>(null)
  const [session, setSession] = useState<{ name: string; email: string; method: Method; photo?: string } | null>(null)
  const [recoverEmail, setRecoverEmail] = useState('')
  const [recoverError, setRecoverError] = useState<string | null>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const recoverRef = useRef<HTMLInputElement>(null)
  const passwordBox = useRef<HTMLDivElement>(null)
  const heading = useHeadingFocus(view)
  const later = useLater()

  const go = (next: PasswordView) => {
    heading.request()
    setView(next)
  }
  const focusPassword = () => passwordBox.current?.querySelector('input')?.focus()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (pending) return
    const value = email.trim()
    const next: { email?: string; password?: string } = {}
    if (!value) next.email = 'Informe o seu e-mail.'
    else if (!isEmail(value)) next.email = EMAIL_HINT
    if (!password) next.password = 'Informe a sua senha.'
    setErrors(next)
    setWrong(false)
    if (next.email) return emailRef.current?.focus()
    if (next.password) return focusPassword()
    setPending('password')
    later(900, () => {
      setPending(null)
      if (password !== DEMO_PASSWORD) {
        setFailures((n) => n + 1)
        setWrong(true)
        setPassword('')
        focusPassword()
        return
      }
      setFailures(0)
      setSession({ name: nameFromEmail(value), email: value, method: 'password' })
      go('signed')
    })
  }

  const altSignIn = (method: 'sso' | 'passkey') => {
    if (pending) return
    setErrors({})
    setWrong(false)
    setPending(method)
    later(method === 'sso' ? 1300 : 1000, () => {
      setPending(null)
      setSession({ name: DEMO_ACCOUNT.name, email: DEMO_ACCOUNT.email, photo: DEMO_ACCOUNT.photo, method })
      go('signed')
    })
  }

  const openForgot = () => {
    setRecoverEmail(email.trim())
    setRecoverError(null)
    go('forgot')
  }

  const sendLink = (e: FormEvent) => {
    e.preventDefault()
    if (pending) return
    const value = recoverEmail.trim()
    const error = !value ? 'Informe o e-mail da sua conta.' : !isEmail(value) ? EMAIL_HINT : null
    setRecoverError(error)
    if (error) return recoverRef.current?.focus()
    setPending('recover')
    later(900, () => {
      setPending(null)
      go('sent')
    })
  }

  const signOut = () => {
    setSession(null)
    setPassword('')
    setWrong(false)
    if (!remember) setEmail('')
    go('signin')
  }

  const pendingText =
    pending === 'password'
      ? 'Entrando…'
      : pending === 'sso'
        ? 'Abrindo a entrada da empresa…'
        : pending === 'passkey'
          ? 'Aguardando a chave de acesso…'
          : pending === 'recover'
            ? 'Enviando o link…'
            : ''

  const title = (text: ReactNode) => (
    <ScreenTitle ref={heading.ref} id={`${base}-title`} tabIndex={-1} className={titleClass}>
      {text}
    </ScreenTitle>
  )

  return (
    <CardStage labelledBy={`${base}-title`}>
      <div className="surface-card flex w-full max-w-100 flex-col gap-6 rounded-xl p-5">
        <BrandMark name={BRAND} />

        {view === 'signin' && (
          <>
            <div className="flex flex-col gap-1.5">
              {title(`Entrar na ${BRAND}`)}
              <p className="text-sm text-fg-muted">Use o e-mail e a senha da sua conta.</p>
            </div>
            <form noValidate onSubmit={submit} className="flex flex-col gap-4">
              {wrong && (
                <Alert key={failures} live tone="error" title="E-mail ou senha incorretos">
                  Confira os dados e tente de novo. Se não lembra a senha, use Esqueci a senha.
                </Alert>
              )}
              <TextField
                ref={emailRef}
                label="E-mail"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="voce@empresa.com.br"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errors.email) setErrors((s) => ({ ...s, email: undefined }))
                }}
                error={errors.email}
              />
              <div ref={passwordBox}>
                <PasswordField
                  label="Senha"
                  value={password}
                  onValueChange={(v) => {
                    setPassword(v)
                    if (errors.password) setErrors((s) => ({ ...s, password: undefined }))
                  }}
                  rules={false}
                  autoComplete="current-password"
                  error={errors.password}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <Checkbox checked={remember} onCheckedChange={setRemember} label="Lembrar de mim" />
                <Button variant="link" size="sm" onClick={openForgot}>
                  Esqueci a senha
                </Button>
              </div>
              <Button type="submit" fullWidth loading={pending === 'password'}>
                {pending === 'password' ? 'Entrando…' : 'Entrar'}
              </Button>
            </form>
            <OrDivider />
            <div className="flex flex-col gap-2">
              <Button
                variant="secondary"
                fullWidth
                className="h-auto! min-h-control-md py-1.5 whitespace-normal!"
                leftIcon={<HugeiconsIcon icon={Building06Icon} aria-hidden />}
                loading={pending === 'sso'}
                onClick={() => altSignIn('sso')}
              >
                Entrar com a conta da empresa (SSO)
              </Button>
              <Button
                variant="secondary"
                fullWidth
                leftIcon={<HugeiconsIcon icon={FingerPrintIcon} aria-hidden />}
                loading={pending === 'passkey'}
                onClick={() => altSignIn('passkey')}
              >
                Entrar com chave de acesso
              </Button>
            </div>
            <p className="text-sm text-fg-muted">Ainda não tem conta? {demoLink('Criar conta grátis')}</p>
          </>
        )}

        {view === 'forgot' && (
          <form noValidate onSubmit={sendLink} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              {title('Recuperar a senha')}
              <p className="text-sm text-fg-muted">Informe o e-mail da conta. Enviaremos um link para você criar uma senha nova.</p>
            </div>
            <TextField
              ref={recoverRef}
              label="E-mail da conta"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="voce@empresa.com.br"
              value={recoverEmail}
              onChange={(e) => {
                setRecoverEmail(e.target.value)
                if (recoverError) setRecoverError(null)
              }}
              error={recoverError ?? undefined}
            />
            <div className="flex flex-col gap-2">
              <Button type="submit" fullWidth loading={pending === 'recover'}>
                {pending === 'recover' ? 'Enviando…' : 'Enviar link'}
              </Button>
              <Button variant="ghost" fullWidth leftIcon={<HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden />} onClick={() => go('signin')}>
                Voltar para a entrada
              </Button>
            </div>
          </form>
        )}

        {view === 'sent' && (
          <div className="flex flex-col gap-5">
            <IconTile icon={MailSend01Icon} />
            <div className="flex flex-col gap-1.5">
              {title('Confira o seu e-mail')}
              <p className="text-sm text-fg-muted">
                Enviamos o link para <strong className="font-medium break-all text-fg">{recoverEmail.trim()}</strong>. Ele vale por 30 minutos.
              </p>
            </div>
            <p className="text-xs text-fg-subtle">Não chegou em alguns minutos? Veja a caixa de spam ou confira se o e-mail está certo.</p>
            <div className="flex flex-col gap-2">
              <Button variant="secondary" fullWidth leftIcon={<HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden />} onClick={() => go('signin')}>
                Voltar para a entrada
              </Button>
              <Button variant="ghost" fullWidth onClick={() => go('forgot')}>
                Usar outro e-mail
              </Button>
            </div>
          </div>
        )}

        {view === 'signed' && session && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <Avatar name={session.name} src={session.photo} size="lg" />
              <div className="flex min-w-0 flex-col gap-0.5">
                {title(`Olá, ${session.name.split(' ')[0]}`)}
                <p className="truncate text-sm text-fg-muted">{session.email}</p>
              </div>
            </div>
            <Alert tone="success" title={`Você entrou na ${BRAND}`}>
              Entrada feita {methodText[session.method]}.
            </Alert>
            <dl className="flex flex-col gap-2 rounded-lg border border-border bg-background-subtle p-3 text-sm">
              <div className="flex flex-wrap justify-between gap-x-3">
                <dt className="text-fg-muted">Este aparelho</dt>
                <dd>{remember ? 'Fica conectado por 30 dias' : 'Sai ao fechar o navegador'}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-3">
                <dt className="text-fg-muted">Último acesso</dt>
                <dd className="tabular-nums">18/11/2026, 09:12, Recife, PE</dd>
              </div>
            </dl>
            <Button variant="secondary" leftIcon={<HugeiconsIcon icon={Logout01Icon} aria-hidden />} onClick={signOut}>
              Sair
            </Button>
          </div>
        )}

        <p className="sr-only" aria-live="polite">
          {pendingText}
        </p>
      </div>
      {view === 'signin' && (
        <p className="max-w-100 text-center text-xs text-fg-subtle">
          Demonstração: use qualquer e-mail e a senha <code className="text-fg-muted">{DEMO_PASSWORD}</code>. Outra senha mostra o aviso de erro.
        </p>
      )}
    </CardStage>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Sign-up beside a column of testimonials                               */
/* ---------------------------------------------------------------------- */

const quotes = [
  { name: 'Juliana Costa', role: 'Coordenadora de projetos', company: 'Clínica Bem Viver', city: 'Belo Horizonte, MG', photo: 'juliana', text: 'Antes, cada pedido ficava num caderno diferente. Hoje a equipe inteira vê o que vence na semana.' },
  { name: 'Carlos Pereira', role: 'Sócio', company: 'Padaria Trigo Bom', city: 'Curitiba, PR', photo: 'carlos', text: 'As encomendas de Natal saíram sem atraso pela primeira vez. A lista de tarefas virou rotina.' },
  { name: 'Fernanda Rocha', role: 'Gerente de operações', company: 'Café Serra Azul', city: 'Poços de Caldas, MG', photo: 'fernanda', text: 'Configurei em uma tarde. No dia seguinte, os baristas já marcavam pelo celular o que tinham feito.' },
  { name: 'Diego Martins', role: 'Diretor', company: 'Ótica Visão Clara', city: 'Fortaleza, CE', photo: 'diego', text: 'Os prazos com os laboratórios ficaram visíveis para todo mundo. Paramos de ligar para perguntar.' },
  { name: 'Patrícia Lima', role: 'Contadora', company: 'Lima Contábil', city: 'Recife, PE', photo: 'patricia', text: 'Cada cliente tem a sua lista de documentos. Eu sei o que falta antes de o mês fechar.' },
  { name: 'Gabriel Nunes', role: 'Produtor', company: 'Agência Maré Alta', city: 'Salvador, BA', photo: 'gabriel', text: 'Quem aprova comenta direto na tarefa. Acabaram os e-mails com vinte pessoas em cópia.' },
]

type SignupField = 'name' | 'email' | 'password' | 'terms'
const SIGNUP_ORDER: SignupField[] = ['name', 'email', 'password', 'terms']

/** Two columns from 1024 px: testimonials scrolling upwards and the sign-up form; then the e-mail confirmation with a resend timer. */
export function AuthSignup() {
  const base = useId()
  const [paused, setPaused] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [terms, setTerms] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<SignupField, string>>>({})
  const [creating, setCreating] = useState(false)
  const [done, setDone] = useState(false)
  const [left, setLeft] = useCountdown()
  const [resending, setResending] = useState(false)
  const [resent, setResent] = useState(0)
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordBox = useRef<HTMLDivElement>(null)
  const termsBox = useRef<HTMLDivElement>(null)
  const heading = useHeadingFocus(done)
  const later = useLater()

  const clear = (field: SignupField) => errors[field] && setErrors((s) => ({ ...s, [field]: undefined }))

  const focusField = (field: SignupField) => {
    if (field === 'name') nameRef.current?.focus()
    else if (field === 'email') emailRef.current?.focus()
    else if (field === 'password') passwordBox.current?.querySelector('input')?.focus()
    else termsBox.current?.querySelector('input')?.focus()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (creating) return
    const mail = email.trim()
    const next: Partial<Record<SignupField, string>> = {}
    if (!name.trim()) next.name = 'Informe o seu nome.'
    if (!mail) next.email = 'Informe o seu e-mail de trabalho.'
    else if (!isEmail(mail)) next.email = EMAIL_HINT
    if (!password) next.password = 'Crie uma senha.'
    else if (!defaultRules.every((r) => r.test(password))) next.password = 'A senha ainda não atende a todas as regras da lista.'
    if (!terms) next.terms = 'Para criar a conta, aceite os termos de uso e a política de privacidade.'
    setErrors(next)
    const first = SIGNUP_ORDER.find((f) => next[f])
    if (first) return focusField(first)
    setCreating(true)
    later(1100, () => {
      setCreating(false)
      setResent(0)
      setLeft(30)
      heading.request()
      setDone(true)
    })
  }

  const resend = () => {
    setResending(true)
    later(800, () => {
      setResending(false)
      setResent((n) => n + 1)
      setLeft(30)
    })
  }

  const backToForm = () => {
    heading.request()
    setDone(false)
  }

  return (
    <div className="@container grid min-h-[720px] @5xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* The panel is absolutely filled, so the endless strip never makes the row taller. It is also a
          size container: the cards take its width (100cqw), since the strip itself is as wide as its content. */}
      <aside aria-labelledby={`${base}-quotes`} className="relative hidden overflow-hidden border-r border-border bg-background-subtle @5xl:block">
        <div className="@container absolute inset-0 flex flex-col gap-6 p-8">
          <BrandMark name={BRAND} />
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <h2 id={`${base}-quotes`} className="text-xl font-semibold tracking-tight text-balance">
                Mais de 3.200 equipes organizam o trabalho com a {BRAND}
              </h2>
              <p className="text-sm text-fg-muted">O que dizem os clientes (depoimentos de exemplo).</p>
            </div>
            <PauseButton paused={paused} onPausedChange={setPaused} />
          </div>
          <Marquee direction="up" speed={22} gap={12} paused={paused} className="min-h-0 flex-1">
            {quotes.map((q) => (
              <figure key={q.name} className="m-0 flex w-[100cqw] flex-col gap-3 rounded-xl border border-border bg-surface p-4">
                <blockquote className="text-sm text-fg">“{q.text}”</blockquote>
                <figcaption className="flex items-center gap-3">
                  <span aria-hidden className="flex">
                    <Avatar name={q.name} src={`/fotos/pessoas/${q.photo}.webp`} size="sm" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-sm font-medium">{q.name}</span>
                    <span className="text-xs text-fg-subtle">
                      {q.role}, {q.company} · {q.city}
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </Marquee>
        </div>
      </aside>

      <section aria-labelledby={`${base}-title`} className="flex items-center justify-center px-4 py-10 @3xl:px-8">
        <div className="flex w-full max-w-100 flex-col gap-6">
          <BrandMark name={BRAND} className="@5xl:hidden" />
          {done ? (
            <div className="flex flex-col gap-5">
              <IconTile icon={MailOpen01Icon} />
              <div className="flex flex-col gap-1.5">
                <ScreenTitle ref={heading.ref} id={`${base}-title`} tabIndex={-1} className={titleClass}>
                  Confirme o seu e-mail
                </ScreenTitle>
                <p className="text-sm text-fg-muted">
                  Enviamos um link para <strong className="font-medium break-all text-fg">{email.trim()}</strong>. Abra o e-mail e toque em Confirmar e-mail para ativar a
                  conta.
                </p>
              </div>
              <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-fg-muted tabular-nums">{left > 0 ? `Você pode pedir outro e-mail em ${left} s.` : 'Não chegou? Você já pode pedir outro.'}</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<HugeiconsIcon icon={RefreshIcon} aria-hidden />}
                    loading={resending}
                    disabledReason={left > 0 ? `Aguarde ${left} s para pedir outro e-mail.` : undefined}
                    onClick={resend}
                  >
                    Reenviar e-mail
                  </Button>
                </div>
                <p role="status" className="min-h-4 text-xs text-success">
                  {resent > 0 ? (resent === 1 ? 'Enviamos outro e-mail. Confira também a caixa de spam.' : `Enviamos mais um e-mail (${resent} reenvios).`) : ''}
                </p>
              </div>
              <Button variant="ghost" className="self-start" leftIcon={<HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden />} onClick={backToForm}>
                Corrigir o e-mail
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-1.5">
                <ScreenTitle ref={heading.ref} id={`${base}-title`} tabIndex={-1} className={titleClass}>
                  Crie a sua conta
                </ScreenTitle>
                <p className="text-sm text-fg-muted">14 dias grátis, sem cartão de crédito. Leva menos de um minuto.</p>
              </div>
              <form noValidate onSubmit={submit} className="flex flex-col gap-4">
                <TextField
                  ref={nameRef}
                  label="Nome completo"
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
                  label="E-mail de trabalho"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="voce@empresa.com.br"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    clear('email')
                  }}
                  error={errors.email}
                />
                <div ref={passwordBox}>
                  <PasswordField
                    label="Senha"
                    value={password}
                    onValueChange={(v) => {
                      setPassword(v)
                      clear('password')
                    }}
                    autoComplete="new-password"
                    error={errors.password}
                  />
                </div>
                <div ref={termsBox}>
                  <Checkbox
                    checked={terms}
                    onCheckedChange={(v) => {
                      setTerms(v)
                      clear('terms')
                    }}
                    invalid={!!errors.terms}
                    label="Aceito os termos de uso e a política de privacidade"
                    description={
                      <span className="flex flex-col gap-1">
                        <span>
                          {demoLink('Ler os termos')} · {demoLink('Ler a política')}
                        </span>
                        {errors.terms && (
                          <span className="flex items-start gap-1.5 text-error">
                            <HugeiconsIcon icon={AlertCircleIcon} className="mt-px size-3.5 shrink-0" aria-hidden />
                            {errors.terms}
                          </span>
                        )}
                      </span>
                    }
                  />
                </div>
                <Button type="submit" fullWidth loading={creating}>
                  {creating ? 'Criando a conta…' : 'Criar conta'}
                </Button>
              </form>
              <p className="text-sm text-fg-muted">Já tem conta? {demoLink('Entrar')}</p>
            </>
          )}
          <p className="sr-only" aria-live="polite">
            {creating ? 'Criando a conta…' : resending ? 'Reenviando o e-mail…' : ''}
          </p>
        </div>
      </section>
    </div>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Six-digit verification code                                           */
/* ---------------------------------------------------------------------- */

type Channel = 'email' | 'sms'
type CodeStatus = 'idle' | 'verifying' | 'error' | 'success'

const destination = (c: Channel) => (c === 'email' ? `o e-mail ${maskEmail(DEMO_ACCOUNT.email)}` : `o número ${maskPhone(DEMO_ACCOUNT.phone)}, por SMS`)

/** Verification step: the code checks itself when complete, wrong codes can be retried, the code can be resent or sent another way. */
export function AuthCode() {
  const base = useId()
  const [channel, setChannel] = useState<Channel>('email')
  const [code, setCode] = useState('')
  const [status, setStatus] = useState<CodeStatus>('idle')
  const [verified, setVerified] = useState(false)
  const [left, setLeft] = useCountdown(30)
  const [picking, setPicking] = useState(false)
  const [pick, setPick] = useState<Channel>('sms')
  const [sending, setSending] = useState<'resend' | 'switch' | null>(null)
  const [notice, setNotice] = useState('')
  const pickerBox = useRef<HTMLDivElement>(null)
  const otherButton = useRef<HTMLButtonElement>(null)
  const heading = useHeadingFocus(verified)
  const later = useLater()

  const verify = (value: string) => {
    if (status === 'verifying' || status === 'success') return
    setNotice('')
    setStatus('verifying')
    later(900, () => {
      if (value !== DEMO_CODE) return setStatus('error')
      setStatus('success')
      later(700, () => {
        heading.request()
        setVerified(true)
      })
    })
  }

  const freshCode = (c: Channel, message: string) => {
    setChannel(c)
    setCode('')
    setStatus('idle')
    setLeft(30)
    setNotice(message)
  }

  const resend = () => {
    setSending('resend')
    later(800, () => {
      setSending(null)
      freshCode(channel, `Enviamos um código novo para ${destination(channel)}.`)
    })
  }

  const openPicker = () => {
    setPick(channel === 'email' ? 'sms' : 'email')
    setPicking(true)
    requestAnimationFrame(() => pickerBox.current?.querySelector<HTMLInputElement>('input:checked')?.focus())
  }
  const closePicker = () => {
    setPicking(false)
    requestAnimationFrame(() => otherButton.current?.focus())
  }
  const switchChannel = () => {
    setSending('switch')
    later(800, () => {
      setSending(null)
      setPicking(false)
      freshCode(pick, `Enviamos um código para ${destination(pick)}.`)
      requestAnimationFrame(() => otherButton.current?.focus())
    })
  }

  const restart = () => {
    setVerified(false)
    setCode('')
    setStatus('idle')
    setChannel('email')
    setNotice('')
    setLeft(30)
    heading.request()
  }

  return (
    <CardStage labelledBy={`${base}-title`}>
      <div className="surface-card flex w-full max-w-100 flex-col gap-6 rounded-xl p-5">
        <BrandMark name={BRAND} />
        {verified ? (
          <div className="flex flex-col gap-5">
            <IconTile icon={CheckmarkCircle02Icon} tone="success" />
            <div className="flex flex-col gap-1.5">
              <ScreenTitle ref={heading.ref} id={`${base}-title`} tabIndex={-1} className={titleClass}>
                Código confirmado
              </ScreenTitle>
              <p className="text-sm text-fg-muted">Pronto, você entrou na {BRAND}. Este aparelho fica confirmado por 30 dias e não vai pedir o código de novo.</p>
            </div>
            <Button variant="secondary" leftIcon={<HugeiconsIcon icon={Logout01Icon} aria-hidden />} onClick={restart}>
              Sair
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-3">
              <IconTile icon={channel === 'email' ? Mail01Icon : SmsCodeIcon} />
              <div className="flex flex-col gap-1.5">
                <ScreenTitle ref={heading.ref} id={`${base}-title`} tabIndex={-1} className={titleClass}>
                  Digite o código de verificação
                </ScreenTitle>
                <p className="text-sm text-fg-muted">
                  Enviamos um código de 6 dígitos para <strong className="font-medium text-fg">{destination(channel)}</strong>. Ele vale por 10 minutos.
                </p>
              </div>
            </div>
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                if (code.length === 6) verify(code)
              }}
              className="flex flex-col gap-4"
            >
              <OtpInput
                value={code}
                onValueChange={(v) => {
                  setCode(v)
                  if (status === 'error') setStatus('idle')
                }}
                onComplete={verify}
                status={status}
                statusMessage={status === 'error' ? 'Código incorreto. Confira os 6 dígitos e tente de novo.' : undefined}
              />
              <Button
                type="submit"
                fullWidth
                loading={status === 'verifying'}
                disabledReason={code.length < 6 && status !== 'verifying' ? 'Digite os 6 dígitos do código.' : undefined}
              >
                {status === 'verifying' ? 'Verificando…' : 'Verificar'}
              </Button>
            </form>
            <p className="text-xs text-fg-subtle">
              Na demonstração, use <code className="text-fg-muted">{DEMO_CODE}</code>. Outro código mostra o erro.
            </p>

            <div className="flex flex-col gap-3 border-t border-border pt-4">
              {picking ? (
                <div ref={pickerBox} className="flex flex-col gap-3">
                  <RadioGroup
                    label="Como você quer receber o código?"
                    variant="cards"
                    value={pick}
                    onValueChange={(v) => setPick(v as Channel)}
                    options={[
                      { value: 'email', label: 'E-mail', description: maskEmail(DEMO_ACCOUNT.email) },
                      { value: 'sms', label: 'SMS', description: maskPhone(DEMO_ACCOUNT.phone) },
                    ]}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" loading={sending === 'switch'} onClick={switchChannel}>
                      Enviar código
                    </Button>
                    <Button size="sm" variant="ghost" onClick={closePicker}>
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<HugeiconsIcon icon={RefreshIcon} aria-hidden />}
                    loading={sending === 'resend'}
                    disabledReason={left > 0 ? `Você poderá pedir outro código em ${left} s.` : undefined}
                    onClick={resend}
                  >
                    Reenviar código
                  </Button>
                  <Button ref={otherButton} size="sm" variant="ghost" onClick={openPicker}>
                    Usar outro método
                  </Button>
                </div>
              )}
              {!picking && left > 0 && <p className="text-xs text-fg-subtle tabular-nums">Novo código disponível em {left} s.</p>}
              <p role="status" className="min-h-4 text-xs text-success">
                {notice}
              </p>
            </div>
          </>
        )}
      </div>
    </CardStage>
  )
}

/**
 * Sign-in screens in three variations: e-mail and password with recovery and
 * company sign-in, sign-up beside scrolling testimonials with a confirmation
 * e-mail, and the six-digit verification code.
 */
export default function AuthScreensLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'senha', label: 'E-mail e senha', description: 'Entrada com validação, aviso de senha errada, Lembrar de mim, recuperação da senha no próprio cartão e entrada pela empresa.', Component: AuthPassword },
        { id: 'cadastro', label: 'Cadastro', description: 'Cadastro com regras e medidor da senha e aceite dos termos ao lado de depoimentos que rolam; depois, a confirmação por e-mail com reenvio.', Component: AuthSignup },
        { id: 'codigo', label: 'Código', description: 'Código de 6 dígitos que se confere sozinho, com erro e nova tentativa, reenvio após 30 s e troca entre e-mail e SMS.', Component: AuthCode },
      ]}
    />
  )
}
