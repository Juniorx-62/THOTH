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
    <div key={iteration} className="flex items-center gap-2" role="status" aria-label="Loading">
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
  name: 'Dots Wave',
  description: 'Five dots rise in sequence. Pure CSS keyframes — the offset delay creates the travelling wave.',
  category: 'loading',
  tags: ['loader', 'css', 'keyframes', 'indeterminate'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 1000, delay: 0, easing: 'in-out', stagger: 110, height: 10 },
  controls: {
    stagger: { type: 'number', label: 'Offset per dot', min: 0, max: 300, step: 10, unit: 'ms' },
    height: { type: 'number', label: 'Height', min: 2, max: 24, unit: 'px' },
  },
  Demo: OrbitDots,
  code: (p) => `@keyframes wave {
  0%, 100% { transform: translateY(0); opacity: .4; }
  50% { transform: translateY(-${p.height}px); opacity: 1; }
}
.dot { animation: wave ${p.duration}ms ${cssEasing(p.easing)} infinite both; }
.dot:nth-child(2) { animation-delay: ${Number(p.stagger)}ms; }
.dot:nth-child(3) { animation-delay: ${Number(p.stagger) * 2}ms; }
.dot:nth-child(4) { animation-delay: ${Number(p.stagger) * 3}ms; }
.dot:nth-child(5) { animation-delay: ${Number(p.stagger) * 4}ms; }`,
})

function Shimmer({ params, playing, iteration }: AnimationDemoProps) {
  const style = {
    backgroundImage:
      'linear-gradient(90deg, var(--color-muted) 0%, color-mix(in oklab, var(--color-muted) 40%, var(--color-surface-overlay)) 50%, var(--color-muted) 100%)',
    backgroundSize: '200% 100%',
    ...cssAnimation('thoth-shimmer', params, true, playing),
  }
  return (
    <div key={iteration} className="flex w-64 max-w-full flex-col gap-3 rounded-xl border border-border bg-surface p-4" role="status" aria-label="Loading">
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
  name: 'Skeleton Shimmer',
  description: 'A highlight band sweeps across placeholders. Linear easing keeps the sweep even; ~1.4–1.8s feels calm.',
  category: 'loading',
  tags: ['skeleton', 'placeholder', 'gradient', 'css'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 1600, delay: 0, easing: 'linear' },
  Demo: Shimmer,
  code: (p) => `@keyframes shimmer {
  from { background-position: 150% 0; }
  to { background-position: -50% 0; }
}
.skeleton {
  background: linear-gradient(90deg, var(--color-muted) 0%, var(--color-surface-overlay) 50%, var(--color-muted) 100%);
  background-size: 200% 100%;
  animation: shimmer ${p.duration}ms ${cssEasing(p.easing)} infinite;
}`,
})

function StylusLoader({ params, playing, iteration }: AnimationDemoProps) {
  return (
    <div key={iteration} role="status" aria-label="Loading" className="grid place-items-center">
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
  name: 'Stylus Loader',
  description: 'THOTH’s brand loader: the stylus is written across the lunar disc from its root, then holds before repeating.',
  category: 'loading',
  tags: ['brand', 'logo', 'svg', 'loader'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 1400, delay: 0, easing: 'emphasized' },
  Demo: StylusLoader,
  code: (p) => `@keyframes write {
  0% { transform: scaleX(0); opacity: 0; }
  35% { opacity: 1; }
  60%, 100% { transform: scaleX(1); opacity: 1; }
}
.stylus {
  transform-origin: 23.5px 14px; /* the stylus root, in symbol units */
  animation: write ${p.duration}ms ${cssEasing(p.easing)} infinite;
}`,
})

/* ---------------------------------------------------------- Page transitions */

