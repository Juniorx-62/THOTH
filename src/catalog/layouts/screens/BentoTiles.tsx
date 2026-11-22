import { useEffect, useId, useRef, useState, type FocusEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Alert02Icon,
  CheckmarkCircle02Icon,
  DatabaseSync01Icon,
  FileExportIcon,
  Invoice01Icon,
  Login01Icon,
  MagicWand01Icon,
  Mic01Icon,
  MoneyReceive01Icon,
  Rocket01Icon,
  Search01Icon,
  SentIcon,
  SparklesIcon,
  Timer02Icon,
  UserSearch01Icon,
} from '@hugeicons/core-free-icons'
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotionConfig,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { Button } from '../../components/button/Button'
import { Globe, type GlobeArc, type GlobeMarker } from '../../components/globe/Globe'
import { Kbd } from '../../components/kbd/Kbd'
import { ProgressRing } from '../../components/progress-ring/ProgressRing'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { PauseButton, SectionHeading, SectionVariants, cx, useIsoLayoutEffect } from '../sections'

/* Dados de exemplo (fictícios). Tudo que anda sozinho só anda na tela, para com o botão de pausa
   e, com movimento reduzido, mostra o estado final parado. */

/* ---------------------------------------------------------------------- */
/* Shared pieces                                                           */
/* ---------------------------------------------------------------------- */

/** A tile's loop runs only while it is on screen, not paused and without reduced motion. */
function useLoop<T extends HTMLElement = HTMLDivElement>(paused: boolean) {
  const ref = useRef<T>(null)
  const inView = useInView(ref)
  const reduce = useReducedMotionConfig() ?? false
  return { ref, reduce, running: !paused && !reduce && inView }
}

/** Calls `tick` every `ms` while `running` (always the latest `tick`). */
function useTicker(running: boolean, ms: number, tick: () => void) {
  const latest = useRef(tick)
  useIsoLayoutEffect(() => {
    latest.current = tick
  })
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => latest.current(), ms)
    return () => clearInterval(t)
  }, [running, ms])
}

/** A bento tile: the moving picture on top (a container of its own), the title and one sentence below. */
function Tile({ title, text, className, children }: { title: string; text: string; className?: string; children: ReactNode }) {
  return (
    <article className={cx('flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface', className)}>
      <div className="@container relative flex min-h-60 flex-1 items-center justify-center overflow-hidden border-b border-border bg-background-subtle p-5">{children}</div>
      <div className="flex flex-col gap-1 p-5">
        <h3 className="text-md font-semibold tracking-tight text-fg">{title}</h3>
        <p className="text-sm text-fg-muted">{text}</p>
      </div>
    </article>
  )
}

function BentoHeader({
  id,
  eyebrow,
  title,
  description,
  paused,
  onPausedChange,
}: {
  id: string
  eyebrow: string
  title: string
  description: string
  paused: boolean
  onPausedChange: (paused: boolean) => void
}) {
  const reduce = useReducedMotionConfig() ?? false
  return (
    <div className="flex flex-col gap-5 @3xl:flex-row @3xl:items-end @3xl:justify-between">
      <SectionHeading id={id} eyebrow={eyebrow} title={title} description={description} />
      {!reduce && (
        <div className="flex shrink-0 items-center gap-1 text-xs text-fg-subtle">
          <span>{paused ? 'Animações pausadas' : 'Os blocos se mexem sozinhos'}</span>
          <PauseButton paused={paused} onPausedChange={onPausedChange} />
        </div>
      )}
    </div>
  )
}

/* 6 columns from 1024 px (tiles of 2, 3 or 4), 2 from 672 px, 1 on a phone. */
const grid = 'grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-6'

/* ---------------------------------------------------------------------- */
/* 1. AI product                                                           */
/* ---------------------------------------------------------------------- */

const prompts = ['Resuma as vendas de outubro por região', 'Escreva um e-mail cobrando a fatura atrasada', 'Compare o caixa de setembro com o de outubro']
const promptChips = ['Resumir', 'Escrever', 'Comparar']
type Typing = { i: number; len: number; phase: 'typing' | 'erasing' }

/** A message field that types three examples letter by letter, erases them and starts over. */
function PromptTyping({ paused }: { paused: boolean }) {
  const { ref, running } = useLoop(paused)
  // Server, first render and reduced motion: the first example, already typed.
  const [s, setS] = useState<Typing>({ i: 0, len: prompts[0].length, phase: 'typing' })

  useEffect(() => {
    if (!running) return
    const full = prompts[s.i].length
    let delay: number
    let next: Typing
    if (s.phase === 'typing') {
      if (s.len < full) [delay, next] = [42, { ...s, len: s.len + 1 }]
      else [delay, next] = [1800, { ...s, phase: 'erasing' }]
    } else if (s.len > 0) [delay, next] = [14, { ...s, len: s.len - 1 }]
    else [delay, next] = [320, { i: (s.i + 1) % prompts.length, len: 0, phase: 'typing' }]
    const t = setTimeout(() => setS(next), delay)
    return () => clearTimeout(t)
  }, [running, s])

  const typing = running && s.phase === 'typing' && s.len < prompts[s.i].length
  return (
    <div ref={ref} aria-hidden className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex flex-col gap-4 rounded-xl border border-border-strong bg-surface p-3.5 shadow-sm">
        <p className="min-h-10 text-sm text-fg">
          {prompts[s.i].slice(0, s.len)}
          <span className={cx('ml-px inline-block h-4 w-0.5 translate-y-0.5 rounded-full bg-primary', running && !typing && 'animate-pulse')} />
        </p>
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-xs text-fg-subtle">
            <HugeiconsIcon icon={SparklesIcon} className="size-3.5" />
            Assistente do Fluxo
          </span>
          <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-fg">
            <HugeiconsIcon icon={SentIcon} className="size-3.5" />
          </span>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {promptChips.map((chip, i) => (
          <span
            key={chip}
            className={cx('rounded-full border px-2.5 py-1 text-xs transition-colors duration-200', i === s.i ? 'border-primary/50 bg-primary/10 text-fg' : 'border-border text-fg-muted')}
          >
            {chip}
          </span>
        ))}
      </div>
    </div>
  )
}

