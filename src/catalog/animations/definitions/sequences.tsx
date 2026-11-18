import { useEffect, useRef, useState, type RefObject } from 'react'
import { AnimatePresence, LayoutGroup, animate, motion, useInView, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'
import { defineAnimation } from '../../define'
import { cssAnimation, cssEasing, loopOptions, toTransition, transitionCode, useTimeline } from '../runtime'
import { Specimen } from '../specimen'
import type { AnimationDemoProps } from '../../types'

const ADDED = '2026-11-14T13:00:00Z'

/* ----------------------------------------------------------------- Loading */

function OrbitDots({ params, playing, iteration }: AnimationDemoProps) {
  return (
    <div key={iteration} className="flex items-center gap-2" role="status" aria-label="Carregando">
      <style>{`@keyframes thoth-wave{0%,100%{transform:translateY(0);opacity:.4}50%{transform:translateY(-${params.height}px);opacity:1}}`}</style>
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className="size-2.5 rounded-full bg-primary-emphasis"
          style={{ ...cssAnimation('thoth-wave', { ...params, delay: params.delay + i * Number(params.stagger) }, true, playing) }}
        />
      ))}
    </div>
  )
}

export const dotsWave = defineAnimation({
  id: 'dots-wave',
  name: 'Onda de pontos',
  description: 'Cinco pontos sobem em sequência. Só keyframes de CSS: o atraso diferente de cada ponto cria a onda.',
  category: 'loading',
  tags: ['carregamento', 'css', 'keyframes', 'indeterminado'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 1000, delay: 0, easing: 'in-out', stagger: 110, height: 10 },
  controls: {
    stagger: { type: 'number', label: 'Atraso entre pontos', min: 0, max: 300, step: 10, unit: 'ms' },
    height: { type: 'number', label: 'Altura', min: 2, max: 24, unit: 'px' },
  },
  Demo: OrbitDots,
  html: () =>
    `<div role="status" aria-label="Carregando" style="display: flex; gap: 6px; color: #8EA6FF">${'<span class="dot" style="width: 8px; height: 8px; border-radius: 50%; background: currentColor"></span>'.repeat(5)}</div>`,
  code: (p) => `@keyframes wave {
  0%, 100% { transform: translateY(0); opacity: .4; }
  50% { transform: translateY(-${p.height}px); opacity: 1; }
}
.dot { animation: wave ${p.duration}ms ${cssEasing(p.easing)} ${Number(p.delay)}ms infinite both; }
.dot:nth-child(2) { animation-delay: ${Number(p.delay) + Number(p.stagger)}ms; }
.dot:nth-child(3) { animation-delay: ${Number(p.delay) + Number(p.stagger) * 2}ms; }
.dot:nth-child(4) { animation-delay: ${Number(p.delay) + Number(p.stagger) * 3}ms; }
.dot:nth-child(5) { animation-delay: ${Number(p.delay) + Number(p.stagger) * 4}ms; }
@media (prefers-reduced-motion: reduce) { .dot { animation: none; opacity: 1; } }`,
})

function Shimmer({ params, playing, iteration }: AnimationDemoProps) {
  const style = {
    backgroundImage:
      'linear-gradient(90deg, var(--color-muted) 0%, color-mix(in oklab, var(--color-muted) 40%, var(--color-surface-overlay)) 50%, var(--color-muted) 100%)',
    backgroundSize: '200% 100%',
    ...cssAnimation('thoth-shimmer', params, true, playing),
  }
  return (
    <div key={iteration} className="flex w-64 max-w-full flex-col gap-3 rounded-xl border border-border bg-surface p-4" role="status" aria-label="Carregando">
      <style>{`@keyframes thoth-shimmer{from{background-position:150% 0}to{background-position:-50% 0}}`}</style>
      <div className="flex items-center gap-3">
        <span className="size-9 rounded-full" style={style} />
        <span className="h-3 flex-1 rounded" style={style} />
      </div>
      <span className="h-3 rounded" style={style} />
      <span className="h-3 w-2/3 rounded" style={style} />
    </div>
  )
}

