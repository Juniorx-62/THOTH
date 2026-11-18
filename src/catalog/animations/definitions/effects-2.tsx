import { Fragment, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, animate, cubicBezier, motion, useMotionValue, useScroll, useTransform, type AnimationSequence, type MotionValue } from 'motion/react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { DatabaseIcon, Delete02Icon, FloppyDiskIcon, LoaderCircleIcon, ServerStack01Icon, SmartPhone01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { defineAnimation, toneOptions } from '../../define'
import { cssEasing, getEasing, loopOptions, toTransition, transitionCode, useTimeline } from '../runtime'
import type { AnimationDemoProps, AnimationParams } from '../../types'
import { effectTones } from './effects'

/*
 * Effects, part 2: animated beam, highlighter, scroll-lit text, card stack,
 * stateful and hold-to-confirm buttons, rolling digits.
 *
 * Demos driven by useTimeline keep param-dependent inline styles (colours) on
 * a wrapper outside the timeline scope: parking restores the scope's original
 * inline styles, which must not go stale when the params change.
 */

const ADDED = '2026-11-15T20:30:00Z'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/** The fields of transitionCode() without the braces, to merge with others in a snippet. */
const transitionFields = (p: AnimationParams) => transitionCode({ ...p, delay: 0 }).slice(2, -2)

/* ----------------------------------------------------------- Animated beam */

const BEAM_W = 360
const BEAM_H = 150
const BEAM_Y = 62
/** Length of the bright band, in SVG units. */
const BAND = 72

const beamNodes: Array<{ id: string; label: string; icon: IconSvgElement; x: number }> = [
  { id: 'app', label: 'App', icon: SmartPhone01Icon, x: 50 },
  { id: 'api', label: 'API', icon: ServerStack01Icon, x: 180 },
  { id: 'db', label: 'Banco de dados', icon: DatabaseIcon, x: 310 },
]

/** Node centre to node centre; the nodes cover both ends. */
const beamSegments = [
  { from: 50, to: 180, bend: -1 },
  { from: 180, to: 310, bend: 1 },
]

const beamPath = (s: (typeof beamSegments)[number], curve: number) => {
  const y = BEAM_Y + s.bend * curve
  const third = (s.to - s.from) / 3
  const n = (v: number) => +v.toFixed(1)
  return `M${s.from} ${BEAM_Y} C ${n(s.from + third)} ${y}, ${n(s.to - third)} ${y}, ${s.to} ${BEAM_Y}`
}