const draft = {
  antes:
    'Prezado cliente, venho por meio deste informar que o pagamento referente à fatura de número 2.381, cujo vencimento ocorreu em 10/11, ainda não consta em nosso sistema.',
  depois: 'Olá, Ana! A fatura 2.381 venceu em 10/11 e ainda não recebemos o pagamento. Quer que eu envie o Pix de novo?',
}
type Version = 'antes' | 'depois'

/** A draft rewritten over itself into a clearer version; Antes and Depois are a real switch that stops the loop. */
function RewriteDemo({ paused }: { paused: boolean }) {
  const { ref, running, reduce } = useLoop(paused)
  const [auto, setAuto] = useState<Version>('antes')
  const [chosen, setChosen] = useState<Version | null>(null)
  useTicker(running && !chosen, 3400, () => setAuto((v) => (v === 'antes' ? 'depois' : 'antes')))
  const version: Version = chosen ?? (reduce ? 'depois' : auto)
  const words = draft.depois.split(' ')

  return (
    <div ref={ref} className="flex w-full max-w-md flex-col gap-3 rounded-xl border border-border-strong bg-surface p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-fg-muted">
          <HugeiconsIcon icon={MagicWand01Icon} className="size-3.5" aria-hidden />
          Rascunho do e-mail
        </span>
        <SegmentedControl<Version>
          label="Versão do rascunho"
          size="sm"
          value={version}
          onValueChange={setChosen}
          options={[
            { value: 'antes', label: 'Antes' },
            { value: 'depois', label: 'Depois' },
          ]}
        />
      </div>
      <div className="grid text-sm">
        <motion.p
          aria-hidden={version !== 'antes'}
          className="col-start-1 row-start-1 text-fg-muted"
          initial={false}
          animate={{ opacity: version === 'antes' ? 1 : 0, filter: version === 'antes' ? 'blur(0px)' : 'blur(3px)' }}
          transition={{ duration: 0.3 }}
        >
          {draft.antes}
        </motion.p>
        <p aria-hidden={version !== 'depois'} className="col-start-1 row-start-1 text-fg">
          {words.map((w, i) => (
            <motion.span
              key={i}
              className="inline-block whitespace-pre"
              initial={false}
              animate={{ opacity: version === 'depois' ? 1 : 0, y: version === 'depois' ? 0 : 4 }}
              transition={{ duration: 0.22, delay: version === 'depois' ? i * 0.04 : 0 }}
            >
              {i < words.length - 1 ? `${w} ` : w}
            </motion.span>
          ))}
        </p>
      </div>
    </div>
  )
}

const transcript = 'Lembrete: pagar o fornecedor de embalagens na sexta, dia 27, e mandar o comprovante para a Carla.'.split(' ')
const BARS = 28
const HOLD_TICKS = 9

/** One bar of the voice wave: its height follows the shared clock, so it freezes the moment the clock stops. */
function WaveBar({ time, i }: { time: MotionValue<number>; i: number }) {
  const scaleY = useTransform(time, (t) => Math.round((0.18 + 0.82 * Math.abs(Math.sin(t / 420 + i * 0.6) * Math.cos(t / 1300 + i * 0.27))) * 1000) / 1000)
  return <motion.span className="h-full flex-1 rounded-full bg-primary/80" style={{ scaleY }} />
}

/** A voice wave in bars and the transcript writing itself, word by word. */
function VoiceDemo({ paused }: { paused: boolean }) {
  const { ref, running } = useLoop(paused)
  const time = useMotionValue(0)
  useAnimationFrame((_, delta) => {
    if (running) time.set(time.get() + delta)
  })
  // Server and reduced motion: the whole sentence. Running: it holds a moment, clears and is said again.
  const [said, setSaid] = useState(transcript.length)
  useTicker(running, 240, () => setSaid((n) => (n >= transcript.length + HOLD_TICKS ? 0 : n + 1)))

  return (
    <div ref={ref} aria-hidden className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center gap-3 rounded-xl border border-border-strong bg-surface px-3 py-2.5 shadow-sm">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/14 text-primary-emphasis">
          <HugeiconsIcon icon={Mic01Icon} className="size-4" />
        </span>
        <span className="flex h-10 min-w-0 flex-1 items-center gap-1">
          {Array.from({ length: BARS }, (_, i) => (
            <WaveBar key={i} time={time} i={i} />
          ))}
        </span>
      </div>
      <p className="min-h-15 text-sm text-fg">
        {transcript.slice(0, Math.min(said, transcript.length)).join(' ')}
        {said < transcript.length && <span className="ml-1 inline-block size-1.5 -translate-y-0.5 rounded-full bg-primary" />}
      </p>
    </div>
  )
}