export const shimmer = defineAnimation({
  id: 'skeleton-shimmer',
  name: 'Brilho no esqueleto',
  description: 'Uma faixa de luz passa sobre as formas provisórias. A curva linear mantém a passada uniforme; entre 1,4 e 1,8 s a sensação é tranquila.',
  category: 'loading',
  tags: ['esqueleto', 'espaço reservado', 'degradê', 'css'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 1600, delay: 0, easing: 'linear' },
  Demo: Shimmer,
  html: () =>
    `<div aria-hidden="true" style="display: grid; gap: 10px; width: min(300px, 100%)">
  <div class="skeleton" style="height: 14px; width: 60%; border-radius: 6px"></div>
  <div class="skeleton" style="height: 12px; border-radius: 6px"></div>
  <div class="skeleton" style="height: 12px; width: 85%; border-radius: 6px"></div>
</div>`,
  code: (p) => `@keyframes shimmer {
  from { background-position: 150% 0; }
  to { background-position: -50% 0; }
}
.skeleton {
  background: linear-gradient(90deg, var(--color-muted) 0%, var(--color-surface-overlay) 50%, var(--color-muted) 100%);
  background-size: 200% 100%;
  animation: shimmer ${p.duration}ms ${cssEasing(p.easing)}${p.delay ? ` ${p.delay}ms` : ''} infinite;
}
@media (prefers-reduced-motion: reduce) { .skeleton { animation: none; } }`,
})

function StylusLoader({ params, playing, iteration }: AnimationDemoProps) {
  return (
    <div key={iteration} role="status" aria-label="Carregando" className="grid place-items-center">
      <style>{`@keyframes thoth-write{0%{transform:scaleX(0);opacity:0}35%{opacity:1}60%,100%{transform:scaleX(1);opacity:1}}@keyframes thoth-turn{to{transform:rotate(360deg)}}`}</style>
      <svg viewBox="0 0 28 28" className="size-16" aria-hidden>
        <path
          d="M23.5 11.75V16.25H15C11.8 16.25 9.55 16.62 7.95 17.35C8.85 13.8 11.4 11.75 15 11.75Z"
          className="fill-primary-emphasis"
          style={{ transformOrigin: '23.5px 14px', ...cssAnimation('thoth-write', params, true, playing) }}
        />
        <path fillRule="evenodd" d="M14 1.5a12.5 12.5 0 1 1 0 25a12.5 12.5 0 0 1 0-25Zm0 4.5a8 8 0 1 0 0 16a8 8 0 0 0 0-16Z" className="fill-fg" />
      </svg>
    </div>
  )
}

export const stylusLoader = defineAnimation({
  id: 'stylus-loader',
  name: 'Indicador do estilete',
  description: 'O indicador de carregamento da marca THOTH: o estilete é traçado sobre o disco lunar a partir da raiz e faz uma pausa antes de repetir.',
  category: 'loading',
  tags: ['marca', 'logo', 'svg', 'carregamento'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 1400, delay: 0, easing: 'emphasized' },
  Demo: StylusLoader,
  html: () =>
    `<div role="status" aria-label="Carregando">
  <svg viewBox="0 0 28 28" width="64" height="64" aria-hidden="true">
    <path class="stylus" d="M23.5 11.75V16.25H15C11.8 16.25 9.55 16.62 7.95 17.35C8.85 13.8 11.4 11.75 15 11.75Z" fill="#8EA6FF"/>
    <path fill-rule="evenodd" d="M14 1.5a12.5 12.5 0 1 1 0 25a12.5 12.5 0 0 1 0-25Zm0 4.5a8 8 0 1 0 0 16a8 8 0 0 0 0-16Z" fill="#EDEBE5"/>
  </svg>
</div>`,
  code: (p) => `@keyframes write {
  0% { transform: scaleX(0); opacity: 0; }
  35% { opacity: 1; }
  60%, 100% { transform: scaleX(1); opacity: 1; }
}
.stylus {
  transform-origin: 23.5px 14px; /* raiz do estilete, em unidades do símbolo */
  animation: write ${p.duration}ms ${cssEasing(p.easing)}${p.delay ? ` ${p.delay}ms` : ''} infinite;
}
@media (prefers-reduced-motion: reduce) { .stylus { animation: none; } }`,
})

