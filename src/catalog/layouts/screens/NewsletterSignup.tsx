import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, CheckmarkCircle02Icon, Clock01Icon, Mail01Icon } from '@hugeicons/core-free-icons'
import { Avatar, AvatarStack } from '../../components/avatar/Avatar'
import { Button } from '../../components/button/Button'
import { CheckboxGroup } from '../../components/checkbox-group/CheckboxGroup'
import { Dialog } from '../../components/dialog/Dialog'
import { Field, Input, TextField } from '../../components/input/Input'
import { RadioGroup } from '../../components/radio-group/RadioGroup'
import { RollingNumber, SectionVariants } from '../sections'

/* Dados de exemplo (fictícios): a newsletter Caixa em Dia, suas edições e leitores. Hoje na demo: sábado, 21/11/2026. */

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v)
const emailProblem = (v: string) =>
  !v ? 'Informe o seu e-mail para receber a newsletter.' : !isEmail(v) ? 'Confira o e-mail: parece faltar o @ ou o domínio (como .com.br).' : null
const listPt = (items: string[]) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`)

function useTimer() {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (fn: () => void, ms: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(fn, ms)
  }
}

/* ---------------------------------------------------------------------- */
/* 1. Latest issues: sign-up beside four issues that open in a dialog     */
/* ---------------------------------------------------------------------- */

const issues = [
  {
    number: 48,
    date: '17/11/2026',
    iso: '2026-11-17',
    minutes: 6,
    title: 'Reserva de emergência: quanto guardar e onde deixar o dinheiro',
    paragraphs: [
      'Uma reserva de emergência cobre de três a seis meses dos custos fixos do negócio: aluguel, salários, contador e sistemas. Some esses valores e multiplique pelo número de meses que deixaria você tranquilo.',
      'O dinheiro precisa render e poder ser sacado no mesmo dia. Aplicações com resgate diário costumam servir; deixe para investir a longo prazo só o que sobrar depois da reserva pronta.',
      'Comece pequeno: separar 5% do que entra toda semana já cria o hábito. Na próxima edição, mostramos como deixar isso automático no banco.',
    ],
  },
  {
    number: 47,
    date: '10/11/2026',
    iso: '2026-11-10',
    minutes: 5,
    title: '13º salário: quanto separar por mês para não apertar em dezembro',
    paragraphs: [
      'O 13º de cada funcionário é um salário a mais no fim do ano, pago em duas parcelas: a primeira até 30/11 e a segunda até 20/12.',
      'Para não apertar o caixa, divida o valor total por 12 e separe essa parte todo mês, numa conta só para isso. Quem começa em novembro precisa juntar tudo em poucas semanas.',
      'Some também os encargos, como o FGTS, que incide sobre o 13º. O seu contador passa o valor exato; anote as duas datas na agenda.',
    ],
  },
  {
    number: 46,
    date: '03/11/2026',
    iso: '2026-11-03',
    minutes: 7,
    title: 'Pix, boleto ou cartão: o que sai mais barato para receber',
    paragraphs: [
      'Cada forma de receber tem um custo. No cartão de crédito, a taxa costuma ficar entre 3% e 5% por venda, e o dinheiro pode levar 30 dias para cair.',
      'O boleto tem tarifa fixa por emissão, que pesa nas vendas pequenas. O Pix para empresas vai de grátis a cerca de 1% e cai na hora.',
      'Faça a conta com as vendas do mês passado: some quanto pagou de taxa em cada forma. Muitas vezes, um desconto de 2% no Pix sai mais barato que a taxa do cartão.',
    ],
  },
  {
    number: 45,
    date: '27/10/2026',
    iso: '2026-10-27',
    minutes: 4,
    title: 'Fluxo de caixa em 15 minutos por semana',
    paragraphs: [
      'Fluxo de caixa é a lista do que vai entrar e sair nas próximas semanas. Não precisa de sistema caro: uma tabela com data, valor e descrição já resolve.',
      'Toda segunda, reserve 15 minutos: confira o saldo do banco, lance as contas a pagar da semana e o que os clientes prometeram pagar.',
      'Se o saldo previsto ficar negativo em algum dia, você descobre com antecedência e negocia o prazo antes de pagar juros.',
    ],
  },
]

const editors = [
  { name: 'Marina Duarte', src: '/fotos/pessoas/marina.webp' },
  { name: 'Eduardo Pires', src: '/fotos/pessoas/eduardo.webp' },
  { name: 'Patrícia Gomes', src: '/fotos/pessoas/patricia.webp' },
]

/** Newsletter sign-up beside its four latest issues; each issue opens a preview with a way to subscribe. */
export function NewsletterIssues() {
  const base = useId()
  const later = useTimer()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'sending'>('idle')
  const [subscribed, setSubscribed] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(0)
  const emailRef = useRef<HTMLInputElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)
  const fallback = useRef<ReturnType<typeof setTimeout>>(undefined)
  /** "Assinar a newsletter" in the dialog: once it closes, focus goes to the e-mail field instead of the issue. */
  const toEmail = useRef(false)
  const issue = issues[shown]

  useEffect(() => () => clearTimeout(fallback.current), [])
  useEffect(() => {
    if (subscribed) doneRef.current?.focus()
  }, [subscribed])

  const focusEmail = () => {
    if (!toEmail.current) return
    toEmail.current = false
    clearTimeout(fallback.current)
    emailRef.current?.focus()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    const v = email.trim()
    const problem = emailProblem(v)
    setError(problem)
    if (problem) return emailRef.current?.focus()
    setStatus('sending')
    later(() => {
      setStatus('idle')
      setSubscribed(v)
    }, 700)
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-14 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] @3xl:gap-12 @3xl:px-8 @3xl:py-16">
        <div className="flex flex-col gap-5">
          <span className="inscription text-fg-subtle">Newsletter semanal</span>
          <h2 id={`${base}-title`} className="text-2xl font-semibold tracking-tight">
            Caixa em Dia
          </h2>
          <p className="text-base text-fg-muted">
            Toda terça, uma carta curta sobre o dinheiro do seu negócio: como pagar menos juros, organizar o caixa e chegar tranquilo aos impostos.
          </p>

          {subscribed ? (
            <div ref={doneRef} tabIndex={-1} role="status" className="flex flex-col items-start gap-2 rounded-xl border border-success/30 bg-surface p-4">
              <p className="flex items-center gap-2 text-sm font-medium">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 shrink-0 text-success" aria-hidden />
                Inscrição confirmada
              </p>
              <p className="text-sm text-fg-muted">
                A próxima edição chega na terça, 24/11, em <strong className="font-medium break-all text-fg">{subscribed}</strong>.
              </p>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setSubscribed(null)
                  setEmail('')
                }}
              >
                Usar outro e-mail
              </Button>
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="flex flex-col gap-2">
              <Field label="Seu e-mail" hint="Grátis. Para sair, é um clique no fim de cada carta." error={error ?? undefined}>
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
                    <Button type="submit" loading={status === 'sending'}>
                      Assinar
                    </Button>
                  </div>
                )}
              </Field>
            </form>
          )}
          <AvatarStack people={editors} size="xs" label="Escrita por Marina Duarte e equipe" />
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-base font-semibold">Últimas edições</h3>
          <ul className="flex flex-col gap-2">
            {issues.map((it, i) => (
              <li key={it.number}>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => {
                    setShown(i)
                    setOpen(true)
                  }}
                  onFocus={focusEmail}
                  className="group flex w-full items-start gap-4 rounded-xl border border-border bg-surface p-4 text-left transition-colors duration-150 hover:border-border-strong hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="flex flex-wrap items-center gap-x-2 text-2xs text-fg-subtle tabular-nums">
                      <span className="inscription">Nº {it.number}</span>
                      <span aria-hidden>·</span>
                      <time dateTime={it.iso}>{it.date}</time>
                    </span>
                    <span className="text-base font-medium text-fg">{it.title}</span>
                    <span className="flex items-center gap-1.5 text-xs text-fg-muted">
                      <HugeiconsIcon icon={Clock01Icon} className="size-3.5" aria-hidden />
                      {it.minutes} min de leitura
                    </span>
                  </span>
                  <HugeiconsIcon
                    icon={ArrowRight02Icon}
                    className="mt-1 size-4 shrink-0 text-fg-subtle transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                    aria-hidden
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={issue.title}
        description={`Edição nº ${issue.number} · ${issue.date} · ${issue.minutes} min de leitura`}
        footer={
          subscribed ? (
            <>
              <p className="mr-auto text-xs text-fg-muted">Você já assina. A próxima chega na terça.</p>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                Fechar
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Fechar
              </Button>
              <Button
                onClick={() => {
                  toEmail.current = true
                  setOpen(false)
                  // The dialog hands focus back to the issue (redirected above); if that never happens, go to the field anyway.
                  clearTimeout(fallback.current)
                  fallback.current = setTimeout(() => {
                    if (toEmail.current) {
                      toEmail.current = false
                      emailRef.current?.focus()
                    }
                  }, 450)
                }}
              >
                Assinar a newsletter
              </Button>
            </>
          )
        }
      >
        <div className="flex flex-col gap-3 text-sm text-fg-muted">
          {issue.paragraphs.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
      </Dialog>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Compact strip: one line, a reader count that rolls when you join     */
/* ---------------------------------------------------------------------- */

/** A one-line sign-up strip at the end of a blog post; the reader count rolls up by one on sign-up. */
export function NewsletterStrip() {
  const base = useId()
  const later = useTimer()
  const [readers, setReaders] = useState(18_432)
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const emailRef = useRef<HTMLInputElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === 'done') doneRef.current?.focus()
  }, [status])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    const problem = emailProblem(email.trim())
    setError(problem)
    if (problem) return emailRef.current?.focus()
    setStatus('sending')
    later(() => {
      setReaders((r) => r + 1)
      setStatus('done')
    }, 600)
  }

  return (
    <div className="@container flex flex-col">
      <article aria-labelledby={`${base}-post`} className="mx-auto w-full max-w-3xl px-4 pt-12 pb-10 @3xl:px-8">
        <span className="inscription text-fg-subtle">Blog Caixa em Dia · 6 min de leitura</span>
        <h2 id={`${base}-post`} className="mt-3 text-2xl font-semibold tracking-tight text-balance">
          Como montar a reserva de emergência do seu negócio
        </h2>
        <p className="mt-4 text-base text-fg-muted">
          Some os custos fixos de um mês (aluguel, salários, contador e sistemas) e multiplique por três. Esse é o primeiro degrau da reserva, e dá para chegar lá separando um pouco toda semana.
        </p>
        <p className="mt-3 text-base text-fg-muted">Deixe o dinheiro numa aplicação com resgate no mesmo dia: a reserva serve para o imprevisto, não para render o máximo.</p>
      </article>

      <section aria-labelledby={`${base}-title`} className="px-4 pb-14 @3xl:px-8">
        <div className="mx-auto flex max-w-5xl flex-col gap-5 rounded-2xl border border-border-strong bg-surface p-5 shadow-sm @3xl:flex-row @3xl:items-center @3xl:gap-6 @3xl:p-6">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/14 text-primary-emphasis">
              <HugeiconsIcon icon={Mail01Icon} className="size-5" />
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <h2 id={`${base}-title`} className="text-md font-semibold tracking-tight">
                Receba a Caixa em Dia toda terça
              </h2>
              <p className="text-sm text-fg-muted">
                Uma dica prática de caixa por semana, em 5 minutos de leitura.{' '}
                <span className="whitespace-nowrap">
                  <RollingNumber value={readers} className="font-medium text-fg" /> leitores
                </span>{' '}
                já recebem.
              </p>
            </div>
          </div>
          <div className="w-full @3xl:w-80 @3xl:shrink-0">
            {status === 'done' ? (
              <div ref={doneRef} tabIndex={-1} role="status" className="flex flex-col items-start gap-1 rounded-xl border border-success/30 bg-background-subtle p-3">
                <p className="flex items-start gap-2 text-sm font-medium">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                  Pronto! A próxima edição chega na terça.
                </p>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setStatus('idle')
                    setEmail('')
                  }}
                >
                  Inscrever outro e-mail
                </Button>
              </div>
            ) : (
              <form noValidate onSubmit={submit}>
                <Field label="Seu e-mail" error={error ?? undefined}>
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
                      <Button type="submit" loading={status === 'sending'}>
                        Assinar
                      </Button>
                    </div>
                  )}
                </Field>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Addressed letter: the preview writes itself as you fill the form     */
/* ---------------------------------------------------------------------- */

const subjects = [
  { value: 'financas', label: 'Finanças', phrase: 'finanças' },
  { value: 'vendas', label: 'Vendas', phrase: 'vendas' },
  { value: 'pessoas', label: 'Gestão de pessoas', phrase: 'gestão de pessoas' },
  { value: 'impostos', label: 'Impostos', phrase: 'impostos' },
]
const frequencies = [
  { value: 'semanal', label: 'Semanal', description: 'Toda terça-feira', lead: 'Toda terça-feira' },
  { value: 'quinzenal', label: 'Quinzenal', description: 'Uma terça sim, outra não', lead: 'A cada duas semanas, sempre numa terça-feira' },
]

/** A sign-up form beside a letter that addresses itself: the greeting, the subjects and the frequency follow the form. */
export function NewsletterLetter() {
  const base = useId()
  const later = useTimer()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [chosen, setChosen] = useState<string[]>([])
  const [freq, setFreq] = useState('semanal')
  const [errors, setErrors] = useState<{ email?: string; subjects?: string }>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const emailRef = useRef<HTMLInputElement>(null)
  const subjectsRef = useRef<HTMLDivElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)

  const first = name.trim().split(/\s+/)[0] ?? ''
  const phrases = subjects.filter((s) => chosen.includes(s.value)).map((s) => s.phrase)
  const frequency = frequencies.find((f) => f.value === freq) ?? frequencies[0]

  useEffect(() => {
    if (status === 'done') doneRef.current?.focus()
  }, [status])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    const next = { email: emailProblem(email.trim()) ?? undefined, subjects: chosen.length ? undefined : 'Escolha pelo menos um assunto.' }
    setErrors(next)
    if (next.email) return emailRef.current?.focus()
    if (next.subjects) return subjectsRef.current?.querySelector<HTMLInputElement>('input[type=checkbox]')?.focus()
    setStatus('sending')
    later(() => setStatus('done'), 700)
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 @3xl:px-8 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @4xl:items-start">
        <div className="flex flex-col gap-5">
          <span className="inscription text-fg-subtle">Newsletter Caixa em Dia</span>
          <h2 id={`${base}-title`} className="text-2xl font-semibold tracking-tight text-balance">
            Monte a sua carta
          </h2>
          <p className="text-base text-fg-muted">Escolha os assuntos e a frequência. A prévia mostra como a sua carta vai chegar.</p>

          {status === 'done' ? (
            <div ref={doneRef} tabIndex={-1} role="status" className="flex flex-col items-start gap-2 rounded-xl border border-success/30 bg-surface p-5">
              <p className="flex items-center gap-2 text-base font-medium">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-5 shrink-0 text-success" aria-hidden />
                {first ? `A primeira carta chega amanhã, ${first}.` : 'A primeira carta chega amanhã.'}
              </p>
              <p className="text-sm text-fg-muted">
                Vai para <strong className="font-medium break-all text-fg">{email.trim()}</strong>, sobre {listPt(phrases)}, {frequency.label.toLowerCase()}.
              </p>
              <Button size="sm" variant="ghost" onClick={() => setStatus('idle')}>
                Mudar as escolhas
              </Button>
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="flex flex-col gap-5">
              <div className="grid gap-4 @md:grid-cols-2">
                <TextField label="Nome" hint="Opcional. Usamos para começar a carta." autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} />
                <TextField
                  ref={emailRef}
                  label="E-mail"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="voce@empresa.com.br"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errors.email) setErrors((er) => ({ ...er, email: undefined }))
                  }}
                  error={errors.email}
                />
              </div>
              <div ref={subjectsRef}>
                <CheckboxGroup
                  label="Assuntos"
                  hint="Escolha pelo menos um."
                  required
                  orientation="horizontal"
                  options={subjects.map(({ value, label }) => ({ value, label }))}
                  value={chosen}
                  onValueChange={(v) => {
                    setChosen(v)
                    if (v.length && errors.subjects) setErrors((er) => ({ ...er, subjects: undefined }))
                  }}
                  error={errors.subjects}
                />
              </div>
              <RadioGroup
                label="Frequência"
                variant="cards"
                orientation="horizontal"
                options={frequencies.map(({ value, label, description }) => ({ value, label, description }))}
                value={freq}
                onValueChange={setFreq}
              />
              <Button type="submit" loading={status === 'sending'} className="self-start">
                Assinar a newsletter
              </Button>
            </form>
          )}
        </div>

        <figure aria-labelledby={`${base}-letter`} className="m-0 flex flex-col rounded-xl border border-border-strong bg-surface-elevated p-5 shadow-sm @md:p-6">
          <figcaption id={`${base}-letter`} className="inscription mb-3 text-fg-subtle">
            Prévia da carta
          </figcaption>
          <dl className="flex flex-col gap-1 border-b border-border pb-3 text-xs">
            <div className="flex gap-2">
              <dt className="w-14 shrink-0 text-fg-subtle">De</dt>
              <dd>Marina, da Caixa em Dia</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-14 shrink-0 text-fg-subtle">Para</dt>
              <dd className="min-w-0 break-all">{email.trim() || 'o seu e-mail'}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-14 shrink-0 text-fg-subtle">Assunto</dt>
              <dd>Sua primeira carta</dd>
            </div>
          </dl>
          <div className="flex flex-col gap-3 pt-4 text-sm">
            <p className="font-medium break-words">Olá, {first || 'leitor'},</p>
            {phrases.length ? (
              <p className="text-fg-muted">
                {frequency.lead}, você vai receber uma carta curta sobre {listPt(phrases)}, com exemplos de negócios como o seu e uma tarefa para fazer em 15 minutos.
              </p>
            ) : (
              <p className="text-fg-subtle italic">Marque pelo menos um assunto no formulário e eu conto aqui o que vai chegar para você.</p>
            )}
            <p className="text-fg-muted">Se algum assunto deixar de fazer sentido, é só responder esta carta.</p>
            <div className="flex items-center gap-3 pt-2">
              <Avatar name="Marina Duarte" src="/fotos/pessoas/marina.webp" size="md" />
              <p className="flex flex-col">
                <span className="text-fg-muted">Um abraço,</span>
                <span className="font-medium">Marina Duarte</span>
                <span className="text-xs text-fg-subtle">Editora da Caixa em Dia</span>
              </p>
            </div>
          </div>
        </figure>
      </div>
    </section>
  )
}

/**
 * Newsletter sign-up: a form beside the latest issues (each opens a preview),
 * a compact one-line strip with a rolling reader count, and a letter that
 * addresses itself as the form is filled in.
 */
export default function NewsletterSignupLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'edicoes', label: 'Últimas edições', description: 'Cadastro por e-mail ao lado das quatro últimas edições; cada uma abre uma prévia numa janela, com Assinar.', Component: NewsletterIssues },
        { id: 'faixa', label: 'Faixa compacta', description: 'Campo e botão numa linha no fim de um texto do blog; ao assinar, o número de leitores sobe com dígitos que rolam.', Component: NewsletterStrip },
        { id: 'carta', label: 'Carta endereçada', description: 'Nome, e-mail, assuntos e frequência; a carta ao lado muda a cada letra digitada e a cada assunto marcado.', Component: NewsletterLetter },
      ]}
    />
  )
}