const commands = [
  { icon: Invoice01Icon, label: 'Nova cobrança', key: 'N' },
  { icon: SparklesIcon, label: 'Resumir o mês', key: 'R' },
  { icon: FileExportIcon, label: 'Exportar relatório', key: 'E' },
  { icon: UserSearch01Icon, label: 'Buscar cliente', key: 'B' },
]
const PHASES = 6

/** A command palette whose shortcut keys press themselves in turn and light up the command they run. */
function PaletteDemo({ paused }: { paused: boolean }) {
  const { ref, running } = useLoop(paused)
  // step = command × PHASES + phase; phase 0 idle, 1 Ctrl down, 2 both keys down, 3 to 5 the command runs.
  const [step, setStep] = useState(3)
  useTicker(running, 420, () => setStep((s) => (s + 1) % (commands.length * PHASES)))
  const current = Math.floor(step / PHASES)
  const phase = step % PHASES

  return (
    <div ref={ref} aria-hidden className="flex w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border-strong bg-surface-overlay shadow-lg">
      <div className="flex items-center gap-2 border-b border-border px-3 py-2.5 text-sm text-fg-subtle">
        <HugeiconsIcon icon={Search01Icon} className="size-4" />
        Buscar um comando…
      </div>
      <ul className="flex flex-col p-1.5">
        {commands.map((c, i) => {
          const on = i === current && phase >= 2
          return (
            <li key={c.label} className={cx('flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors duration-150', on ? 'bg-muted text-fg' : 'text-fg-muted')}>
              <HugeiconsIcon icon={c.icon} className={cx('size-4 shrink-0', on && 'text-primary-emphasis')} />
              <span className="min-w-0 flex-1 truncate">{c.label}</span>
              <span className="flex shrink-0 items-center gap-1">
                <Kbd size="sm" pressed={i === current && (phase === 1 || phase === 2)}>
                  Ctrl
                </Kbd>
                <Kbd size="sm" pressed={i === current && phase === 2}>
                  {c.key}
                </Kbd>
              </span>
            </li>
          )
        })}
      </ul>
      <div className="flex items-center gap-2 border-t border-border px-3 py-2 text-xs text-fg-subtle">
        <span className={cx('size-1.5 rounded-full transition-colors duration-200', phase >= 3 ? 'bg-success' : 'bg-fg-subtle/50')} />
        {phase >= 3 ? `Abrindo: ${commands[current].label}` : 'Aperte um atalho'}
      </div>
    </div>
  )
}