function AnimatedBeam({ params, playing, iteration, loop }: AnimationDemoProps) {
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, '')
  const d = params.duration / 1000
  const delay = params.delay / 1000
  const ease = toTransition({ ...params, delay: 0 })
  const scope = useTimeline((anim) => {
    const sequence: AnimationSequence = [
      // The gradient's bright band slides along each path (head x1, tail x2); the second leaves as the first arrives.
      ...beamSegments.map(
        (s, i): AnimationSequence[number] => [
          `[data-grad="${i}"]`,
          { x1: [s.from, s.to + BAND], x2: [s.from - BAND, s.to] },
          { ...ease, at: delay + i * d * 0.7 },
        ],
      ),
      ['[data-node="api"]', { scale: [1, 1.1, 1] }, { duration: 0.45, at: delay + d * 0.6 }],
      ['[data-node="db"]', { scale: [1, 1.1, 1] }, { duration: 0.45, at: delay + d * 1.3 }],
    ]
    return anim(sequence, loopOptions(loop, 0.5))
  }, { playing, iteration, loop, params })
  return (
    <div className="w-[min(360px,90vw)] max-w-full" style={{ '--beam': `var(--color-${params.color})` } as CSSProperties}>
      <div ref={scope} className="relative w-full" style={{ aspectRatio: `${BEAM_W} / ${BEAM_H}` }}>
        <svg viewBox={`0 0 ${BEAM_W} ${BEAM_H}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
          <defs>
            {beamSegments.map((s, i) => {
              // Resting frame: both beams halfway along their path.
              const head = s.from + (s.to - s.from) * 0.6
              return (
                <linearGradient key={i} id={`${uid}-g${i}`} data-grad={i} gradientUnits="userSpaceOnUse" x1={head} x2={head - BAND} y1={0} y2={0}>
                  <stop offset="0" stopOpacity="0" style={{ stopColor: 'var(--beam)' }} />
                  <stop offset="0.12" style={{ stopColor: 'color-mix(in oklab, var(--beam), white 35%)' }} />
                  <stop offset="0.45" style={{ stopColor: 'var(--beam)' }} />
                  <stop offset="1" stopOpacity="0" style={{ stopColor: 'var(--beam)' }} />
                </linearGradient>
              )
            })}
            <filter id={`${uid}-glow`} x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>
          {beamSegments.map((s, i) => (
            <path key={`base${i}`} d={beamPath(s, Number(params.curve))} fill="none" className="stroke-border-strong" strokeWidth={2} />
          ))}
          {beamSegments.map((s, i) => (
            <path
              key={`glow${i}`}
              d={beamPath(s, Number(params.curve))}
              fill="none"
              stroke={`url(#${uid}-g${i})`}
              strokeWidth={6}
              strokeLinecap="round"
              opacity={0.55}
              filter={`url(#${uid}-glow)`}
            />
          ))}
          {beamSegments.map((s, i) => (
            <path key={`beam${i}`} d={beamPath(s, Number(params.curve))} fill="none" stroke={`url(#${uid}-g${i})`} strokeWidth={2.5} strokeLinecap="round" />
          ))}
        </svg>
        {beamNodes.map((n) => (
          <div
            key={n.id}
            data-node={n.id}
            className={cx(
              'absolute grid size-12 -translate-1/2 place-items-center rounded-full border bg-surface-elevated text-fg shadow-md',
              n.id === 'api' ? 'border-primary/60' : 'border-border-strong',
            )}
            style={{ left: `${(n.x / BEAM_W) * 100}%`, top: `${(BEAM_Y / BEAM_H) * 100}%` }}
          >
            <HugeiconsIcon icon={n.icon} className="size-5" aria-hidden />
            <span className="absolute top-full left-1/2 mt-1.5 -translate-x-1/2 text-xs whitespace-nowrap text-fg-muted">{n.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export const animatedBeam = defineAnimation({
  id: 'animated-beam',
  name: 'Feixe animado entre etapas',
  description: 'Um pulso de luz corre pelas linhas que ligam o aplicativo à API e ao banco de dados. Explica fluxos e integrações sem precisar de vídeo.',
  category: 'ambient',
  tags: ['fluxo', 'integração', 'diagrama', 'svg', 'degradê', 'animated beam'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 1400, delay: 0, easing: 'in-out', color: 'primary', curve: 36 },
  controls: {
    color: { type: 'color', label: 'Cor do feixe', options: effectTones },
    curve: { type: 'number', label: 'Curvatura', min: 0, max: 60, unit: 'px' },
  },
  Demo: AnimatedBeam,
  code: (p) => {
    const c = Number(p.curve)
    const d = p.duration / 1000
    return `import { motion, useReducedMotion } from 'motion/react'

// O traço usa um degradê com uma faixa clara. Mover x1/x2 do degradê ao
// longo do caminho faz o brilho "viajar" de um nó ao outro.
const segments = [
${beamSegments.map((s) => `  { d: '${beamPath(s, c)}', from: ${s.from}, to: ${s.to} },`).join('\n')}
]
const BAND = ${BAND} // comprimento da faixa clara
const DURATION = ${d}

export function AnimatedBeam() {
  const reduce = useReducedMotion()
  return (
    <svg viewBox="0 0 360 150" className="w-full" aria-hidden>
      <defs>
        {segments.map((s, i) => {
          const middle = s.from + (s.to - s.from) * 0.6 // com movimento reduzido, o brilho fica parado no meio
          return (
            <motion.linearGradient
              key={i}
              id={\`beam-\${i}\`}
              gradientUnits="userSpaceOnUse"
              y1={0}
              y2={0}
              initial={{ x1: middle, x2: middle - BAND }}
              animate={reduce ? undefined : { x1: [s.from, s.to + BAND], x2: [s.from - BAND, s.to] }}
              transition={{
                duration: DURATION,
                ease: ${easeCode(p)},
                delay: ${delayCode(p)}i * DURATION * 0.7, // o 2º trecho sai quando o 1º chega
                repeat: Infinity,
                repeatDelay: DURATION * 0.7 + 0.5,
              }}
            >
              <stop offset="0" stopOpacity="0" style={{ stopColor: 'var(--color-${p.color})' }} />
              <stop offset="0.12" style={{ stopColor: 'var(--color-${p.color})' }} />
              <stop offset="1" stopOpacity="0" style={{ stopColor: 'var(--color-${p.color})' }} />
            </motion.linearGradient>
          )
        })}
      </defs>
      {segments.map((s, i) => (
        <g key={i} fill="none" strokeWidth={2}>
          <path d={s.d} stroke="var(--color-border-strong)" />
          <path d={s.d} stroke={\`url(#beam-\${i})\`} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      ))}
    </svg>
  )
}

// Os nós (App, API, Banco de dados) são elementos HTML posicionados sobre o SVG,
// nos pontos x = ${beamNodes.map((n) => n.x).join(', ')} e y = ${BEAM_Y} do viewBox.`
  },
  reference: { label: 'Motion: animação de SVG', url: 'https://motion.dev/docs/react-svg-animation' },
})

/** `0.3 + ` prefix for the beam snippet's delay, when there is one. */
function delayCode(p: AnimationParams) {
  return p.delay ? `${p.delay / 1000} + ` : ''
}

/** Motion `ease` value for the current curve, as code. */
function easeCode(p: AnimationParams) {
  const e = getEasing(p.easing)
  if (!e.bezier) return `'easeInOut'`
  return e.id === 'linear' ? `'linear'` : `[${e.bezier.join(', ')}]`
}

/* ------------------------------------------------------------- Highlighter */

const markParts = (text: string) => text.split('*').map((part, i) => ({ part, mark: i % 2 === 1 && part.length > 0 }))
const markCount = (text: string) => markParts(text).filter((m) => m.mark).length

const MARKER_IMAGE =
  'linear-gradient(100deg, color-mix(in oklab, var(--hl) 26%, transparent), color-mix(in oklab, var(--hl) 50%, transparent) 8%, color-mix(in oklab, var(--hl) 38%, transparent) 92%, color-mix(in oklab, var(--hl) 22%, transparent))'

/** A marker stroke: a gradient background on the lower part of the line, drawn by growing its width. */
const markerStyle: CSSProperties = {
  backgroundColor: 'transparent',
  color: 'inherit',
  backgroundImage: MARKER_IMAGE,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: '0 85%',
  backgroundSize: '100% 70%',
  borderRadius: '0.4em 0.25em',
  padding: '0 0.2em',
  margin: '0 -0.05em',
  boxDecorationBreak: 'clone',
  WebkitBoxDecorationBreak: 'clone',
}

function Highlighter({ params, playing, iteration, loop }: AnimationDemoProps) {
  const parts = markParts(String(params.text))
  const scope = useTimeline(
    (anim) =>
      parts.some((s) => s.mark)
        ? anim(
            '[data-mark]',
            { backgroundSize: ['0% 70%', '100% 70%'] },
            {
              ...toTransition(params),
              delay: (i: number) => params.delay / 1000 + i * (Number(params.stagger) / 1000),
              ...loopOptions(loop, 1.4),
            },
          )
        : undefined,
    { playing, iteration, loop, params },
  )
  return (
    <div style={{ '--hl': `var(--color-${params.color})` } as CSSProperties}>
      <p ref={scope} className="max-w-sm text-center text-2xl leading-snug font-semibold tracking-tight text-balance text-fg">
        {parts.map((s, i) =>
          s.mark ? (
            <mark key={i} data-mark style={markerStyle}>
              {s.part}
            </mark>
          ) : (
            <Fragment key={i}>{s.part}</Fragment>
          ),
        )}
      </p>
    </div>
  )
}

export const highlighterDraw = defineAnimation({
  id: 'highlighter-draw',
  name: 'Marca-texto desenhado',
  description: 'Um traço de marca-texto é desenhado atrás das palavras importantes, uma depois da outra. Use em poucas palavras por tela para guiar a leitura.',
  category: 'text',
  tags: ['destaque', 'marca-texto', 'ênfase', 'tipografia', 'highlight'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 700, delay: 200, easing: 'in-out', stagger: 450, color: 'accent', text: 'Animações boas *guiam a atenção* e *nunca atrasam* quem tem pressa.' },
  cycle: (p) => p.delay + p.duration + Number(p.stagger) * Math.max(0, markCount(String(p.text)) - 1),
  controls: {
    text: { type: 'text', label: 'Texto', description: 'Coloque entre *asteriscos* cada trecho que deve ser destacado.' },
    stagger: { type: 'number', label: 'Intervalo entre destaques', min: 0, max: 1200, step: 50, unit: 'ms' },
    color: { type: 'color', label: 'Cor do marca-texto', options: toneOptions('accent', 'warning', 'success', 'info', 'primary') },
  },
  Demo: Highlighter,
  code: (p) => {
    let m = 0
    const jsx = markParts(String(p.text))
      .map((s) => {
        if (!s.mark) return s.part
        const at = +((p.delay + m++ * Number(p.stagger)) / 1000).toFixed(3)
        return `<Highlight${at ? ` delay={${at}}` : ''}>${s.part}</Highlight>`
      })
      .join('')
    return `import type { CSSProperties, ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'

// Traço de marca-texto: um degradê como fundo, que cresce da esquerda para a direita.
const marker = {
  '--hl': 'var(--color-${p.color})',
  backgroundColor: 'transparent',
  color: 'inherit',
  backgroundImage: '${MARKER_IMAGE}',
  backgroundRepeat: 'no-repeat',
  backgroundPosition: '0 85%',
  backgroundSize: '100% 70%',
  borderRadius: '0.4em 0.25em',
  padding: '0 0.2em',
  boxDecorationBreak: 'clone', // em várias linhas, cada linha ganha o seu traço
  WebkitBoxDecorationBreak: 'clone',
} as CSSProperties

function Highlight({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.mark
      style={marker}
      initial={reduce ? false : { backgroundSize: '0% 70%' }}
      whileInView={{ backgroundSize: '100% 70%' }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{ ${transitionFields(p)}, delay }}
    >
      {children}
    </motion.mark>
  )
}

<p>${jsx}</p>`
  },
  reference: { label: 'MDN: box-decoration-break', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/box-decoration-break' },
})

/* ------------------------------------------------------ Scroll-lit text */

function RevealWord({ word, at, progress, params }: { word: string; at: number; progress: MotionValue<number>; params: AnimationParams }) {
  const dim = Number(params.dim)
  // Lit once the scroll passes this word's spot; the CSS transition smooths the change.
  const opacity = useTransform(progress, (v) => (v >= at ? 1 : dim))
  return <motion.span style={{ opacity, transition: `opacity ${params.duration}ms ${cssEasing(params.easing)} ${params.delay}ms` }}>{word}</motion.span>
}

function ScrollTextReveal({ params }: AnimationDemoProps) {
  const box = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ container: box })
  const words = String(params.text).split(/\s+/).filter(Boolean)
  useEffect(() => {
    // Start a third of the way in, so the resting frame already shows the effect.
    const el = box.current
    if (el) el.scrollTop = Math.round((el.scrollHeight - el.clientHeight) * 0.3)
  }, [])
  return (
    <div className="flex w-[min(340px,90vw)] max-w-full flex-col items-center gap-2">
      <div
        ref={box}
        tabIndex={0}
        aria-label="Texto com rolagem. Role para revelar as palavras."
        className="h-48 w-full overflow-y-auto overscroll-contain rounded-2xl border border-border-strong bg-surface outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {/* A tall track to scroll through; the text stays pinned meanwhile. */}
        <div className="h-[340%]">
          <div className="sticky top-0 flex h-48 items-center px-6">
            <p className="text-lg leading-snug font-semibold tracking-tight text-fg">
              {words.map((w, i) => (
                <Fragment key={i}>
                  <RevealWord word={w} at={0.05 + (i / words.length) * 0.9} progress={scrollYProgress} params={params} />
                  {i < words.length - 1 && ' '}
                </Fragment>
              ))}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export const scrollTextReveal = defineAnimation({
  id: 'scroll-text-reveal',
  name: 'Texto revelado pela rolagem',
  description: 'As palavras se acendem uma a uma conforme você rola, no ritmo da leitura. O efeito acompanha a rolagem da própria caixa do exemplo.',
  category: 'scroll',
  tags: ['rolagem', 'leitura', 'palavras', 'opacidade', 'scroll reveal', 'useScroll'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'scroll',
  defaults: {
    duration: 260,
    delay: 0,
    easing: 'standard',
    dim: 0.18,
    text: 'Cada palavra acende quando chega a vez dela. Role devagar e veja o texto ganhar vida, uma ideia de cada vez.',
  },
  controls: {
    text: { type: 'text', label: 'Texto' },
    dim: { type: 'number', label: 'Opacidade antes de acender', min: 0.05, max: 0.6, step: 0.01 },
  },
  Demo: ScrollTextReveal,
  example: () => `<ScrollTextReveal text="O texto se acende palavra por palavra enquanto você rola esta caixa, e apaga de novo quando você volta." />`,
  code: (p) => `import { Fragment, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'

export function ScrollTextReveal({ text }: { text: string }) {
  const box = useRef<HTMLDivElement>(null)
  // Com container, o progresso é o da rolagem desta caixa; sem ele, o da página.
  const { scrollYProgress } = useScroll({ container: box })
  const words = text.split(' ')
  return (
    <div ref={box} tabIndex={0} aria-label="Texto com rolagem" className="h-48 overflow-y-auto">
      {/* Uma pista alta para rolar; o texto fica preso no topo enquanto isso. */}
      <div className="h-[340%]">
        <p className="sticky top-0 flex h-48 items-center px-6 text-lg font-semibold">
          <span>
            {words.map((word, i) => (
              <Fragment key={i}>
                <Word progress={scrollYProgress} at={0.05 + (i / words.length) * 0.9}>{word}</Word>{' '}
              </Fragment>
            ))}
          </span>
        </p>
      </div>
    </div>
  )
}

function Word({ children, progress, at }: { children: string; progress: MotionValue<number>; at: number }) {
  const reduce = useReducedMotion()
  // Acende quando a rolagem passa do ponto desta palavra; a transição do CSS suaviza a troca.
  const opacity = useTransform(progress, (v) => (v >= at ? 1 : ${p.dim}))
  return (
    <motion.span style={{ opacity, transition: reduce ? 'none' : 'opacity ${p.duration}ms ${cssEasing(p.easing)}${p.delay ? ` ${p.delay}ms` : ''}' }}>
      {children}
    </motion.span>
  )
}

<ScrollTextReveal text="${String(p.text).replace(/"/g, '&quot;')}" />`,
  reference: { label: 'Motion: useScroll', url: 'https://motion.dev/docs/react-use-scroll' },
})

/* -------------------------------------------------------------- Card stack */

const stackCards = [
  { title: 'Reunião de alinhamento', when: 'Hoje, 14:00', who: 'Ana Souza', photo: '/fotos/pessoas/ana.webp', tone: 'primary' },
  { title: 'Revisar a proposta', when: 'Amanhã, 10:30', who: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', tone: 'accent' },
  { title: 'Enviar o orçamento', when: '18/11, 9:00', who: 'Marina Costa', photo: '/fotos/pessoas/marina.webp', tone: 'success' },
  { title: 'Publicar a nova versão', when: '20/11, 16:00', who: 'Bruno Alves', photo: '/fotos/pessoas/bruno.webp', tone: 'info' },
]

function CardStack({ params }: AnimationDemoProps) {
  const [order, setOrder] = useState(() => stackCards.map((_, i) => i))
  const [leaving, setLeaving] = useState(false)
  const gap = Number(params.gap)
  const shrink = Number(params.shrink)
  const t = toTransition(params)
  const n = stackCards.length
  const front = stackCards[order[0]]
  return (
    <div className="flex flex-col items-center pb-12" style={{ paddingTop: gap * (n - 1) }}>
      <button
        type="button"
        onClick={() => setLeaving(true)}
        className="relative h-[132px] w-[min(280px,85vw)] max-w-full rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <span className="sr-only">{`Mostrar o próximo cartão. Na frente agora: ${front.title}`}</span>
        {stackCards.map((card, id) => {
          const i = order.indexOf(id) // 0 = front
          const out = leaving && i === 0
          const tone = `var(--color-${card.tone})`
          return (
            <motion.div
              key={id}
              aria-hidden
              initial={false}
              // Step 1: the front card drops. Step 2: it goes to the back and the others move up.
              animate={out ? { y: 52, rotate: -3, scale: 1 } : { y: -i * gap, rotate: 0, scale: 1 - i * shrink }}
              transition={out ? { ...t, duration: (params.duration * 0.5) / 1000 } : t}
              onAnimationComplete={() => {
                if (!out) return
                setOrder(([first, ...rest]) => [...rest, first])
                setLeaving(false)
              }}
              style={{ zIndex: n - i, transformOrigin: '50% 0%' }}
              className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-border-strong bg-surface-elevated p-4 shadow-lg"
            >
              <span className="flex items-center justify-between">
                <span className="inscription" style={{ color: tone }}>
                  Tarefa
                </span>
                <span className="font-mono text-2xs text-fg-subtle">
                  {id + 1}/{n}
                </span>
              </span>
              <span className="text-md font-semibold tracking-tight text-fg">{card.title}</span>
              <span className="flex items-center gap-2 text-xs text-fg-muted">
                <img src={card.photo} alt="" width={24} height={24} loading="lazy" decoding="async" draggable={false} className="size-6 rounded-full bg-muted object-cover" />
                {card.who} · {card.when}
              </span>
            </motion.div>
          )
        })}
      </button>
      <span role="status" className="sr-only">
        {`Cartão ${order[0] + 1} de ${n}: ${front.title}`}
      </span>
    </div>
  )
}

export const cardStack = defineAnimation({
  id: 'card-stack',
  name: 'Pilha de cartões',
  description: 'Ao clicar, o cartão da frente desce e vai para o fim da pilha, e os outros avançam. Bom para dicas, depoimentos e tarefas vistas uma de cada vez.',
  category: 'click',
  tags: ['cartões', 'pilha', 'baralho', 'carrossel', 'card stack'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 560, delay: 0, easing: 'spring', gap: 10, shrink: 0.05, bounce: 0.2 },
  controls: {
    gap: { type: 'number', label: 'Espaço entre cartões', min: 4, max: 20, unit: 'px' },
    shrink: { type: 'number', label: 'Redução por cartão', min: 0.02, max: 0.12, step: 0.01 },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.6, step: 0.05 },
  },
  Demo: CardStack,
  code: (p) => `import { useState } from 'react'
import { motion } from 'motion/react'

const cards = ['Reunião de alinhamento', 'Revisar a proposta', 'Enviar o orçamento', 'Publicar a nova versão']
const transition = ${transitionCode(p)} as const

export function CardStack() {
  const [order, setOrder] = useState(() => cards.map((_, i) => i))
  const [leaving, setLeaving] = useState(false)

  return (
    <button type="button" onClick={() => setLeaving(true)} className="relative h-[132px] w-72">
      <span className="sr-only">Mostrar o próximo cartão</span>
      {cards.map((title, id) => {
        const i = order.indexOf(id) // 0 = cartão da frente
        const out = leaving && i === 0
        return (
          <motion.div
            key={id}
            initial={false}
            // 1º passo: o cartão da frente desce. 2º: vai para o fim e os outros avançam.
            animate={out ? { y: 52, rotate: -3, scale: 1 } : { y: -i * ${p.gap}, rotate: 0, scale: 1 - i * ${p.shrink} }}
            transition={transition}
            onAnimationComplete={() => {
              if (!out) return
              setOrder(([first, ...rest]) => [...rest, first])
              setLeaving(false)
            }}
            style={{ zIndex: cards.length - i, transformOrigin: '50% 0%' }}
            className="absolute inset-0 rounded-2xl border bg-surface-elevated p-4 shadow-lg"
          >
            {title}
          </motion.div>
        )
      })}
    </button>
  )
}`,
  reference: { label: 'Motion: transições', url: 'https://motion.dev/docs/react-transitions' },
})

/* --------------------------------------------------------- Stateful button */

type SaveState = 'idle' | 'loading' | 'success'

const saveSteps: Record<SaveState, { label: string; icon: IconSvgElement }> = {
  idle: { label: 'Salvar alterações', icon: FloppyDiskIcon },
  loading: { label: 'Salvando…', icon: LoaderCircleIcon },
  success: { label: 'Salvo', icon: Tick02Icon },
}

/** Width of an element's content, kept up to date (unaffected by the card's scale). */
function useContentWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState<number | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

function StatefulButton({ params }: AnimationDemoProps) {
  const [state, setState] = useState<SaveState>('idle')
  const [inner, width] = useContentWidth<HTMLSpanElement>()
  const t = toTransition(params)

  useEffect(() => {
    if (state === 'idle') return
    const next = setTimeout(() => setState(state === 'loading' ? 'success' : 'idle'), state === 'loading' ? Number(params.wait) : 1800)
    return () => clearTimeout(next)
  }, [state, params.wait])

  const { label, icon: Icon } = saveSteps[state]
  return (
    <div className="flex flex-col items-center gap-3">
      <motion.button
        type="button"
        aria-disabled={state !== 'idle'}
        onClick={() => state === 'idle' && setState('loading')}
        initial={false}
        animate={{ width: width === null ? 'auto' : width + 40 }}
        transition={t}
        className={cx(
          'relative inline-flex h-10 items-center justify-center overflow-hidden rounded-full text-sm font-medium shadow-md transition-[background-color,color,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          state === 'success' ? 'bg-success/15 text-success ring-1 ring-success/40 ring-inset' : 'bg-primary text-primary-fg',
          state === 'idle' && 'hover:bg-primary-hover',
          state === 'loading' && 'cursor-progress',
        )}
      >
        <span ref={inner} className="inline-flex items-center whitespace-nowrap">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={state}
              className="inline-flex items-center gap-2"
              initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
              transition={t}
            >
              <HugeiconsIcon icon={Icon} className={cx('size-4', state === 'loading' && 'animate-spin')} aria-hidden />
              {label}
            </motion.span>
          </AnimatePresence>
        </span>
      </motion.button>
      <span role="status" className="sr-only">
        {state === 'loading' ? 'Salvando as alterações' : state === 'success' ? 'Alterações salvas' : ''}
      </span>
    </div>
  )
}

export const statefulButton = defineAnimation({
  id: 'stateful-button',
  name: 'Botão com estados',
  description: 'O botão mostra carregando e depois sucesso, e a largura se ajusta ao texto de cada etapa. A pessoa acompanha o resultado sem tirar os olhos do botão.',
  category: 'click',
  tags: ['botão', 'carregando', 'sucesso', 'resposta', 'loading button'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 420, delay: 0, easing: 'spring', wait: 1600, bounce: 0.15 },
  controls: {
    wait: { type: 'number', label: 'Tempo carregando', min: 400, max: 4000, step: 100, unit: 'ms' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.6, step: 0.05 },
  },
  Demo: StatefulButton,
  example: () => `<SaveButton save={() => new Promise<void>((resolve) => setTimeout(resolve, 1200))} />`,
  code: (p) => `import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { FloppyDiskIcon, LoaderCircleIcon, Tick02Icon } from '@hugeicons/core-free-icons'

const steps = {
  idle: { label: 'Salvar alterações', icon: FloppyDiskIcon },
  loading: { label: 'Salvando…', icon: LoaderCircleIcon },
  success: { label: 'Salvo', icon: Tick02Icon },
}
const transition = ${transitionCode(p)} as const

export function SaveButton({ save }: { save: () => Promise<void> }) {
  const [state, setState] = useState<keyof typeof steps>('idle')
  // Mede o conteúdo para animar a largura do botão até o texto de cada etapa.
  const inner = useRef<HTMLSpanElement>(null)
  const [width, setWidth] = useState<number>()
  useEffect(() => {
    const ro = new ResizeObserver(() => setWidth(inner.current!.offsetWidth))
    ro.observe(inner.current!)
    return () => ro.disconnect()
  }, [])

  async function onClick() {
    if (state !== 'idle') return
    setState('loading')
    await save() // no exemplo, uma espera de ${p.wait} ms
    setState('success')
    setTimeout(() => setState('idle'), 1800)
  }

  const { label, icon: Icon } = steps[state]
  return (
    <>
      <motion.button
        type="button"
        aria-disabled={state !== 'idle'}
        onClick={onClick}
        initial={false}
        animate={{ width: width === undefined ? 'auto' : width + 40 }} // + padding das laterais
        transition={transition}
        className="relative inline-flex h-10 items-center justify-center overflow-hidden rounded-full bg-primary text-sm font-medium text-primary-fg"
      >
        <span ref={inner} className="inline-flex items-center whitespace-nowrap">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={state}
              className="inline-flex items-center gap-2"
              initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
              transition={transition}
            >
              <HugeiconsIcon icon={Icon} className={state === 'loading' ? 'size-4 animate-spin' : 'size-4'} aria-hidden />
              {label}
            </motion.span>
          </AnimatePresence>
        </span>
      </motion.button>
      {/* Leitores de tela ouvem cada etapa. */}
      <span role="status" className="sr-only">
        {state === 'loading' ? 'Salvando as alterações' : state === 'success' ? 'Alterações salvas' : ''}
      </span>
    </>
  )
}`,
  reference: { label: 'Motion: AnimatePresence', url: 'https://motion.dev/docs/react-animate-presence' },
})

/* --------------------------------------------------------- Hold to confirm */

const holdTones = toneOptions('error', 'warning', 'primary')

function HoldToConfirm({ params }: AnimationDemoProps) {
  const hold = Number(params.hold)
  const fill = useMotionValue(0)
  const clip = useTransform(fill, (v) => `inset(0 ${((1 - v) * 100).toFixed(2)}% 0 0)`)
  const [done, setDone] = useState(false)
  const doneRef = useRef(false)
  const run = useRef<ReturnType<typeof animate> | null>(null)
  const hintId = useId()
  const tone = `var(--color-${params.tone})`
  const ink = params.tone === 'primary' ? 'var(--color-primary-fg)' : 'var(--color-background)'

  const finish = () => {
    doneRef.current = true
    setDone(true)
  }
  const start = () => {
    if (doneRef.current) return
    run.current?.stop()
    // Continues from the current fill, so pressing again resumes at the same pace.
    run.current = animate(fill, 1, { duration: (hold / 1000) * (1 - fill.get()), delay: params.delay / 1000, ease: 'linear', onComplete: finish })
  }
  const cancel = () => {
    if (doneRef.current) return
    run.current?.stop()
    if (fill.get() > 0) run.current = animate(fill, 0, { duration: 0.3, ease: [0.2, 0, 0, 1] })
  }

  useEffect(() => {
    if (!done) return
    const reset = setTimeout(() => {
      doneRef.current = false
      setDone(false)
      run.current = animate(fill, 0, { duration: 0.4, ease: [0.2, 0, 0, 1] })
    }, 1800)
    return () => clearTimeout(reset)
  }, [done, fill])
  useEffect(() => () => run.current?.stop(), [])

  const seconds = (hold / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
  const content = (finished: boolean) =>
    finished ? (
      <>
        <HugeiconsIcon icon={Tick02Icon} className="size-4" aria-hidden /> Projeto excluído
      </>
    ) : (
      <>
        <HugeiconsIcon icon={Delete02Icon} className="size-4" aria-hidden /> Segure para excluir
      </>
    )

  return (
    <div className="flex flex-col items-center gap-2.5">
      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        aria-describedby={hintId}
        aria-disabled={done}
        onPointerDown={(e) => e.button === 0 && start()}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onKeyDown={(e) => {
          if (e.key !== ' ' && e.key !== 'Enter') return
          e.preventDefault()
          if (!e.repeat) start()
        }}
        onKeyUp={(e) => {
          if (e.key !== ' ' && e.key !== 'Enter') return
          e.preventDefault()
          cancel()
        }}
        onBlur={cancel}
        onContextMenu={(e) => e.preventDefault()}
        className="relative h-11 w-[min(260px,80vw)] max-w-full overflow-hidden rounded-xl border border-border-strong bg-surface-elevated text-sm font-medium text-fg shadow-sm select-none [-webkit-touch-callout:none] [touch-action:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="flex items-center justify-center gap-2">{content(false)}</span>
        {/* The filled copy is clipped to the progress, so the text changes colour along with the fill. */}
        <motion.span aria-hidden className="absolute inset-0 flex items-center justify-center gap-2" style={{ clipPath: clip, background: tone, color: ink }}>
          {content(done)}
        </motion.span>
      </motion.button>
      <p id={hintId} className="text-center text-xs text-fg-subtle">
        Mantenha pressionado por {seconds} s. Soltar antes cancela.
      </p>
      <span role="status" className="sr-only">
        {done ? 'Projeto excluído' : ''}
      </span>
    </div>
  )
}

export const holdToConfirm = defineAnimation({
  id: 'hold-to-confirm',
  name: 'Segurar para confirmar',
  description: 'Para ações destrutivas: o botão se enche enquanto está pressionado, e soltar antes cancela. Funciona com mouse, toque e teclado (segure Espaço ou Enter).',
  category: 'click',
  tags: ['confirmar', 'excluir', 'pressionar', 'ação destrutiva', 'hold to confirm'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 0, delay: 0, easing: 'linear', hold: 1500, tone: 'error' },
  controls: {
    hold: { type: 'number', label: 'Tempo segurando', min: 500, max: 4000, step: 100, unit: 'ms' },
    tone: { type: 'color', label: 'Cor', options: holdTones },
  },
  Demo: HoldToConfirm,
  example: () => `<HoldToDelete onConfirm={() => console.log('Excluído')} />`,
  code: (p) => `import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'

const HOLD = ${p.hold} // ms segurando para confirmar

export function HoldToDelete({ onConfirm }: { onConfirm: () => void }) {
  const fill = useMotionValue(0) // 0 a 1
  // A cópia preenchida é recortada no progresso: o texto muda de cor junto.
  const clip = useTransform(fill, (v) => \`inset(0 \${(1 - v) * 100}% 0 0)\`)
  const [done, setDone] = useState(false)
  const run = useRef<ReturnType<typeof animate> | null>(null)

  const start = () => {
    if (done) return
    run.current?.stop()
    run.current = animate(fill, 1, {
      duration: (HOLD / 1000) * (1 - fill.get()), // continua de onde parou${p.delay ? `\n      delay: ${p.delay / 1000},` : ''}
      ease: 'linear',
      onComplete: () => {
        setDone(true)
        onConfirm()
      },
    })
  }
  const cancel = () => {
    if (done) return
    run.current?.stop()
    run.current = animate(fill, 0, { duration: 0.3 })
  }
  useEffect(() => () => run.current?.stop(), [])

  return (
    <button
      type="button"
      aria-describedby="hold-hint"
      onPointerDown={(e) => e.button === 0 && start()}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      // Teclado: segurar Espaço ou Enter. e.repeat ignora a repetição automática da tecla.
      onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) start() } }}
      onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); cancel() } }}
      onContextMenu={(e) => e.preventDefault()} // toque longo não abre o menu
      className="relative h-11 w-64 select-none overflow-hidden rounded-xl border [touch-action:none]"
    >
      <span>Segure para excluir</span>
      <motion.span
        aria-hidden
        className="absolute inset-0 grid place-items-center"
        style={{ clipPath: clip, background: 'var(--color-${p.tone})', color: '${p.tone === 'primary' ? 'var(--color-primary-fg)' : 'var(--color-background)'}' }}
      >
        {done ? 'Projeto excluído' : 'Segure para excluir'}
      </motion.span>
    </button>
  )
}

<p id="hold-hint">Mantenha pressionado por ${(Number(p.hold) / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} s. Soltar antes cancela.</p>
{/* Quem usa leitor de tela nem sempre consegue segurar: ofereça também outro caminho, como um diálogo de confirmação. */}`,
  reference: { label: 'Motion: valores animáveis', url: 'https://motion.dev/docs/react-motion-value' },
})

/* ------------------------------------------------------------ Rolling digits */

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const plainNumber = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })
const formatRoll = (p: AnimationParams) => (p.format === 'currency' ? brl : plainNumber).format(Number(p.value))
const digitCount = (text: string) => (text.match(/\d/g) ?? []).length
/** Each strip holds 0–9 twice, so every digit spins one full turn before landing. */
const STRIP = Array.from({ length: 20 }, (_, n) => n % 10)

function RollDigit({ digit, start, end, t, ease }: { digit: number; start: number; end: number; t: MotionValue<number>; ease: (v: number) => number }) {
  const y = useTransform(t, (v) => {
    const local = Math.min(1, Math.max(0, (v - start) / (end - start || 1)))
    return `${(-ease(local) * (10 + digit) * 5).toFixed(3)}%` // 20 items: 5% each
  })
  return (
    <span className="relative inline-block h-[1.1em] overflow-hidden [mask-image:linear-gradient(transparent,#000_15%,#000_85%,transparent)]">
      <span className="invisible">0</span>
      <motion.span className="absolute inset-x-0 top-0 flex flex-col items-center" style={{ y }}>
        {STRIP.map((n, k) => (
          <span key={k} className="block h-[1.1em]">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  )
}

function NumberRoll({ params, playing, iteration, loop }: AnimationDemoProps) {
  const text = formatRoll(params)
  const stagger = Number(params.stagger)
  const total = Math.max(1, params.delay + params.duration + stagger * Math.max(0, digitCount(text) - 1))
  const bezier = getEasing(params.easing).bezier ?? [0.16, 1, 0.3, 1]
  const ease = params.easing === 'linear' ? (v: number) => v : cubicBezier(...bezier)
  /** Progress of the whole run (0 → 1); every digit maps its own slice of it. */
  const t = useMotionValue(1)
  const controls = useRef<ReturnType<typeof animate> | null>(null)
  const parked = useRef(true)
  const start = () => animate(t, [0, 1], { duration: total / 1000, ease: 'linear', ...loopOptions(loop, 1.2) })

  useEffect(() => {
    controls.current?.stop()
    parked.current = !playing
    if (parked.current) t.set(1) // resting frame: the final number
    else controls.current = start()
    return () => controls.current?.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iteration, loop, JSON.stringify(params)])

  useEffect(() => {
    if (playing && parked.current) {
      parked.current = false
      controls.current?.stop()
      controls.current = start()
    } else if (playing) controls.current?.play()
    else controls.current?.pause()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing])

  let digitIndex = -1
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-4xl leading-[1.1] font-semibold tracking-tight text-fg tabular-nums">
        <span className="sr-only">{text}</span>
        <span aria-hidden className="inline-flex items-start">
          {Array.from(text).map((ch, i) => {
            if (!/\d/.test(ch)) {
              return (
                <span key={`${text.length - i}-${ch}`} className="inline-block h-[1.1em] whitespace-pre">
                  {ch}
                </span>
              )
            }
            digitIndex += 1
            const s = (params.delay + digitIndex * stagger) / total
            return <RollDigit key={`${text.length - i}`} digit={Number(ch)} start={s} end={s + params.duration / total} t={t} ease={ease} />
          })}
        </span>
      </span>
      <span className="inscription text-fg-subtle">Faturamento de novembro</span>
    </div>
  )
}

export const numberRoll = defineAnimation({
  id: 'number-roll',
  name: 'Número deslizante',
  description: 'Cada algarismo gira como num contador mecânico até parar no valor, já no formato brasileiro. Os algarismos de largura fixa evitam que o número trema.',
  category: 'text',
  tags: ['contador', 'odômetro', 'indicador', 'dinheiro', 'odometer', 'tabular-nums'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 1200, delay: 0, easing: 'emphasized', value: 12847.9, format: 'currency', stagger: 70 },
  cycle: (p) => p.delay + p.duration + Number(p.stagger) * Math.max(0, digitCount(formatRoll(p)) - 1),
  controls: {
    value: { type: 'number', label: 'Valor final', min: 0, max: 99999, step: 0.1 },
    format: {
      type: 'segmented',
      label: 'Formato',
      options: [
        { value: 'currency', label: 'Em reais (R$)' },
        { value: 'number', label: 'Só o número' },
      ],
    },
    stagger: { type: 'number', label: 'Intervalo entre algarismos', min: 0, max: 200, step: 5, unit: 'ms' },
  },
  Demo: NumberRoll,
  example: () => `<RollingNumber value={12847.9} />`,
  code: (p) => `import { motion } from 'motion/react'

const format = ${p.format === 'currency' ? `new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` : `new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })`}
const STRIP = Array.from({ length: 20 }, (_, n) => n % 10) // 0–9 duas vezes: uma volta inteira antes de parar

export function RollingNumber({ value }: { value: number }) {
  const text = format.format(value) // ${JSON.stringify(formatRoll(p))}
  let digit = -1
  return (
    <span className="text-4xl font-semibold leading-[1.1] tabular-nums">
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex items-start">
        {Array.from(text).map((ch, i) =>
          /\\d/.test(ch) ? (
            <Digit key={i} value={Number(ch)} delay={${p.delay ? `${p.delay / 1000} + ` : ''}++digit * ${Number(p.stagger) / 1000}} />
          ) : (
            <span key={i} className="inline-block h-[1.1em] whitespace-pre">{ch}</span>
          ),
        )}
      </span>
    </span>
  )
}

function Digit({ value, delay }: { value: number; delay: number }) {
  return (
    // A máscara apaga as bordas da janela: os algarismos entram e saem como num tambor.
    <span className="relative inline-block h-[1.1em] overflow-hidden [mask-image:linear-gradient(transparent,#000_15%,#000_85%,transparent)]">
      <span className="invisible">0</span>
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col items-center"
        initial={{ y: '0%' }}
        animate={{ y: \`\${-(10 + value) * 5}%\` }} // 20 algarismos na fita: cada um ocupa 5%
        transition={{ ${transitionFields(p)}, delay }}
      >
        {STRIP.map((n, k) => <span key={k} className="block h-[1.1em]">{n}</span>)}
      </motion.span>
    </span>
  )
}

<RollingNumber value={${Number(p.value)}} />`,
  reference: { label: 'MDN: Intl.NumberFormat', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat' },
})
