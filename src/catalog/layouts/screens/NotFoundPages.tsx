import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Activity01Icon,
  ArrowUpRight01Icon,
  CheckmarkCircle02Icon,
  CustomerSupportIcon,
  HelpCircleIcon,
  Home01Icon,
  NewspaperIcon,
  Search01Icon,
  Tag01Icon,
  Unlink02Icon,
} from '@hugeicons/core-free-icons'
import { useAnimationFrame, useInView, useReducedMotionConfig } from 'motion/react'
import { Button } from '../../components/button/Button'
import { EmptyState } from '../../components/empty-state/EmptyState'
import { Field, Input, Textarea } from '../../components/input/Input'
import { BrandMark, PauseButton, SectionVariants, cx, ScreenTitle } from '../sections'

/* Dados de exemplo (fictícios): o site da Nota Leve e o endereço que não existe. */
const BRAND = 'Nota Leve'
const DOMAIN = 'notaleve.com.br'
const BROKEN = '/planos-2025'

const demoLink = { href: '#', onClick: (e: { preventDefault: () => void }) => e.preventDefault() }

/** Lower case and without accents, so "preço" finds "Preços" and "precos". */
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

/** A value that settles `ms` after the last change: live regions read it once, not on every key. */
function useSettled<T>(value: T, ms = 450) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setSettled(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return settled
}

