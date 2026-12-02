import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, BookOpen01Icon, CheckmarkCircle02Icon, SourceCodeIcon, SquareLock01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { useInView, useReducedMotionConfig } from 'motion/react'
import { AvatarStack } from '../../components/avatar/Avatar'
import { Button, buttonClasses } from '../../components/button/Button'
import { CopyButton } from '../../components/button/CopyButton'
import { Field, Input } from '../../components/input/Input'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Marquee, PauseButton, SectionHeading, SectionVariants, cx, useIsoLayoutEffect } from '../sections'

/* Dados de exemplo (fictícios). O "hoje" da demo é sábado, 21/11/2026; nada usa new Date() na renderização. */

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v)
/** Demo links: they look and behave like links, but stay on the page. */
const stay = (e: MouseEvent) => e.preventDefault()

/* ---------------------------------------------------------------------- */
/* 1. Install terminal: the command of each package manager, ready to copy  */
/* ---------------------------------------------------------------------- */

type Manager = 'npm' | 'pnpm' | 'yarn' | 'bun'

const managers: Array<{ id: Manager; command: string; seconds: string; next: string }> = [
  { id: 'npm', command: 'npm install fila-rapida', seconds: '2,1 s', next: 'npx fila-rapida init' },
  { id: 'pnpm', command: 'pnpm add fila-rapida', seconds: '0,9 s', next: 'pnpm dlx fila-rapida init' },
  { id: 'yarn', command: 'yarn add fila-rapida', seconds: '1,4 s', next: 'yarn dlx fila-rapida init' },
  { id: 'bun', command: 'bun add fila-rapida', seconds: '0,4 s', next: 'bunx fila-rapida init' },
]

type OutputLine = { mark?: '✓' | '→'; text: string; tone: 'muted' | 'success' | 'primary' }

const outputFor = (m: (typeof managers)[number]): OutputLine[] => [
  { text: 'Baixando fila-rapida@2.4.0', tone: 'muted' },
  { text: 'Conferindo 12 dependências', tone: 'muted' },
  { mark: '✓', text: `12 pacotes instalados em ${m.seconds}`, tone: 'success' },
  { mark: '✓', text: 'Tipos do TypeScript incluídos', tone: 'success' },
  { mark: '→', text: `Próximo passo: ${m.next}`, tone: 'primary' },
]
const LINE_COUNT = 5
const lineTone = { muted: 'text-fg-muted', success: 'text-success', primary: 'text-primary-emphasis' }

const facts = ['Usa o Redis que o seu projeto já tem, sem servidor extra', 'Tenta de novo sozinha quando uma tarefa falha', 'Painel para acompanhar a fila em tempo real']