/** Bento grid of an AI product: typing, rewriting, voice and shortcuts. */
export function BentoAi() {
  const base = useId()
  const [paused, setPaused] = useState(false)
  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <BentoHeader
          id={`${base}-title`}
          eyebrow="Assistente"
          title="Um assistente que entende o seu financeiro"
          description="Peça relatórios, reescreva cobranças e dite lembretes. Tudo dentro do Fluxo, sem copiar e colar."
          paused={paused}
          onPausedChange={setPaused}
        />
        <div className={grid}>
          <Tile title="Peça do seu jeito" text="Escreva como falaria com alguém da equipe: o assistente entende pedidos para resumir, escrever e comparar." className="@2xl:col-span-2 @5xl:col-span-4">
            <PromptTyping paused={paused} />
          </Tile>
          <Tile title="Textos mais claros" text="Cole um rascunho e receba uma versão direta, no tom da sua empresa. Compare antes e depois." className="@5xl:col-span-2">
            <RewriteDemo paused={paused} />
          </Tile>
          <Tile title="Fale em vez de digitar" text="Grave um lembrete no meio da correria: ele vira texto e tarefa com data." className="@5xl:col-span-2">
            <VoiceDemo paused={paused} />
          </Tile>
          <Tile title="Atalhos para tudo" text="Ctrl e uma letra abrem cobranças, relatórios e clientes. A paleta de comandos mostra todos." className="@2xl:col-span-2 @5xl:col-span-4">
            <PaletteDemo paused={paused} />
          </Tile>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Operations                                                           */
/* ---------------------------------------------------------------------- */

const UPTIME = 99.98
const GAUGE_MIN = 99.5
const GAUGE_MAX = 100
const GOAL = 99.9
const toFraction = (v: number) => (v - GAUGE_MIN) / (GAUGE_MAX - GAUGE_MIN)
/** A point on the gauge's half circle (centre 100,100), for a fraction of the scale from left (0) to right (1). */
const gaugePoint = (f: number, r: number) => [100 - r * Math.cos(f * Math.PI), 100 - r * Math.sin(f * Math.PI)] as const
const gaugeArc = (from: number, to: number, r: number) => {
  const [x0, y0] = gaugePoint(from, r)
  const [x1, y1] = gaugePoint(to, r)
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`
}
const gaugeTicks = [99.5, 99.6, 99.7, 99.8, 99.9, 100]
const decimal = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })

/** A half-circle gauge whose needle springs and settles on the uptime when it comes into view. */
function UptimeGauge({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const reduce = useReducedMotionConfig() ?? false
  const target = toFraction(UPTIME)
  // The server shows the needle at rest on the value; the browser rewinds it before the first paint.
  const frac = useMotionValue(target)
  useIsoLayoutEffect(() => {
    if (!reduce) frac.set(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (reduce || paused) {
      frac.set(target)
      return
    }
    if (!inView) return
    const run = animate(frac, target, { type: 'spring', stiffness: 55, damping: 7 })
    return () => run.stop()
  }, [inView, reduce, paused, frac, target])

  const clamp = (f: number) => Math.min(1.015, Math.max(0, f))
  const x2 = useTransform(frac, (f) => gaugePoint(clamp(f), 66)[0])
  const y2 = useTransform(frac, (f) => gaugePoint(clamp(f), 66)[1])
  const fill = useTransform(frac, (f) => Math.min(1, Math.max(0, f)))

  return (
    <div ref={ref} className="flex w-full max-w-64 flex-col items-center gap-2">
      <svg viewBox="0 0 200 118" aria-hidden className="w-full overflow-visible">
        <path d={gaugeArc(0, 1, 80)} fill="none" strokeWidth={12} strokeLinecap="round" className="stroke-muted" />
        <motion.path d={gaugeArc(0, 1, 80)} fill="none" strokeWidth={12} strokeLinecap="round" className="stroke-primary" style={{ pathLength: fill }} />
        <path d={gaugeArc(toFraction(GOAL), 1, 94)} fill="none" strokeWidth={3} strokeLinecap="round" className="stroke-success" />
        {gaugeTicks.map((t) => {
          const f = toFraction(t)
          const [ax, ay] = gaugePoint(f, 64)
          const [bx, by] = gaugePoint(f, 70)
          const [lx, ly] = gaugePoint(f, 52)
          return (
            <g key={t}>
              <line x1={ax} y1={ay} x2={bx} y2={by} strokeWidth={1.5} className="stroke-fg-subtle" />
              <text x={lx} y={ly + 3} textAnchor="middle" fontSize={9} className="fill-fg-subtle font-mono">
                {decimal.format(t)}
              </text>
            </g>
          )
        })}
        <motion.line x1={100} y1={100} x2={x2} y2={y2} strokeWidth={3} strokeLinecap="round" className="stroke-fg" />
        <circle cx={100} cy={100} r={6} className="fill-surface stroke-fg" strokeWidth={2.5} />
      </svg>
      <p className="flex flex-col items-center gap-0.5 text-center">
        <span className="text-2xl font-semibold tracking-tight tabular-nums">99,98%</span>
        <span className="text-xs text-fg-muted">no ar nos últimos 90 dias · meta de 99,9%</span>
      </p>
    </div>
  )
}

const regions: Array<GlobeMarker & { latency: number }> = [
  { id: 'sp', lat: -23.55, lon: -46.63, label: 'São Paulo', latency: 18 },
  { id: 'rec', lat: -8.05, lon: -34.88, label: 'Recife', latency: 24 },
  { id: 'mao', lat: -3.12, lon: -60.02, label: 'Manaus', latency: 31 },
  { id: 'lis', lat: 38.72, lon: -9.14, label: 'Lisboa', latency: 96 },
]
const links: GlobeArc[] = [
  { from: 'sp', to: 'rec' },
  { from: 'sp', to: 'mao' },
  { from: 'sp', to: 'lis' },
  { from: 'rec', to: 'lis' },
]

/** The catalogue globe with the four regions and their links, beside the response time of each one. */
function RegionsGlobe({ paused }: { paused: boolean }) {
  const reduce = useReducedMotionConfig() ?? false
  return (
    <div className="flex w-full flex-col items-center gap-6 @md:flex-row @md:justify-center @md:gap-10">
      {/* The globe stops (one still frame) under reduced motion; pausing the tiles asks it for the same. */}
      <MotionConfig reducedMotion={paused || reduce ? 'always' : 'never'}>
        <div className="w-full max-w-60">
          <Globe markers={regions} arcs={links} autoRotate={6} initialView={{ lat: 6, lon: -30 }} density={7000} label="Regiões onde o Fluxo funciona" />
        </div>
      </MotionConfig>
      <ul aria-label="Tempo de resposta por região" className="flex w-full max-w-56 flex-col divide-y divide-border text-sm">
        {regions.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-3 py-2">
            <span className="flex items-center gap-2 text-fg">
              <span aria-hidden className="size-1.5 rounded-full bg-success" />
              {r.label}
            </span>
            <span className="text-fg-muted tabular-nums">{r.latency} ms</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* Response time (ms) per hour, from 0h to 23h; version 4.2 went out at 14h. */
const latency = [412, 398, 431, 446, 420, 405, 438, 452, 417, 409, 444, 426, 433, 415, 236, 192, 181, 176, 184, 171, 178, 169, 183, 174]
const DEPLOY = 14
const avg = (list: number[]) => Math.round(list.reduce((s, v) => s + v, 0) / list.length)
const before = avg(latency.slice(0, DEPLOY))
const after = avg(latency.slice(DEPLOY))

/** Response time per hour drawn bar by bar, with the release mark and the drop after it. */
function LatencyBars({ paused }: { paused: boolean }) {
  const { ref, running } = useLoop(paused)
  // Server and reduced motion: the whole day. Running: a pause on the full chart, then it is drawn again.
  const [drawn, setDrawn] = useState(latency.length)
  useTicker(running, 130, () => setDrawn((n) => (n >= latency.length + 24 ? 0 : n + 1)))
  const max = 480

  return (
    <div ref={ref} className="flex w-full max-w-xl flex-col gap-4">
      <div aria-hidden className="flex flex-col gap-1.5">
        <div className="relative flex h-36 items-end gap-1 border-b border-border pt-6">
          {latency.map((v, i) => (
            <span key={i} className="relative flex h-full flex-1 items-end">
              {i === DEPLOY && (
                <span className="absolute inset-y-0 -left-0.75 border-l border-dashed border-fg">
                  <span className="absolute -top-6 left-1 rounded-sm bg-fg px-1.5 py-0.5 font-mono text-3xs whitespace-nowrap text-background">v4.2 às 14h</span>
                </span>
              )}
              <motion.span
                className={cx('block w-full origin-bottom rounded-t-sm', i < DEPLOY ? 'bg-fg-subtle/45' : 'bg-primary')}
                style={{ height: `${(v / max) * 100}%` }}
                initial={false}
                animate={{ scaleY: i < drawn ? 1 : 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              />
            </span>
          ))}
        </div>
        <div className="flex justify-between font-mono text-3xs text-fg-subtle">
          <span>0h</span>
          <span>12h</span>
          <span>23h</span>
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-2 text-center">
        <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-surface p-2">
          <dt className="text-xs text-fg-muted">Antes</dt>
          <dd className="text-sm font-semibold tabular-nums">{before} ms</dd>
        </div>
        <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-surface p-2">
          <dt className="text-xs text-fg-muted">Depois</dt>
          <dd className="text-sm font-semibold tabular-nums">{after} ms</dd>
        </div>
        <div className="flex flex-col gap-0.5 rounded-lg border border-primary/40 bg-primary/8 p-2">
          <dt className="text-xs text-fg-muted">Queda</dt>
          <dd className="text-sm font-semibold text-primary-emphasis tabular-nums">{Math.round((1 - after / before) * 100)}%</dd>
        </div>
      </dl>
    </div>
  )
}

const alertPool = [
  { icon: MoneyReceive01Icon, tone: 'text-success', title: 'Pix de R$ 1.240,00 recebido', meta: 'Loja Centro' },
  { icon: Alert02Icon, tone: 'text-warning', title: 'Disco do servidor de Recife em 82%', meta: 'Monitoramento' },
  { icon: Rocket01Icon, tone: 'text-primary-emphasis', title: 'Versão 4.2 publicada', meta: 'Publicações' },
  { icon: Login01Icon, tone: 'text-info', title: 'Novo acesso a partir de Lisboa', meta: 'Segurança' },
  { icon: DatabaseSync01Icon, tone: 'text-fg-muted', title: 'Cópia de segurança concluída', meta: 'Banco de dados' },
  { icon: CheckmarkCircle02Icon, tone: 'text-success', title: 'Fatura 2.381 paga por Ana Souza', meta: 'Cobranças' },
]
const ago = ['agora', 'há 2 min', 'há 6 min', 'há 11 min']
const CARD = 56
const MAX_ALERTS = 4

/** Stacked alerts that open into a list on hover, keyboard focus or the button; a new one arrives now and then. */
function AlertStack({ paused }: { paused: boolean }) {
  const { ref, running } = useLoop(paused)
  const listId = useId()
  const [items, setItems] = useState([2, 1, 0])
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [pinned, setPinned] = useState(false)
  const open = hovered || focused || pinned
  // Nothing new arrives while the list is open: what someone is reading stays put.
  useTicker(running && !open, 4500, () => setItems((list) => [list[0] + 1, ...list].slice(0, MAX_ALERTS)))

  const height = open ? items.length * (CARD + 8) - 8 : CARD + (Math.min(items.length, 3) - 1) * 10

  return (
    <div
      ref={ref}
      className="flex w-full max-w-sm flex-col gap-3"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
      // Only keyboard focus opens it: a tap focuses the button too, and the button already toggles.
      onFocus={(e: FocusEvent<HTMLDivElement>) => setFocused((e.target as HTMLElement).matches(':focus-visible'))}
      onBlur={(e: FocusEvent<HTMLDivElement>) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setFocused(false)}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-fg-muted">
          Avisos <span className="ml-1 rounded-full bg-muted px-1.5 font-mono text-3xs text-fg-muted tabular-nums">{items.length}</span>
        </span>
        <Button size="sm" variant={pinned ? 'secondary' : 'ghost'} aria-pressed={pinned} aria-controls={listId} onClick={() => setPinned((p) => !p)}>
          Ver em lista
        </Button>
      </div>
      <motion.ul id={listId} aria-label="Avisos recentes" className="relative" initial={false} animate={{ height }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
        <AnimatePresence initial={false}>
          {items.map((n, i) => {
            const alert = alertPool[n % alertPool.length]
            return (
              <motion.li
                key={n}
                className="absolute inset-x-0 top-0 flex items-center gap-3 rounded-xl border border-border bg-surface-elevated px-3 shadow-sm"
                style={{ height: CARD, zIndex: MAX_ALERTS - i }}
                initial={{ opacity: 0, y: -14, scale: 0.96 }}
                animate={open ? { opacity: 1, y: i * (CARD + 8), scale: 1 } : { opacity: i > 2 ? 0 : 1 - i * 0.28, y: i * 10, scale: 1 - i * 0.05 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              >
                <HugeiconsIcon icon={alert.icon} className={cx('size-4 shrink-0', alert.tone)} aria-hidden />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm text-fg">{alert.title}</span>
                  <span className="truncate text-xs text-fg-subtle">
                    {alert.meta} · {ago[i]}
                  </span>
                </span>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </motion.ul>
    </div>
  )
}

/** Bento grid of operations: uptime, regions, response time and alerts. */
export function BentoOps() {
  const base = useId()
  const [paused, setPaused] = useState(false)
  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <BentoHeader
          id={`${base}-title`}
          eyebrow="Operações"
          title="No ar quando o seu cliente precisa"
          description="A infraestrutura do Fluxo, aberta para você: disponibilidade, regiões, velocidade e avisos em tempo real."
          paused={paused}
          onPausedChange={setPaused}
        />
        <div className={grid}>
          <Tile title="Disponibilidade" text="Medimos a cada minuto, de fora da empresa. O contrato garante 99,9%; entregamos mais." className="@5xl:col-span-2">
            <UptimeGauge paused={paused} />
          </Tile>
          <Tile title="Quatro regiões" text="Se uma região cai, outra assume em menos de um segundo. Arraste o globo para ver as conexões." className="@5xl:col-span-4">
            <RegionsGlobe paused={paused} />
          </Tile>
          <Tile title="Publicou, ficou mais rápido" text="Tempo de resposta por hora: depois da versão 4.2, as páginas abrem em menos da metade do tempo." className="@2xl:col-span-2 @5xl:col-span-4">
            <LatencyBars paused={paused} />
          </Tile>
          <Tile title="Avisos que importam" text="Pagamentos, alertas e publicações num lugar só. Passe o mouse ou foque para abrir a lista." className="@2xl:col-span-2 @5xl:col-span-2">
            <AlertStack paused={paused} />
          </Tile>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Team work                                                            */
/* ---------------------------------------------------------------------- */

type Point = readonly [number, number]
/* Closed paths in % of the canvas, walked at different speeds. */
const cursors: Array<{ name: string; period: number; path: Point[]; fill: string; border: string }> = [
  { name: 'Ana', period: 9000, path: [[16, 30], [40, 20], [58, 44], [32, 62], [16, 30]], fill: 'fill-chart-1', border: 'border-chart-1' },
  { name: 'Rafael', period: 11500, path: [[72, 22], [84, 50], [60, 70], [66, 36], [72, 22]], fill: 'fill-chart-2', border: 'border-chart-2' },
  { name: 'Camila', period: 13500, path: [[44, 76], [22, 56], [46, 36], [76, 72], [44, 76]], fill: 'fill-chart-3', border: 'border-chart-3' },
]
/** The point a fraction (0 → 1) along a closed path, easing in and out of every corner. */
function along(path: Point[], u: number): Point {
  const segments = path.length - 1
  const at = (((u % 1) + 1) % 1) * segments
  const k = Math.min(segments - 1, Math.floor(at))
  const t = (1 - Math.cos(Math.PI * (at - k))) / 2
  const [x0, y0] = path[k]
  const [x1, y1] = path[k + 1]
  return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]
}

function NamedCursor({ clock, cursor }: { clock: MotionValue<number>; cursor: (typeof cursors)[number] }) {
  const left = useTransform(clock, (v) => `${along(cursor.path, v / cursor.period)[0].toFixed(2)}%`)
  const top = useTransform(clock, (v) => `${along(cursor.path, v / cursor.period)[1].toFixed(2)}%`)
  return (
    <motion.span className="absolute z-10 flex items-start" style={{ left, top }}>
      <svg viewBox="0 0 16 16" className={cx('size-4 drop-shadow-sm', cursor.fill)}>
        <path d="M2 1.5 14 7.2 8.6 8.6 6.4 14.2Z" className="stroke-background" strokeWidth={1.2} strokeLinejoin="round" />
      </svg>
      <span className={cx('mt-3 -ml-0.5 rounded-full border-2 bg-surface-overlay px-2 py-0.5 text-xs font-medium whitespace-nowrap text-fg shadow-sm', cursor.border)}>{cursor.name}</span>
    </motion.span>
  )
}

/** A shared canvas where three people's named cursors wander over the same notes. */
function CursorsCanvas({ paused }: { paused: boolean }) {
  const { ref, running } = useLoop(paused)
  const clock = useMotionValue(0)
  useAnimationFrame((_, delta) => {
    if (running) clock.set(clock.get() + delta)
  })
  return (
    <div ref={ref} aria-hidden className="relative h-56 w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-construction">
      <div className="absolute top-[14%] left-[8%] flex w-[34%] flex-col gap-1.5 rounded-lg border border-border bg-surface p-3 shadow-xs">
        <span className="text-xs font-medium text-fg">Lançamento de dezembro</span>
        <span className="h-1.5 w-4/5 rounded-full bg-muted" />
        <span className="h-1.5 w-3/5 rounded-full bg-muted" />
      </div>
      <div className="absolute top-[52%] left-[14%] w-[26%] rounded-lg border border-border bg-surface p-3 shadow-xs">
        <span className="block h-1.5 w-full rounded-full bg-muted" />
        <span className="mt-1.5 block h-1.5 w-2/3 rounded-full bg-muted" />
      </div>
      <div className="absolute top-[20%] right-[8%] flex w-[30%] flex-col gap-1.5 rounded-lg border border-primary/40 bg-primary/8 p-3 shadow-xs">
        <span className="text-xs font-medium text-fg">Preços novos</span>
        <span className="h-1.5 w-full rounded-full bg-primary/25" />
        <span className="h-1.5 w-1/2 rounded-full bg-primary/25" />
      </div>
      <svg className="absolute inset-0 size-full" preserveAspectRatio="none" viewBox="0 0 100 100">
        <path d="M42 30 C 56 30, 58 32, 62 34" fill="none" className="stroke-border-strong" strokeWidth={0.6} strokeDasharray="1.5 1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      {cursors.map((c) => (
        <NamedCursor key={c.name} clock={clock} cursor={c} />
      ))}
    </div>
  )
}

const weekDays = ['seg.', 'ter.', 'qua.', 'qui.', 'sex.']
const DAY_START = 9
const DAY_HOURS = 9
const meetings = [
  { day: 0, start: 9, end: 10, title: 'Planejamento' },
  { day: 2, start: 14, end: 15.5, title: 'Revisão do site' },
  { day: 1, start: 10.5, end: 11.5, title: 'Ana e Rafael' },
  { day: 4, start: 16, end: 17, title: 'Retrospectiva' },
  { day: 3, start: 11, end: 12.5, title: 'Entrevista' },
  { day: 0, start: 15, end: 16, title: 'Bem Viver' },
  { day: 1, start: 14, end: 15, title: 'Orçamento' },
  { day: 3, start: 9, end: 9.5, title: 'Alinhamento' },
]

/** A week (Monday to Friday) where meetings drop into their slots one after another. */
function WeekFill({ paused }: { paused: boolean }) {
  const { ref, running } = useLoop(paused)
  // Server and reduced motion: the full week. Running: a pause on the full week, then it fills again.
  const [placed, setPlaced] = useState(meetings.length)
  useTicker(running, 650, () => setPlaced((n) => (n >= meetings.length + 4 ? 0 : n + 1)))
  return (
    <div ref={ref} aria-hidden className="flex w-full max-w-sm flex-col gap-1.5">
      <div className="grid grid-cols-5 gap-1 text-center font-mono text-3xs text-fg-subtle">
        {weekDays.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="grid h-48 grid-cols-5 gap-1">
        {weekDays.map((d, day) => (
          <div key={d} className="relative overflow-hidden rounded-md border border-border bg-surface">
            {Array.from({ length: DAY_HOURS - 1 }, (_, h) => (
              <span key={h} className="absolute inset-x-0 border-t border-border/70" style={{ top: `${((h + 1) / DAY_HOURS) * 100}%` }} />
            ))}
            <AnimatePresence>
              {meetings.map((m, i) =>
                m.day === day && i < placed ? (
                  <motion.span
                    key={m.title}
                    className={cx(
                      'absolute inset-x-0.5 overflow-hidden rounded-sm border px-1 py-0.5 text-3xs leading-tight',
                      i === placed - 1 && placed <= meetings.length ? 'border-primary bg-primary/25 text-fg' : 'border-primary/40 bg-primary/12 text-fg-muted',
                    )}
                    style={{ top: `${((m.start - DAY_START) / DAY_HOURS) * 100}%`, height: `${((m.end - m.start) / DAY_HOURS) * 100}%` }}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {m.title}
                  </motion.span>
                ) : null,
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  )
}

const boardColumns = ['A fazer', 'Fazendo', 'Feito']
const boardCards = [['Conferir o extrato'], ['Pagar fornecedores'], ['Fechar outubro', 'Emitir notas']]

/* Steps of one walk: the card's column, and how long it stays there (the last step fades it out in "Feito"). */
const walkSteps = [
  { col: 0, ms: 1900 },
  { col: 1, ms: 1900 },
  { col: 2, ms: 2300 },
  { col: 2, ms: 450 },
]

/** A small board where one card walks from "A fazer" to "Fazendo" and "Feito", over and over. */
function BoardWalk({ paused }: { paused: boolean }) {
  const { ref, running, reduce } = useLoop(paused)
  const uid = useId()
  const [walk, setWalk] = useState({ step: 0, round: 0 })
  useEffect(() => {
    if (!running) return
    const t = setTimeout(
      () => setWalk((w) => (w.step === walkSteps.length - 1 ? { step: 0, round: w.round + 1 } : { step: w.step + 1, round: w.round })),
      walkSteps[walk.step].ms,
    )
    return () => clearTimeout(t)
  }, [running, walk])
  // Reduced motion shows where the walk ends.
  const col = reduce ? 2 : walkSteps[walk.step].col
  const leaving = !reduce && walk.step === walkSteps.length - 1

  return (
    <div ref={ref} aria-hidden className="grid w-full max-w-md grid-cols-3 gap-2">
      {boardColumns.map((title, c) => (
        <div key={title} className="flex min-h-44 min-w-0 flex-col gap-1.5 rounded-lg border border-border bg-surface p-1.5">
          <span className="flex items-center justify-between px-1 text-3xs font-medium text-fg-muted">
            {title}
            <span className="font-mono tabular-nums">{boardCards[c].length + (col === c ? 1 : 0)}</span>
          </span>
          {col === c && (
            // Same layoutId from column to column: the card glides to its new place. A new round starts a new card.
            <motion.span
              key={walk.round}
              layoutId={`${uid}-card-${walk.round}`}
              className="flex flex-col gap-1 rounded-md border border-primary/50 bg-primary/10 p-1.5 text-3xs leading-tight text-fg shadow-xs"
              initial={walk.step === 0 && walk.round > 0 ? { opacity: 0, scale: 0.94 } : false}
              animate={{ opacity: leaving ? 0 : 1, scale: leaving ? 0.94 : 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            >
              Cobrar faturas atrasadas
              <span className="h-1 w-2/3 rounded-full bg-primary/40" />
            </motion.span>
          )}
          {boardCards[c].map((card) => (
            <span key={card} className="flex flex-col gap-1 rounded-md border border-border bg-surface-elevated p-1.5 text-3xs leading-tight text-fg-muted">
              {card}
              <span className="h-1 w-1/2 rounded-full bg-muted" />
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

const FOCUS_SECONDS = 25 * 60
const clockText = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
const spokenLeft = (s: number) => {
  const m = Math.floor(s / 60)
  const r = s % 60
  return `Faltam ${m} ${m === 1 ? 'minuto' : 'minutos'}${r ? ` e ${r} ${r === 1 ? 'segundo' : 'segundos'}` : ''}`
}

/** A focus timer that really works: 25 minutes, start, pause and restart, and a message at the end. */
function FocusTimer() {
  const [left, setLeft] = useState(FOCUS_SECONDS)
  const [state, setState] = useState<'idle' | 'running' | 'paused' | 'done'>('idle')
  const endsAt = useRef(0)

  // Counts against the clock, not the number of ticks, so a busy tab never runs slow.
  useEffect(() => {
    if (state !== 'running') return
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000))
      setLeft(remaining)
      if (remaining === 0) setState('done')
    }
    tick()
    const t = setInterval(tick, 250)
    return () => clearInterval(t)
  }, [state])

  const start = () => {
    const from = state === 'done' ? FOCUS_SECONDS : left
    setLeft(from)
    endsAt.current = Date.now() + from * 1000
    setState('running')
  }
  const restart = () => {
    setState('idle')
    setLeft(FOCUS_SECONDS)
  }
  const fresh = state === 'idle' && left === FOCUS_SECONDS

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5">
      <div className="flex items-center gap-5">
        <ProgressRing
          size="xl"
          value={FOCUS_SECONDS - left}
          max={FOCUS_SECONDS}
          tone={state === 'done' ? 'success' : 'primary'}
          label="Tempo de foco"
          valueText={state === 'done' ? 'Concluído' : spokenLeft(left)}
          doneIcon
        >
          {/* Undefined when done, so the ring draws its own check mark. */}
          {state === 'done' ? undefined : <HugeiconsIcon icon={Timer02Icon} className="size-7 text-fg-muted" aria-hidden />}
        </ProgressRing>
        <div className="flex flex-col gap-1">
          <span role="timer" aria-label={`Cronômetro de foco: ${spokenLeft(left)}`} className="font-mono text-4xl font-semibold tracking-tight text-fg tabular-nums">
            {clockText(left)}
          </span>
          <span className="text-xs text-fg-muted">
            {state === 'running' ? 'Foco ligado' : state === 'paused' ? 'Pausado' : state === 'done' ? 'Bloco concluído' : 'Bloco de 25 minutos'}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={state === 'running' ? () => setState('paused') : start} className="min-w-28">
          {state === 'running' ? 'Pausar' : state === 'paused' ? 'Continuar' : 'Iniciar'}
        </Button>
        <Button variant="secondary" onClick={restart} disabledReason={fresh ? 'O cronômetro já está nos 25 minutos.' : undefined}>
          Recomeçar
        </Button>
      </div>
      <p role="status" className="min-h-5 text-center text-sm text-fg-muted">
        {state === 'done' && (
          <span className="inline-flex items-center gap-1.5">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 text-success" aria-hidden />
            Fim do bloco de foco. Que tal 5 minutos de pausa?
          </span>
        )}
      </p>
    </div>
  )
}

/** Bento grid of team work: cursors, a week, a board and a focus timer. */
export function BentoTeam() {
  const base = useId()
  const [paused, setPaused] = useState(false)
  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <BentoHeader
          id={`${base}-title`}
          eyebrow="Colaboração"
          title="A equipe toda no mesmo ritmo"
          description="Planos desenhados juntos, agenda sem conflito, tarefas que andam e tempo protegido para o trabalho que exige foco."
          paused={paused}
          onPausedChange={setPaused}
        />
        <div className={grid}>
          <Tile title="Todo mundo no mesmo quadro" text="Veja quem está mexendo em quê, ao vivo, com o nome de cada pessoa no cursor." className="@2xl:col-span-2 @5xl:col-span-4">
            <CursorsCanvas paused={paused} />
          </Tile>
          <Tile title="Agenda que se arruma" text="As reuniões encontram o horário livre de todos, sem troca de mensagens." className="@5xl:col-span-2">
            <WeekFill paused={paused} />
          </Tile>
          <Tile title="Tarefas que andam" text="Cada cartão mostra em que pé está o trabalho, de A fazer até Feito." className="@5xl:col-span-3">
            <BoardWalk paused={paused} />
          </Tile>
          <Tile title="Tempo de foco" text="Blocos de 25 minutos sem notificações. Este funciona de verdade: experimente." className="@2xl:col-span-2 @5xl:col-span-3">
            <FocusTimer />
          </Tile>
        </div>
      </div>
    </section>
  )
}

/**
 * Animated bento tiles: three grids of four tiles (an AI product, operations
 * and team work), each tile showing a feature in motion. Loops run only on
 * screen, stop with the pause button and rest on their final state with
 * reduced motion; the focus timer is a real control.
 */
export default function BentoTilesLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'ia', label: 'Produto de IA', description: 'Campo que escreve sozinho, rascunho reescrito por cima, onda de voz com transcrição e atalhos que se apertam.', Component: BentoAi },
        { id: 'operacoes', label: 'Operações', description: 'Medidor com ponteiro que assenta, globo com as regiões, tempo de resposta em torno de uma publicação e avisos empilhados.', Component: BentoOps },
        { id: 'colaboracao', label: 'Colaboração', description: 'Cursores com nome, semana que se preenche, cartão que anda entre colunas e um cronômetro de foco de verdade.', Component: BentoTeam },
      ]}
    />
  )
}