function Stage({ labelledBy, children, className }: { labelledBy: string; children: ReactNode; className?: string }) {
  return (
    <section aria-labelledby={labelledBy} className={cx('@container relative isolate overflow-hidden', className)}>
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-construction opacity-60 [mask-image:radial-gradient(ellipse_at_top,#000,transparent_70%)]" />
      {children}
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 1. Radar search                                                          */
/* ---------------------------------------------------------------------- */

const sitePages = [
  { title: 'Início', path: '/', summary: 'Emita notas fiscais e acompanhe as vendas da sua empresa num lugar só.', keywords: 'pagina inicial home' },
  { title: 'Preços', path: '/precos', summary: 'Planos Essencial e Profissional, com 14 dias grátis e cobrança mensal ou anual.', keywords: 'planos valores assinatura' },
  { title: 'Nota fiscal automática', path: '/recursos/nota-fiscal', summary: 'A nota sai sozinha a cada venda paga e vai para o cliente por e-mail.', keywords: 'emitir nfe nfse' },
  { title: 'Relatórios de vendas', path: '/recursos/relatorios', summary: 'Faturamento do mês, impostos previstos e os clientes que mais compram.', keywords: 'faturamento graficos' },
  { title: 'Central de ajuda', path: '/ajuda', summary: 'Respostas para as dúvidas mais comuns, com passo a passo e vídeos curtos.', keywords: 'suporte duvidas perguntas' },
  { title: 'Como emitir a primeira nota', path: '/ajuda/primeira-nota', summary: 'O certificado digital, os dados da empresa e a primeira emissão em 10 minutos.', keywords: 'certificado tutorial passo a passo' },
  { title: 'Blog', path: '/blog', summary: 'Dicas de gestão, impostos e vendas para pequenas empresas.', keywords: 'artigos noticias' },
  { title: 'Status do sistema', path: '/status', summary: 'Situação da emissão de notas e das integrações, atualizada a cada minuto.', keywords: 'fora do ar instabilidade' },
  { title: 'Contato', path: '/contato', summary: 'Fale com a equipe por chat, e-mail ou telefone, de segunda a sábado.', keywords: 'atendimento telefone' },
  { title: 'Segurança e privacidade', path: '/seguranca', summary: 'Como guardamos os seus dados e o que fazemos para proteger a sua conta.', keywords: 'lgpd dados protecao' },
]
const suggested = ['/precos', '/ajuda', '/ajuda/primeira-nota', '/'].map((p) => sitePages.find((s) => s.path === p)!)
const tryWords = ['preços', 'certificado', 'status']

/** Marks the first place the query appears in a title (accents ignored). */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = fold(query.trim())
  const at = q ? fold(text).indexOf(q) : -1
  if (at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-sm bg-primary/14 px-0.5 text-fg">{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  )
}

/** The radar: rings, a sweeping beam and a few blips. The beam turns only on screen, unpaused and with full motion. */
function Radar({ paused }: { paused: boolean }) {
  const reduce = useReducedMotionConfig() ?? false
  const svg = useRef<SVGSVGElement>(null)
  const beam = useRef<SVGGElement>(null)
  const angle = useRef(300)
  const inView = useInView(svg)
  const running = !reduce && !paused && inView
  useAnimationFrame((_, delta) => {
    if (!running || !beam.current) return
    // A quarter turn per second: one sweep every 4 s.
    angle.current = (angle.current + delta * 0.09) % 360
    beam.current.setAttribute('transform', `rotate(${angle.current} 120 120)`)
  })
  const wedge = (from: number, to: number) => {
    const p = (deg: number) => {
      const r = ((deg - 90) * Math.PI) / 180
      return `${(120 + 108 * Math.cos(r)).toFixed(2)} ${(120 + 108 * Math.sin(r)).toFixed(2)}`
    }
    return `M120 120 L${p(from)} A108 108 0 0 1 ${p(to)} Z`
  }
  return (
    <svg ref={svg} viewBox="0 0 240 240" aria-hidden className="size-52 @3xl:size-60">
      <circle cx="120" cy="120" r="108" className="fill-primary/5 stroke-border-strong" />
      {[78, 48].map((r) => (
        <circle key={r} cx="120" cy="120" r={r} className="fill-none stroke-border" />
      ))}
      <path d="M12 120 H228 M120 12 V228" className="stroke-border" />
      <g ref={beam} transform="rotate(300 120 120)">
        <path d={wedge(-45, -28)} className="fill-primary/8" />
        <path d={wedge(-28, -12)} className="fill-primary/15" />
        <path d={wedge(-12, 0)} className="fill-primary/25" />
        <path d="M120 120 V12" className="stroke-primary" strokeWidth="1.5" />
      </g>
      {[
        [70, 58],
        [176, 84],
        [158, 176],
        [62, 160],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3" className="fill-fg-subtle" />
      ))}
      <circle cx="120" cy="120" r="36" className="fill-background stroke-border-strong" />
      <text x="120" y="133" textAnchor="middle" className="fill-fg font-mono" fontSize="34" fontWeight="600">
        404
      </text>
    </svg>
  )
}

/** 404 with a radar sweeping for the page and a real search over the site's pages. */
export function NotFoundSearch() {
  const base = useId()
  const [paused, setPaused] = useState(false)
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const q = query.trim()

  const results = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean)
    if (!words.length) return []
    return sitePages.filter((p) => {
      const hay = fold(`${p.title} ${p.path} ${p.summary} ${p.keywords}`)
      return words.every((w) => hay.includes(w))
    })
  }, [q])

  const spoken = useSettled(q ? (results.length ? `${results.length} ${results.length === 1 ? 'página encontrada' : 'páginas encontradas'}` : 'Nenhuma página encontrada') : '')

  const search = (word: string) => {
    setQuery(word)
    inputRef.current?.focus()
  }

  return (
    <Stage labelledBy={`${base}-title`}>
      <header className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 @3xl:px-8">
        <BrandMark name={BRAND} />
        <Button size="sm" variant="ghost" leftIcon={<HugeiconsIcon icon={Home01Icon} aria-hidden />}>
          Ir para o início
        </Button>
      </header>

      <div className="mx-auto flex max-w-2xl flex-col items-center gap-8 px-4 pt-6 pb-16 text-center @3xl:pt-10">
        <div className="relative">
          <Radar paused={paused} />
          <span className="absolute -right-2 bottom-0">
            <PauseButton paused={paused} onPausedChange={setPaused} />
          </span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <span className="inscription text-fg-subtle">Erro 404 · página não encontrada</span>
          <ScreenTitle id={`${base}-title`} className="text-3xl font-semibold tracking-tight text-balance @5xl:text-4xl">
            Esta página saiu do radar
          </ScreenTitle>
          <p className="max-w-lg text-base text-fg-muted">
            O endereço <code className="rounded-sm bg-muted px-1 text-sm break-all text-fg">{BROKEN}</code> não existe ou mudou de lugar. Busque no site ou escolha um caminho abaixo.
          </p>
        </div>

        <form role="search" aria-label="No site" onSubmit={(e) => e.preventDefault()} className="flex w-full max-w-lg flex-col gap-2 text-left">
          <Field label="Buscar no site">
            {(f) => (
              <Input
                {...f}
                ref={inputRef}
                type="search"
                inputSize="lg"
                leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
                placeholder="Ex.: preços, certificado, status"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            )}
          </Field>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-fg-subtle">
            Experimente:
            {tryWords.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => search(w)}
                className="rounded-md border border-border px-1.5 py-0.5 text-fg-muted transition-colors hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
              >
                {w}
              </button>
            ))}
          </p>
        </form>
        <p className="sr-only" aria-live="polite">
          {spoken}
        </p>

        <section aria-labelledby={`${base}-list`} className="flex w-full flex-col gap-3 text-left">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id={`${base}-list`} className="text-sm font-medium text-fg">
              {q ? `Resultados para “${q}”` : 'Caminhos mais procurados'}
            </h2>
            {q && (
              <span className="shrink-0 text-xs text-fg-subtle tabular-nums">
                {results.length} {results.length === 1 ? 'página' : 'páginas'}
              </span>
            )}
          </div>
          {q && !results.length ? (
            <EmptyState
              variant="dashed"
              icon={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
              title="Nada encontrado no site"
              description={`Nenhuma página fala de “${q}”. Tente uma palavra mais curta, como preços ou ajuda.`}
              actions={
                <>
                  <Button size="sm" variant="secondary" onClick={() => search('')}>
                    Limpar a busca
                  </Button>
                  <Button size="sm" variant="ghost" leftIcon={<HugeiconsIcon icon={Home01Icon} aria-hidden />}>
                    Ir para o início
                  </Button>
                </>
              }
            />
          ) : (
            <ul className={cx('grid gap-2', !q && '@xl:grid-cols-2')}>
              {(q ? results : suggested).map((p) => (
                <li key={p.path}>
                  <a
                    {...demoLink}
                    className="group flex h-full flex-col gap-1 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span className="flex items-center justify-between gap-2 text-sm font-medium">
                      <span className="min-w-0">
                        <Highlight text={p.title} query={q} />
                      </span>
                      <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4 shrink-0 text-fg-subtle transition-colors group-hover:text-fg" aria-hidden />
                    </span>
                    <span className="font-mono text-2xs break-all text-fg-subtle">
                      {DOMAIN}
                      {p.path}
                    </span>
                    <span className="text-sm text-fg-muted">{p.summary}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Stage>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Terminal                                                              */
/* ---------------------------------------------------------------------- */

const ASCII_404 = String.raw` _  _      ___    _  _
| || |    / _ \  | || |
| || |_  | | | | | || |_
|__   _| | |_| | |__   _|
   |_|    \___/     |_|`

const routes: Record<string, { title: string; path: string }> = {
  inicio: { title: 'Início', path: '/' },
  precos: { title: 'Preços', path: '/precos' },
  ajuda: { title: 'Central de ajuda', path: '/ajuda' },
  blog: { title: 'Blog', path: '/blog' },
  status: { title: 'Status do sistema', path: '/status' },
  contato: { title: 'Contato', path: '/contato' },
}

type LineKind = 'banner' | 'command' | 'out' | 'error' | 'ok' | 'link'
interface Line {
  id: number
  kind: LineKind
  text: string
}

const HELP = [
  'Comandos que este terminal entende:',
  '  ls            lista as páginas do site',
  '  cd <página>   abre uma página (exemplo: cd precos)',
  '  voltar        volta para a página anterior',
  '  limpar        apaga o que está na tela',
  '  ↑ e ↓         repetem os comandos anteriores',
]

const shortcuts = ['ajuda', 'ls', 'cd inicio', 'cd precos', 'voltar', 'limpar']

let lineSeq = 0
const line = (kind: LineKind, text: string): Line => ({ id: ++lineSeq, kind, text })
const firstLines = (): Line[] => [
  { id: -3, kind: 'banner', text: ASCII_404 },
  { id: -2, kind: 'error', text: `erro: a página ${BROKEN} não existe.` },
  { id: -1, kind: 'out', text: 'Digite ajuda e tecle Enter para ver o que dá para fazer.' },
]

/** 404 as a terminal: a few commands lead back to the site, the output is a log and ↑ ↓ walk the history. */
export function NotFoundTerminal() {
  const base = useId()
  const [lines, setLines] = useState<Line[]>(firstLines)
  const [value, setValue] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [cursor, setCursor] = useState<number | null>(null)
  const draft = useRef('')
  const inputRef = useRef<HTMLInputElement>(null)
  const logRef = useRef<HTMLDivElement>(null)

  // Keep the newest line in view inside the terminal (the page itself does not scroll).
  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [lines])

  const open = (title: string, path: string, verb = 'Abrindo') => [line('ok', `${verb} ${title} (${path})…`), line('link', `${DOMAIN}${path}`)]

  const answer = (raw: string): Line[] | 'clear' => {
    const [name = '', ...args] = raw.split(/\s+/)
    const word = fold(name)
    if (word === 'ajuda' || word === 'help') return HELP.map((t) => line('out', t))
    if (word === 'ls') return [line('out', Object.keys(routes).join('   '))]
    if (word === 'limpar' || word === 'clear') return 'clear'
    if (word === 'voltar') return open('Blog', '/blog', 'Voltando para a página anterior:')
    if (word === 'cd') {
      const target = fold(args[0] ?? '').replace(/^\/+/, '')
      if (!args[0]) return [line('error', 'cd: diga para onde. Exemplo: cd precos')]
      if (target === '..') return open('Blog', '/blog', 'Voltando para a página anterior:')
      const route = routes[target === '' || target === '~' ? 'inicio' : target]
      if (route) return open(route.title, route.path)
      return [line('error', `cd: ${args[0]}: página não encontrada. Digite ls para ver as páginas.`)]
    }
    return [line('error', `comando não encontrado: ${name}. Digite ajuda.`)]
  }

  const run = (raw: string) => {
    const cmd = raw.trim()
    setValue('')
    setCursor(null)
    draft.current = ''
    if (!cmd) {
      setLines((l) => [...l, line('command', '')])
      return
    }
    setHistory((h) => (h[h.length - 1] === cmd ? h : [...h, cmd]))
    const reply = answer(cmd)
    if (reply === 'clear') setLines([])
    else setLines((l) => [...l, line('command', cmd), ...reply])
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(value)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      if (!history.length) return
      e.preventDefault()
      if (cursor === null) draft.current = value
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1)
      setCursor(next)
      setValue(history[next])
    } else if (e.key === 'ArrowDown') {
      if (cursor === null) return
      e.preventDefault()
      const next = cursor + 1
      if (next >= history.length) {
        setCursor(null)
        setValue(draft.current)
      } else {
        setCursor(next)
        setValue(history[next])
      }
    }
  }

  const prompt = (
    <span aria-hidden className="shrink-0 text-success">
      visitante:~$
    </span>
  )

  return (
    <Stage labelledBy={`${base}-title`} className="flex min-h-[640px] flex-col items-center justify-center px-4 py-12">
      <div className="flex w-full max-w-2xl flex-col gap-6">
        <div className="flex flex-col gap-3">
          <BrandMark name={BRAND} />
          <span className="inscription text-fg-subtle">Erro 404</span>
          <ScreenTitle id={`${base}-title`} className="text-3xl font-semibold tracking-tight text-balance @5xl:text-4xl">
            Este caminho não leva a lugar nenhum
          </ScreenTitle>
          <p className="text-base text-fg-muted">
            O endereço <code className="rounded-sm bg-muted px-1 text-sm break-all text-fg">{BROKEN}</code> não existe. Use o terminal para voltar ao site ou toque num dos
            atalhos.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-border-strong bg-surface shadow-lg">
          <div className="flex items-center gap-3 border-b border-border bg-background-subtle px-4 py-2.5">
            <span aria-hidden className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-border-strong" />
              <span className="size-2.5 rounded-full bg-border-strong" />
              <span className="size-2.5 rounded-full bg-border-strong" />
            </span>
            <span className="min-w-0 truncate font-mono text-xs text-fg-subtle">visitante@{DOMAIN}: ~</span>
          </div>
          {/* A click on the empty area puts the cursor in the prompt (the field is also reachable with Tab). */}
          <div
            className="flex flex-col gap-1 p-4 font-mono text-sm"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('a,button,input') || window.getSelection()?.toString()) return
              inputRef.current?.focus()
            }}
          >
            <div ref={logRef} role="log" aria-label="Saída do terminal" className="flex max-h-80 flex-col gap-1 overflow-y-auto">
              {lines.map((l) =>
                l.kind === 'banner' ? (
                  <div key={l.id} className="pb-2">
                    <pre aria-hidden className="leading-tight text-primary-emphasis">
                      {l.text}
                    </pre>
                    <p className="sr-only">404</p>
                  </div>
                ) : l.kind === 'command' ? (
                  <p key={l.id} className="flex gap-2 break-all text-fg">
                    {prompt}
                    <span>
                      <span className="sr-only">Comando: </span>
                      {l.text}
                    </span>
                  </p>
                ) : l.kind === 'link' ? (
                  <p key={l.id}>
                    <a {...demoLink} className="break-all text-primary-emphasis underline underline-offset-4">
                      {l.text}
                    </a>
                  </p>
                ) : (
                  <p key={l.id} className={cx('break-words whitespace-pre-wrap', l.kind === 'error' ? 'text-error' : l.kind === 'ok' ? 'text-success' : 'text-fg-muted')}>
                    {l.text}
                  </p>
                ),
              )}
            </div>
            <form onSubmit={submit} className="flex items-center gap-2 rounded-sm focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-ring">
              <label htmlFor={`${base}-cmd`} className="sr-only">
                Comando do terminal
              </label>
              {prompt}
              <input
                ref={inputRef}
                id={`${base}-cmd`}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value)
                  setCursor(null)
                }}
                onKeyDown={onKeyDown}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="send"
                aria-describedby={`${base}-tip`}
                className="h-6 min-w-0 flex-1 bg-transparent font-mono text-sm text-fg caret-primary outline-none pointer-coarse:text-base"
              />
            </form>
          </div>
        </div>
        <p id={`${base}-tip`} className="sr-only">
          Digite ajuda para ver os comandos. As setas para cima e para baixo repetem os comandos anteriores.
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-fg-subtle">Atalhos:</span>
          {shortcuts.map((c) => (
            <Button key={c} size="sm" variant="outline" className="font-mono" onClick={() => run(c)}>
              {c}
            </Button>
          ))}
        </div>
      </div>
    </Stage>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Destination cards                                                     */