/** Developer CTA: the copy beside a terminal whose command follows the package manager; the output types itself once. */
export function CtaTerminal() {
  const base = useId()
  const [managerId, setManagerId] = useState<Manager>('npm')
  const manager = managers.find((m) => m.id === managerId) ?? managers[0]
  const lines = outputFor(manager)

  // The server and screen readers get the whole output. In the browser it starts empty and the
  // lines arrive one by one the first time the terminal is on screen (all at once with reduced motion).
  const reduce = useReducedMotionConfig() ?? false
  const terminal = useRef<HTMLDivElement>(null)
  const inView = useInView(terminal, { once: true, amount: 0.5 })
  const [shown, setShown] = useState(LINE_COUNT)
  useIsoLayoutEffect(() => {
    if (!reduce) setShown(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (reduce) {
      setShown(LINE_COUNT)
      return
    }
    if (!inView || shown >= LINE_COUNT) return
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 350 : 420)
    return () => clearTimeout(t)
  }, [inView, reduce, shown])
  const done = shown >= LINE_COUNT

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 @3xl:px-8 @3xl:py-16 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] @5xl:gap-16">
        <div className="flex flex-col items-start gap-6">
          <SectionHeading
            id={`${base}-title`}
            eyebrow="Fila Rápida para Node.js"
            title="A sua primeira tarefa na fila em menos de um minuto"
            description={
              <>
                A Fila Rápida tira do caminho as tarefas pesadas do seu app (<span className="whitespace-nowrap">e-mails</span>, relatórios, imagens) e roda tudo em segundo plano, sem travar quem está usando.
              </>
            }
          />
          <ul className="flex flex-col gap-2.5">
            {facts.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-fg-muted">
                <HugeiconsIcon icon={Tick02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
          <div className="flex w-full flex-col gap-2 @md:w-auto @md:flex-row">
            <a href="#" onClick={stay} className={buttonClasses('primary', 'lg')}>
              <HugeiconsIcon icon={BookOpen01Icon} aria-hidden />
              Ler a documentação
            </a>
            <a href="#" onClick={stay} className={buttonClasses('secondary', 'lg')}>
              <HugeiconsIcon icon={SourceCodeIcon} aria-hidden />
              Ver o código-fonte
            </a>
          </div>
          <p className="text-xs text-fg-subtle">Versão 2.4.0 · licença MIT · Node.js 18 ou mais novo</p>
        </div>

        <div ref={terminal} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border-strong bg-background-subtle shadow-lg">
          <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-3 py-2">
            <span className="flex min-w-0 items-center gap-2">
              <span aria-hidden className="flex gap-1.5">
                <span className="size-2.5 rounded-full bg-border-strong" />
                <span className="size-2.5 rounded-full bg-border-strong" />
                <span className="size-2.5 rounded-full bg-border-strong" />
              </span>
              <span className="hidden font-mono text-2xs text-fg-subtle @md:inline">Terminal</span>
            </span>
            <SegmentedControl<Manager>
              label="Gerenciador de pacotes"
              size="sm"
              value={managerId}
              onValueChange={setManagerId}
              options={managers.map((m) => ({ value: m.id, label: m.id }))}
            />
          </div>
          <div className="flex flex-col gap-4 p-4 font-mono text-sm @md:p-5">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-surface py-1.5 pr-1.5 pl-3 @md:gap-3">
              <span aria-hidden className="text-xs text-fg-subtle select-none @md:text-sm">
                $
              </span>
              <code className="min-w-0 flex-1 overflow-x-auto text-xs whitespace-nowrap text-fg scrollbar-none @md:text-sm">{manager.command}</code>
              <CopyButton value={manager.command} label="Copiar" showLabel size="sm" variant="secondary" className="shrink-0 font-sans" />
            </div>
            <div className="flex min-h-36 flex-col gap-1.5" aria-label="Saída da instalação" role="group">
              {lines.map((l, i) => (
                <p key={i} className={cx('flex gap-2 text-xs @md:text-sm', lineTone[l.tone], i >= shown && 'invisible', 'transition-opacity duration-300', i < shown ? 'opacity-100' : 'opacity-0')}>
                  {l.mark && (
                    <span aria-hidden className="shrink-0">
                      {l.mark}
                    </span>
                  )}
                  <span className="min-w-0 break-words">{l.text}</span>
                </p>
              ))}
              <p aria-hidden className={cx('mt-1 flex items-center gap-2 text-fg-subtle', !done && 'invisible')}>
                $<span className="inline-block h-4 w-2 bg-fg-muted" />
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Join card: a centred card with people who joined and an e-mail field  */
/* ---------------------------------------------------------------------- */

const readers = [
  { name: 'Juliana Ribeiro', src: '/fotos/pessoas/eduarda.webp' },
  { name: 'Diego Almeida', src: '/fotos/pessoas/diego.webp' },
  { name: 'Fernanda Costa', src: '/fotos/pessoas/fernanda.webp' },
  { name: 'Marcos Oliveira', src: '/fotos/pessoas/marcos.webp' },
]

/** Centred CTA card over the construction grid: social proof, one e-mail field, confirmation in place. */
export function CtaJoinCard() {
  const base = useId()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [sentTo, setSentTo] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const doneRef = useRef<HTMLHeadingElement>(null)
  const refocusInput = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  // The form and the confirmation swap places: keep the keyboard focus on what replaced them.
  useEffect(() => {
    if (status === 'done') doneRef.current?.focus()
    if (status === 'idle' && refocusInput.current) {
      refocusInput.current = false
      inputRef.current?.focus()
    }
  }, [status])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    const value = email.trim()
    const problem = !value ? 'Informe o seu e-mail para receber o plano da semana.' : !isEmail(value) ? 'Confira o e-mail: parece faltar o @ ou o domínio (como .com.br).' : null
    if (problem) {
      setError(problem)
      inputRef.current?.focus()
      return
    }
    setError(null)
    setStatus('sending')
    timer.current = setTimeout(() => {
      setSentTo(value)
      setStatus('done')
    }, 600)
  }

  const again = () => {
    setEmail('')
    refocusInput.current = true
    setStatus('idle')
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container relative isolate overflow-hidden">
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-construction [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
      <div className="mx-auto flex max-w-6xl justify-center px-4 py-16 @3xl:py-24">
        <div className="flex w-full max-w-md flex-col gap-6 rounded-xl border border-border-strong bg-surface p-5 shadow-lg @md:p-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <AvatarStack people={readers} size="sm" className="flex-col gap-2" label="Junte-se a 2.300 gestores que recebem o plano da semana" />
            <h2 id={`${base}-title`} className="text-2xl font-semibold tracking-tight text-balance">
              Comece a semana com o plano pronto
            </h2>
            <p className="text-sm text-fg-muted">Toda segunda, às 7h, um e-mail curto com as prioridades do caixa, das vendas e da equipe. Leva 4 minutos para ler.</p>
          </div>

          {status === 'done' ? (
            <div role="status" className="flex flex-col items-center gap-3 rounded-lg border border-success/30 bg-success/8 p-4 text-center">
              <h3 ref={doneRef} tabIndex={-1} className="flex items-center gap-2 text-base font-medium outline-none">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-5 text-success" aria-hidden />
                Inscrição feita
              </h3>
              <p className="text-sm text-fg-muted">
                O primeiro plano chega na segunda, 23/11, às 7h, em <strong className="font-medium break-all text-fg">{sentTo}</strong>. Se não aparecer, procure na caixa de promoções.
              </p>
              <Button size="sm" variant="ghost" onClick={again}>
                Usar outro e-mail
              </Button>
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="flex flex-col gap-3">
              <Field label="Seu e-mail de trabalho" error={error ?? undefined}>
                {(f) => (
                  <Input
                    {...f}
                    ref={inputRef}
                    type="email"
                    autoComplete="email"
                    inputSize="lg"
                    placeholder="voce@suaempresa.com.br"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (error) setError(null)
                    }}
                  />
                )}
              </Field>
              <Button type="submit" size="lg" fullWidth loading={status === 'sending'} rightIcon={status === 'sending' ? undefined : <HugeiconsIcon icon={ArrowRight02Icon} aria-hidden />}>
                Quero receber
              </Button>
            </form>
          )}

          <p className="flex items-start gap-2 border-t border-border pt-4 text-xs text-fg-subtle">
            <HugeiconsIcon icon={SquareLock01Icon} className="mt-px size-3.5 shrink-0" aria-hidden />
            Sem propaganda. Você cancela com um clique em qualquer e-mail, e o seu endereço não vai para mais ninguém.
          </p>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Tag marquee: a split panel with three rows of business segments       */
/* ---------------------------------------------------------------------- */

const segmentRows: Array<{ direction: 'left' | 'right'; speed: number; tags: string[] }> = [
  { direction: 'left', speed: 26, tags: ['Padarias', 'Clínicas', 'Oficinas', 'Escolas', 'Academias', 'Pet shops', 'Salões de beleza', 'Restaurantes'] },
  { direction: 'right', speed: 36, tags: ['Lojas de roupa', 'Farmácias', 'Mercadinhos', 'Escritórios de contabilidade', 'Imobiliárias', 'Floriculturas', 'Óticas', 'Papelarias'] },
  { direction: 'left', speed: 19, tags: ['Lavanderias', 'Consultórios', 'Pousadas', 'Cafeterias', 'Autoescolas', 'Construtoras', 'Hortifrútis', 'Estúdios de tatuagem'] },
]

/** Split CTA panel: copy and two actions on one side, three rows of segment tags drifting on the other. */
export function CtaTagMarquee() {
  const base = useId()
  const [paused, setPaused] = useState(false)
  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto max-w-6xl px-4 py-12 @3xl:px-8 @3xl:py-16">
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-surface @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="flex flex-col items-start gap-6 p-6 @3xl:p-10">
            <SectionHeading
              id={`${base}-title`}
              eyebrow="Para todo tipo de negócio"
              title="Feito para quem vende, atende e emite nota todo dia"
              description="Do mercadinho do bairro ao escritório com vinte pessoas: o Ipê se ajusta ao jeito que o seu negócio já trabalha. Comece grátis e chame a equipe quando quiser."
            />
            <div className="flex w-full flex-col gap-2 @md:w-auto @md:flex-row">
              <a href="#" onClick={stay} className={buttonClasses('primary', 'lg')}>
                Começar grátis
                <HugeiconsIcon icon={ArrowRight02Icon} aria-hidden />
              </a>
              <a href="#" onClick={stay} className={buttonClasses('secondary', 'lg')}>
                Falar com vendas
              </a>
            </div>
            <p className="text-xs text-fg-subtle">30 dias grátis, sem cartão de crédito. Mais de 18 mil negócios em 1.900 cidades.</p>
          </div>

          <div className="flex min-w-0 flex-col justify-center gap-3 border-t border-border bg-background-subtle py-8 @4xl:border-t-0 @4xl:border-l">
            <div role="group" aria-label="Segmentos que usam o Ipê" className="flex flex-col gap-3">
              {segmentRows.map((row) => (
                <Marquee key={row.tags[0]} direction={row.direction} speed={row.speed} gap={8} paused={paused} className="px-6">
                  {row.tags.map((tag) => (
                    <span key={tag} className="inline-flex h-control-md shrink-0 items-center gap-2 rounded-full border border-border bg-surface px-3.5 text-sm whitespace-nowrap text-fg-muted">
                      <span aria-hidden className="size-1.5 rounded-full bg-primary/70" />
                      {tag}
                    </span>
                  ))}
                </Marquee>
              ))}
            </div>
            <div className="flex min-h-control-sm items-center justify-between gap-2 px-6">
              <p className="text-xs text-fg-subtle">Alguns dos segmentos que usam o Ipê</p>
              <PauseButton paused={paused} onPausedChange={setPaused} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * CTA sections: the block that asks for the next step, in three variations.
 * A developer install terminal with the command of each package manager, a
 * centred card that signs up by e-mail, and a split panel with drifting tags.
 */
export default function CtaSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        {
          id: 'terminal',
          label: 'Terminal de instalação',
          description: 'Texto e duas ações ao lado de um terminal: npm, pnpm, yarn ou bun trocam o comando, que se copia com um clique, e a saída aparece linha a linha.',
          Component: CtaTerminal,
        },
        {
          id: 'cartao',
          label: 'Cartão com e-mail',
          description: 'Cartão centralizado com quem já recebe o e-mail, um campo validado ao enviar e a confirmação no lugar do formulário.',
          Component: CtaJoinCard,
        },
        {
          id: 'etiquetas',
          label: 'Faixa de etiquetas',
          description: 'Painel dividido: título e duas ações de um lado, três faixas de segmentos de negócio andando em sentidos alternados do outro, com pausa.',
          Component: CtaTagMarquee,
        },
      ]}
    />
  )
}