/* ---------------------------------------------------------- Page transitions */

const pages = [
  { id: 'overview', title: 'Visão geral', lines: [80, 64, 72] },
  { id: 'tokens', title: 'Tokens', lines: [56, 88, 40] },
  { id: 'export', title: 'Exportar', lines: [70, 50, 84] },
]

function SlideFade({ params }: AnimationDemoProps) {
  const [index, setIndex] = useState(0)
  const [dir, setDir] = useState(1)
  const d = Number(params.distance)
  const go = (i: number) => {
    setDir(i > index ? 1 : -1)
    setIndex(i)
  }
  const page = pages[index]
  return (
    <div className="flex w-72 max-w-full flex-col gap-3">
      <div role="tablist" aria-label="Páginas" className="flex gap-1 rounded-lg border border-border bg-background-subtle p-0.5">
        {pages.map((p, i) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={i === index}
            onClick={() => go(i)}
            className={`flex-1 rounded-md py-1 text-xs font-medium ${i === index ? 'bg-surface-elevated text-fg shadow-xs' : 'text-fg-muted'}`}
          >
            {p.title}
          </button>
        ))}
      </div>
      <div className="relative h-36 overflow-hidden rounded-xl border border-border bg-surface">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={page.id}
            custom={dir}
            variants={{
              enter: (dr: number) => ({ x: dr * d, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (dr: number) => ({ x: dr * -d, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={toTransition(params)}
            className="absolute inset-0 flex flex-col gap-2.5 p-4"
          >
            <span className="text-sm font-medium text-fg">{page.title}</span>
            {page.lines.map((w, i) => (
              <span key={i} className="h-2 rounded-full bg-muted" style={{ width: `${w}%` }} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export const slideFade = defineAnimation({
  id: 'directional-page',
  name: 'Troca de página com direção',
  description: 'A nova tela entra pelo lado de onde foi escolhida, e a antiga sai pelo lado oposto. Dá noção de espaço em abas e etapas.',
  category: 'page',
  tags: ['rota', 'abas', 'assistente', 'AnimatePresence', 'custom'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 380, delay: 0, easing: 'spring', distance: 40, bounce: 0 },
  controls: {
    distance: { type: 'number', label: 'Deslocamento', min: 0, max: 120, unit: 'px' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.6, step: 0.05 },
  },
  Demo: SlideFade,
  code: (p) => `<AnimatePresence mode="popLayout" initial={false} custom={direction}>
  <motion.div
    key={page.id}
    custom={direction}
    variants={{
      enter: (d) => ({ x: d * ${p.distance}, opacity: 0 }),
      center: { x: 0, opacity: 1 },
      exit: (d) => ({ x: d * -${p.distance}, opacity: 0 }),
    }}
    initial="enter"
    animate="center"
    exit="exit"
    transition={${transitionCode(p)}}
  />
</AnimatePresence>`,
})

function SharedLayout({ params }: AnimationDemoProps) {
  const [open, setOpen] = useState<string | null>(null)
  const items = ['Cores', 'Tipografia', 'Espaço']
  return (
    <LayoutGroup>
      <div className="relative grid h-56 w-80 max-w-full grid-cols-3 gap-2">
        {items.map((it) => (
          <motion.button
            key={it}
            layoutId={`card-${it}`}
            onClick={() => setOpen(it)}
            transition={toTransition(params)}
            className="flex flex-col justify-end rounded-xl border border-border bg-surface-elevated p-3 text-left"
          >
            <motion.span layoutId={`title-${it}`} transition={toTransition(params)} className="text-sm font-medium text-fg">
              {it}
            </motion.span>
          </motion.button>
        ))}
        <AnimatePresence>
          {open && (
            <motion.div
              layoutId={`card-${open}`}
              transition={toTransition(params)}
              className="absolute inset-0 z-10 flex flex-col gap-3 rounded-xl border border-border-strong bg-surface-overlay p-4 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <motion.span layoutId={`title-${open}`} transition={toTransition(params)} className="text-md font-medium text-fg">
                  {open}
                </motion.span>
                <button onClick={() => setOpen(null)} className="rounded-md px-2 py-1 text-xs text-fg-muted hover:bg-muted">
                  Fechar
                </button>
              </div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.12 } }} exit={{ opacity: 0, transition: { duration: 0.08 } }} className="flex flex-col gap-2">
                {[90, 70, 80].map((w, i) => (
                  <span key={i} className="h-2 rounded-full bg-muted" style={{ width: `${w}%` }} />
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  )
}

export const sharedLayout = defineAnimation({
  id: 'shared-element',
  name: 'Cartão que se expande',
  description: 'Um cartão se transforma na própria tela de detalhe com layoutId. O mesmo elemento leva a pessoa de um estado ao outro.',
  category: 'page',
  tags: ['layoutId', 'transformação', 'expandir', 'detalhe'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 450, delay: 0, easing: 'spring', bounce: 0.15 },
  controls: { bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.6, step: 0.05 } },
  Demo: SharedLayout,
  code: (p) => `<motion.button layoutId={\`card-\${id}\`} transition={${transitionCode(p)}} onClick={() => setOpen(id)} />

<AnimatePresence>
  {open && (
    <motion.div layoutId={\`card-\${open}\`} transition={${transitionCode(p)}}>
      …
    </motion.div>
  )}
</AnimatePresence>`,
})

/* -------------------------------------------------------------------- Text */

function WordReveal({ params, playing, iteration, loop }: AnimationDemoProps) {
  const text = String(params.text)
  const scope = useTimeline(
    (anim) =>
      anim(
        '[data-word]',
        { opacity: [0, 1], y: ['0.5em', '0em'], filter: ['blur(6px)', 'blur(0px)'] },
        { ...toTransition(params), delay: (i: number) => params.delay / 1000 + i * (Number(params.stagger) / 1000), ...loopOptions(loop, 1.2) },
      ),
    { playing, iteration, loop, params },
  )
  return (
    <p ref={scope} className="max-w-sm text-center text-2xl font-semibold tracking-tight text-fg" aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} data-word aria-hidden className="mr-[0.25em] inline-block">
          {w}
        </span>
      ))}
    </p>
  )
}

export const wordReveal = defineAnimation({
  id: 'word-reveal',
  name: 'Palavras que surgem',
  description: 'As palavras sobem e saem do desfoque, uma de cada vez. A frase inteira chega aos leitores de tela pelo aria-label.',
  category: 'text',
  tags: ['título', 'cascata', 'desfoque', 'tipografia'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 500, delay: 0, easing: 'emphasized', stagger: 70, text: 'Conhecimento, criatividade e engenharia.' },
  cycle: (p) => p.delay + p.duration + Number(p.stagger) * (String(p.text).split(' ').length - 1),
  controls: {
    text: { type: 'text', label: 'Texto' },
    stagger: { type: 'number', label: 'Intervalo por palavra', min: 0, max: 250, step: 5, unit: 'ms' },
  },
  Demo: WordReveal,
  code: (p) => `const text = ${JSON.stringify(String(p.text))}
const words = text.split(' ')

<p aria-label={text}>
  {words.map((word, i) => (
    <motion.span
      key={i}
      aria-hidden
      className="inline-block mr-[0.25em]"
      initial={{ opacity: 0, y: '0.5em', filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ ...${transitionCode({ ...p, delay: 0 })}, delay: ${p.delay / 1000} + i * ${Number(p.stagger) / 1000} }}
    >
      {word}
    </motion.span>
  ))}
</p>`,
})

function Typewriter({ params, playing, iteration, loop }: AnimationDemoProps) {
  const text = String(params.text)
  const [count, setCount] = useState(0)
  // Poster: show the full line until playback starts (cards, reduced motion).
  useEffect(() => {
    setCount(playing ? 0 : text.length)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iteration, text])
  const started = useRef(playing)
  useEffect(() => {
    if (playing && !started.current) setCount(0)
    started.current = started.current || playing
  }, [playing])
  useEffect(() => {
    if (!playing) return
    if (count >= text.length) {
      if (!loop) return
      const t = setTimeout(() => setCount(0), 1400)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setCount((c) => c + 1), count === 0 ? params.delay : Number(params.speed))
    return () => clearTimeout(t)
  }, [count, playing, loop, text, params.delay, params.speed])
  return (
    <p className="font-mono text-lg text-fg" aria-label={text}>
      <span aria-hidden>{text.slice(0, count)}</span>
      {/* Paused with the lab, like the text: "Pausar" stops every movement. */}
      <span aria-hidden className={`ml-0.5 inline-block h-5 w-2 translate-y-0.5 animate-pulse bg-primary-emphasis ${playing ? '' : '[animation-play-state:paused]'}`} />
    </p>
  )
}

export const typewriter = defineAnimation({
  id: 'typewriter',
  name: 'Máquina de escrever',
  description: 'Os caracteres aparecem num ritmo fixo, com um cursor piscando. Funciona com temporizadores: o tempo é definido por caractere.',
  category: 'text',
  tags: ['terminal', 'digitação', 'cursor', 'monoespaçada'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 0, delay: 200, easing: 'linear', speed: 45, text: 'bun create thoth-lab' },
  settings: [],
  cycle: (p) => p.delay + Number(p.speed) * String(p.text).length,
  controls: {
    text: { type: 'text', label: 'Texto' },
    speed: { type: 'number', label: 'Tempo por caractere', min: 10, max: 200, step: 5, unit: 'ms' },
  },
  Demo: Typewriter,
  code: (p) => `const text = ${JSON.stringify(String(p.text))}
const [count, setCount] = useState(0)

useEffect(() => {
  if (count >= text.length) return
  const t = setTimeout(() => setCount((c) => c + 1), ${p.speed})
  return () => clearTimeout(t)
}, [count])

<p aria-label={text}>
  <span aria-hidden>{text.slice(0, count)}</span>
  <span className="caret animate-pulse" aria-hidden />
</p>`,
})

function Counter({ params, playing, iteration, loop }: AnimationDemoProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const target = Number(params.to)
  const controls = useRef<ReturnType<typeof animate> | null>(null)
  const parked = useRef(false)
  // "Repetir" counts again after a short pause.
  const start = (repeat = loop) =>
    animate(0, target, {
      ...toTransition(params),
      ...loopOptions(repeat, 1.2),
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString('pt-BR')
      },
    })
  useEffect(() => {
    // Poster: show the final value until playback starts.
    parked.current = !playing
    controls.current = start(!parked.current && loop)
    if (parked.current) controls.current.complete()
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
  return (
    <div className="flex flex-col items-center gap-1">
      <span ref={ref} className="text-4xl font-semibold tracking-tight text-fg tabular-nums">
        0
      </span>
      <span className="inscription text-fg-subtle">Pedidos entregues</span>
    </div>
  )
}

export const counter = defineAnimation({
  id: 'number-counter',
  name: 'Contagem crescente',
  description: 'Anima um número escrevendo direto no DOM, sem renderizar o componente de novo. Algarismos tabulares evitam que a largura fique tremendo.',
  category: 'text',
  tags: ['indicador', 'kpi', 'contador', 'tabular-nums'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 1200, delay: 0, easing: 'emphasized', to: 2048 },
  controls: { to: { type: 'number', label: 'Valor final', min: 10, max: 100000, step: 10 } },
  Demo: Counter,
  code: (p) => `const ref = useRef(null)

useEffect(() => {
  const controls = animate(0, ${p.to}, {
    ...${transitionCode(p)},
    onUpdate: (v) => (ref.current.textContent = Math.round(v).toLocaleString()),
  })
  return () => controls.stop()
}, [])

<span ref={ref} className="tabular-nums">0</span>`,
})

/* ------------------------------------------------------------------ Scroll */

function RevealItem({ index, params, root }: { index: number; params: AnimationDemoProps['params']; root: RefObject<HTMLDivElement | null> }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { root, amount: Number(params.amount), once: false })
  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: Number(params.distance), scale: 0.97 }}
      transition={toTransition(params)}
    >
      <Specimen compact className="w-full">
        {index}
      </Specimen>
    </motion.div>
  )
}

function ScrollReveal({ params }: AnimationDemoProps) {
  const root = useRef<HTMLDivElement>(null)
  return (
    <div className="flex flex-col items-center gap-2">
      <div ref={root} className="h-64 w-64 max-w-full overflow-y-auto rounded-xl border border-border bg-background-subtle p-3" tabIndex={0} aria-label="Área de demonstração com rolagem">
        <p className="mb-24 text-center text-xs text-fg-subtle">Role dentro desta caixa ↓</p>
        <div className="flex flex-col gap-3 pb-6">
          {Array.from({ length: 8 }, (_, i) => (
            <RevealItem key={i} index={i} params={params} root={root} />
          ))}
        </div>
      </div>
    </div>
  )
}

export const scrollReveal = defineAnimation({
  id: 'scroll-reveal',
  name: 'Revelar ao rolar',
  description: 'Os itens se animam quando uma parte definida deles entra na área visível (useInView). Role a caixa para testar.',
  category: 'scroll',
  tags: ['in-view', 'intersection observer', 'revelar', 'página de apresentação'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'scroll',
  supportsSpring: true,
  defaults: { duration: 500, delay: 0, easing: 'emphasized', distance: 24, amount: 0.4, bounce: 0.2 },
  controls: {
    distance: { type: 'number', label: 'Distância', min: 0, max: 64, unit: 'px' },
    amount: { type: 'number', label: 'Parte visível', min: 0.05, max: 1, step: 0.05, description: 'Quanto do item precisa aparecer para a animação começar.' },
  },
  Demo: ScrollReveal,
  code: (p) => `const ref = useRef(null)
const inView = useInView(ref, { amount: ${p.amount}, once: true })

<motion.div
  ref={ref}
  initial={false}
  animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: ${p.distance} }}
  transition={${transitionCode(p)}}
/>`,
})

function ScrollProgress({ params }: AnimationDemoProps) {
  const container = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ container })
  const smooth = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })
  const width = useTransform(params.smooth ? smooth : scrollYProgress, [0, 1], ['0%', '100%'])
  const [pct, setPct] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setPct(Math.round(v * 100)))
  return (
    <div className="relative w-72 max-w-full overflow-hidden rounded-xl border border-border bg-surface">
      <div className="h-1 bg-muted">
        <motion.div className="h-full bg-primary-emphasis" style={{ width }} />
      </div>
      <div ref={container} tabIndex={0} aria-label="Artigo com rolagem" className="h-56 overflow-y-auto p-4">
        <p className="mb-3 text-sm font-medium text-fg">Progresso da leitura · {pct}%</p>
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} className="mb-2.5 block h-2 rounded-full bg-muted" style={{ width: `${60 + ((i * 37) % 40)}%` }} />
        ))}
      </div>
    </div>
  )
}

export const scrollProgress = defineAnimation({
  id: 'scroll-progress',
  name: 'Progresso da rolagem',
  description: 'Uma barra acompanha a posição da rolagem com useScroll. A suavização por mola, opcional, tira os trancos da roda do mouse.',
  category: 'scroll',
  tags: ['useScroll', 'leitura', 'progresso', 'ligado à rolagem'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'scroll',
  defaults: { duration: 0, delay: 0, easing: 'linear', smooth: true },
  settings: [],
  controls: { smooth: { type: 'boolean', label: 'Suavizar com mola' } },
  Demo: ScrollProgress,
  code: (p) => `const { scrollYProgress } = useScroll()${p.smooth ? `\nconst progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })` : ''}

<motion.div
  className="fixed inset-x-0 top-0 h-1 origin-left bg-primary"
  style={{ scaleX: ${p.smooth ? 'progress' : 'scrollYProgress'} }}
/>`,
})