/* ---------------------------------------------------------------------- */

const destinations: Array<{ title: string; text: string; path: string; icon: typeof Home01Icon; note?: ReactNode }> = [
  { title: 'Início', text: 'Recomece pela página principal e veja o que há de novo.', path: '/', icon: Home01Icon },
  { title: 'Preços', text: 'Compare os planos e teste grátis por 14 dias.', path: '/precos', icon: Tag01Icon },
  { title: 'Central de ajuda', text: 'Passo a passo para emitir notas e configurar a conta.', path: '/ajuda', icon: HelpCircleIcon },
  { title: 'Blog', text: 'Dicas de gestão, impostos e vendas para pequenas empresas.', path: '/blog', icon: NewspaperIcon },
  {
    title: 'Status do sistema',
    text: 'Veja se a emissão de notas está funcionando agora.',
    path: '/status',
    icon: Activity01Icon,
    note: (
      <span className="flex items-center gap-1.5 text-xs text-success">
        <span aria-hidden className="size-1.5 rounded-full bg-success" />
        Todos os sistemas funcionando
      </span>
    ),
  },
  { title: 'Contato', text: 'Fale com a equipe por chat, e-mail ou telefone.', path: '/contato', icon: CustomerSupportIcon },
]

/** "Report the broken link": an optional comment, then a confirmation in place. */
function ReportBrokenLink() {
  const base = useId()
  const [state, setState] = useState<'idle' | 'open' | 'sending' | 'sent'>('idle')
  const [comment, setComment] = useState('')
  const [sentComment, setSentComment] = useState(false)
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const openRef = useRef<HTMLButtonElement>(null)
  const doneRef = useRef<HTMLHeadingElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const openForm = () => {
    setState('open')
    requestAnimationFrame(() => fieldRef.current?.focus())
  }
  const cancel = () => {
    setState('idle')
    setComment('')
    requestAnimationFrame(() => openRef.current?.focus())
  }
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending')
    timer.current = setTimeout(() => {
      setSentComment(!!comment.trim())
      setComment('')
      setState('sent')
      requestAnimationFrame(() => doneRef.current?.focus())
    }, 900)
  }

  return (
    <section aria-labelledby={`${base}-title`} className="mx-auto flex w-full max-w-2xl flex-col gap-4 rounded-xl border border-border bg-surface p-5">
      {state === 'sent' ? (
        <div role="status" className="flex items-start gap-3">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
          <div className="flex flex-col gap-1">
            <h2 ref={doneRef} id={`${base}-title`} tabIndex={-1} className="text-base font-semibold outline-none">
              Obrigado pelo aviso
            </h2>
            <p className="text-sm text-fg-muted">
              A equipe vai corrigir o link para <code className="text-fg">{BROKEN}</code>
              {sentComment ? ' e leu o seu comentário.' : '.'} Você não precisa fazer mais nada.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-background-subtle text-fg-muted">
              <HugeiconsIcon icon={Unlink02Icon} className="size-5" aria-hidden />
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <h2 id={`${base}-title`} className="text-base font-semibold">
                Chegou aqui por um link?
              </h2>
              <p className="text-sm text-fg-muted">Se ele estava num e-mail, num site ou numa postagem, avise. O aviso já leva o endereço quebrado e a página de onde você veio.</p>
            </div>
          </div>
          {state === 'idle' ? (
            <Button ref={openRef} variant="secondary" className="self-start" onClick={openForm}>
              Avisar sobre o link quebrado
            </Button>
          ) : (
            <form noValidate onSubmit={send} className="flex flex-col gap-3">
              <Field label="Onde você encontrou o link? (opcional)" hint="Por exemplo: no e-mail de boas-vindas ou num artigo do blog." aside={`${comment.length} / 280`}>
                {(f) => <Textarea {...f} ref={fieldRef} rows={3} maxLength={280} value={comment} onChange={(e) => setComment(e.target.value)} />}
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" loading={state === 'sending'}>
                  {state === 'sending' ? 'Enviando…' : 'Enviar aviso'}
                </Button>
                <Button variant="ghost" onClick={cancel}>
                  Cancelar
                </Button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  )
}

/** 404 with a large outlined number, the six most visited destinations and a way to report the broken link. */
export function NotFoundCards() {
  const base = useId()
  return (
    <Stage labelledBy={`${base}-title`}>
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <div className="flex flex-col items-center gap-4 text-center">
          <BrandMark name={BRAND} />
          <svg viewBox="0 0 360 132" aria-hidden className="w-full max-w-90">
            <text x="180" y="118" textAnchor="middle" fontSize="150" fontWeight="600" letterSpacing="-6" className="fill-primary/6 stroke-primary/60 font-mono" strokeWidth="1.5">
              404
            </text>
          </svg>
          <ScreenTitle id={`${base}-title`} className="text-3xl font-semibold tracking-tight text-balance @5xl:text-4xl">
            Esta página não existe mais
          </ScreenTitle>
          <p className="max-w-xl text-base text-fg-muted">
            O link <code className="rounded-sm bg-muted px-1 text-sm break-all text-fg">{BROKEN}</code> pode ter mudado ou estar com um erro de digitação. Escolha para onde ir:
          </p>
        </div>

        <nav aria-label="Caminhos mais procurados">
          <ul className="grid gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">
            {destinations.map((d) => (
              <li key={d.path}>
                <a
                  {...demoLink}
                  className="group flex h-full items-start gap-3 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-background-subtle text-fg-muted transition-colors group-hover:text-primary-emphasis">
                    <HugeiconsIcon icon={d.icon} className="size-5" aria-hidden />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-base font-medium">{d.title}</span>
                    <span className="text-sm text-fg-muted">{d.text}</span>
                    {d.note}
                  </span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} className="mt-0.5 size-4 shrink-0 text-fg-subtle transition-colors group-hover:text-fg" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <ReportBrokenLink />
      </div>
    </Stage>
  )
}

/**
 * Page-not-found screens in three variations: a radar sweeping over a search
 * of the site, a terminal that answers a few commands, and cards with the
 * most visited destinations plus a broken-link report.
 */
export default function NotFoundPagesLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'radar', label: 'Busca no radar', description: 'Radar que gira só com movimento completo, busca nas páginas do site com contagem e os caminhos mais procurados.', Component: NotFoundSearch },
        { id: 'terminal', label: 'Terminal', description: 'Terminal que entende ajuda, ls, cd, voltar e limpar, mostra a saída em ordem e repete comandos com as setas.', Component: NotFoundTerminal },
        { id: 'cartoes', label: 'Cartões de caminhos', description: 'Os seis destinos mais procurados em cartões e um aviso de link quebrado com comentário opcional e confirmação.', Component: NotFoundCards },
      ]}
    />
  )
}