const pages = [
  { id: 'overview', title: 'Overview', lines: [80, 64, 72] },
  { id: 'tokens', title: 'Tokens', lines: [56, 88, 40] },
  { id: 'export', title: 'Export', lines: [70, 50, 84] },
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
      <div role="tablist" aria-label="Pages" className="flex gap-1 rounded-lg border border-border bg-background-subtle p-0.5">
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
  name: 'Directional Page Slide',
  description: 'New view enters from the side it was chosen from; the old one leaves the opposite way. Spatial continuity for tabs and steps.',
  category: 'page',
  tags: ['route', 'tabs', 'wizard', 'AnimatePresence', 'custom'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 380, delay: 0, easing: 'spring', distance: 40, bounce: 0 },
  controls: {
    distance: { type: 'number', label: 'Travel', min: 0, max: 120, unit: 'px' },
    bounce: { type: 'number', label: 'Spring bounce', min: 0, max: 0.6, step: 0.05 },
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
  const items = ['Colors', 'Type', 'Space']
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
                  Close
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
  name: 'Shared Element Expand',
  description: 'A card morphs into its detail view with layoutId — the element itself carries the user between states.',
  category: 'page',
  tags: ['layoutId', 'morph', 'expand', 'detail'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 450, delay: 0, easing: 'spring', bounce: 0.15 },
  controls: { bounce: { type: 'number', label: 'Spring bounce', min: 0, max: 0.6, step: 0.05 } },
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
  name: 'Word Reveal',
  description: 'Words rise out of a blur in sequence. The full sentence is exposed to screen readers via aria-label.',
  category: 'text',
  tags: ['headline', 'stagger', 'blur', 'typography'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 500, delay: 0, easing: 'emphasized', stagger: 70, text: 'Knowledge, creativity and engineering.' },
  controls: {
    text: { type: 'text', label: 'Text' },
    stagger: { type: 'number', label: 'Per word', min: 0, max: 250, step: 5, unit: 'ms' },
  },
  Demo: WordReveal,
  code: (p) => `const words = text.split(' ')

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
      <span aria-hidden className="ml-0.5 inline-block h-5 w-2 translate-y-0.5 animate-pulse bg-primary-emphasis" />
    </p>
  )
}

export const typewriter = defineAnimation({
  id: 'typewriter',
  name: 'Typewriter',
  description: 'Characters appear at a fixed cadence with a blinking caret. Driven by timers — duration is per character.',
  category: 'text',
  tags: ['terminal', 'typing', 'caret', 'mono'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 0, delay: 200, easing: 'linear', speed: 45, text: 'bun create thoth-lab' },
  controls: {
    text: { type: 'text', label: 'Text' },
    speed: { type: 'number', label: 'Per character', min: 10, max: 200, step: 5, unit: 'ms' },
  },
  Demo: Typewriter,
  code: (p) => `const [count, setCount] = useState(0)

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

function Counter({ params, playing, iteration }: AnimationDemoProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const target = Number(params.to)
  const controls = useRef<ReturnType<typeof animate> | null>(null)
  const parked = useRef(false)
  const start = () =>
    animate(0, target, {
      ...toTransition(params),
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString('en')
      },
    })
  useEffect(() => {
    controls.current = start()
    // Poster: show the final value until playback starts.
    parked.current = !playing
    if (parked.current) controls.current.complete()
    return () => controls.current?.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iteration, JSON.stringify(params)])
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
      <span className="inscription text-fg-subtle">Components viewed</span>
    </div>
  )
}

export const counter = defineAnimation({
  id: 'number-counter',
  name: 'Number Count-up',
  description: 'Animates a number by writing to the DOM directly (no re-renders). Tabular numerals stop the width from jittering.',
  category: 'text',
  tags: ['stat', 'kpi', 'counter', 'tabular-nums'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 1200, delay: 0, easing: 'emphasized', to: 2048 },
  controls: { to: { type: 'number', label: 'Target', min: 10, max: 100000, step: 10 } },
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
      <div ref={root} className="h-64 w-64 max-w-full overflow-y-auto rounded-xl border border-border bg-background-subtle p-3" tabIndex={0} aria-label="Scrollable demo area">
        <p className="mb-24 text-center text-xs text-fg-subtle">Scroll inside this box ↓</p>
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
  name: 'Reveal on Scroll',
  description: 'Items animate when a set fraction enters the viewport (useInView). Scroll the box to try it.',
  category: 'scroll',
  tags: ['in-view', 'intersection observer', 'reveal', 'landing'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'scroll',
  supportsSpring: true,
  defaults: { duration: 500, delay: 0, easing: 'emphasized', distance: 24, amount: 0.4, bounce: 0.2 },
  controls: {
    distance: { type: 'number', label: 'Distance', min: 0, max: 64, unit: 'px' },
    amount: { type: 'number', label: 'Visible amount', min: 0.05, max: 1, step: 0.05, description: 'Fraction visible before it triggers' },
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
      <div ref={container} tabIndex={0} aria-label="Scrollable article" className="h-56 overflow-y-auto p-4">
        <p className="mb-3 text-sm font-medium text-fg">Reading progress · {pct}%</p>
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} className="mb-2.5 block h-2 rounded-full bg-muted" style={{ width: `${60 + ((i * 37) % 40)}%` }} />
        ))}
      </div>
    </div>
  )
}

export const scrollProgress = defineAnimation({
  id: 'scroll-progress',
  name: 'Scroll Progress',
  description: 'A bar tracks scroll position through useScroll; optional spring smoothing removes wheel jitter.',
  category: 'scroll',
  tags: ['useScroll', 'reading', 'progress', 'scroll-linked'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'scroll',
  defaults: { duration: 0, delay: 0, easing: 'linear', smooth: true },
  controls: { smooth: { type: 'boolean', label: 'Spring smoothing' } },
  Demo: ScrollProgress,
  code: (p) => `const { scrollYProgress } = useScroll()${p.smooth ? `\nconst progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })` : ''}

<motion.div
  className="fixed inset-x-0 top-0 h-1 origin-left bg-primary"
  style={{ scaleX: ${p.smooth ? 'progress' : 'scrollYProgress'} }}
/>`,
})

