import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { defineAnimation } from '../../define'
import { cssAnimation, toTransition, transitionCode } from '../runtime'
import type { AnimationDemoProps } from '../../types'

/*
 * Expressive motion — text effects, 3D cards, spotlight and morphing icons.
 * Native React + Motion.
 */

const ADDED = '2026-11-15T15:00:00Z'

/* ----------------------------------------------------------- Text scramble */

const charsets: Record<string, string> = {
  glyphs: '!<>-_\\/[]{}=+*^?#ΘΔΣΩ',
  binary: '01',
  letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
}

function TextScramble({ params, playing, iteration, loop }: AnimationDemoProps) {
  const text = String(params.text)
  const pool = charsets[String(params.charset)] ?? charsets.glyphs
  const [shown, setShown] = useState(text)

  useEffect(() => {
    if (!playing) {
      setShown(text) // poster: the final text
      return
    }
    let frame = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    const run = () => {
      const start = performance.now() + params.delay
      const tick = (now: number) => {
        const progress = Math.max(0, (now - start) / Math.max(1, params.duration))
        setShown(
          text
            .split('')
            .map((ch, i) => (ch === ' ' || progress >= (i + 1) / text.length ? ch : pool[Math.floor(Math.random() * pool.length)]))
            .join(''),
        )
        if (progress < 1) frame = requestAnimationFrame(tick)
        else if (loop) timer = setTimeout(run, 1400)
      }
      frame = requestAnimationFrame(tick)
    }
    run()
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [playing, iteration, loop, text, pool, params.duration, params.delay])

  return (
    <p className="font-mono text-2xl font-semibold tracking-tight text-fg" aria-label={text}>
      <span aria-hidden>{shown}</span>
    </p>
  )
}

export const textScramble = defineAnimation({
  id: 'text-scramble',
  name: 'Texto embaralhado',
  description: 'Os caracteres passam por símbolos aleatórios e se fixam da esquerda para a direita. Um efeito de decifrar para títulos e revelações.',
  category: 'text',
  tags: ['decifrar', 'glitch', 'título', 'revelar'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 1100, delay: 0, easing: 'linear', text: 'Decifrando o THOTH', charset: 'glyphs' },
  settings: ['duration'],
  controls: {
    text: { type: 'text', label: 'Texto' },
    charset: {
      type: 'segmented',
      label: 'Caracteres',
      options: [
        { value: 'glyphs', label: 'Símbolos' },
        { value: 'binary', label: 'Binário' },
        { value: 'letters', label: 'Letras' },
      ],
    },
  },
  Demo: TextScramble,
  code: (p) => `const text = ${JSON.stringify(String(p.text))}
const pool = ${JSON.stringify(charsets[String(p.charset)] ?? charsets.glyphs)}

function useScramble(text: string, duration = ${p.duration}) {
  const [shown, setShown] = useState(text)
  useEffect(() => {
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const progress = (now - start) / duration
      setShown(text.split('').map((ch, i) =>
        ch === ' ' || progress >= (i + 1) / text.length ? ch : pool[Math.floor(Math.random() * pool.length)],
      ).join(''))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [text, duration])
  return shown
}

// O texto real continua sendo o nome acessível; o embaralhamento é só decorativo.
<p aria-label={text}><span aria-hidden>{useScramble(text)}</span></p>`,
})

/* ----------------------------------------------------------- Text shimmer */

function TextShimmer({ params, playing, loop }: AnimationDemoProps) {
  const spread = Number(params.spread)
  return (
    <>
      <style>{`@keyframes thoth-text-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }`}</style>
      <p
        className="text-2xl font-semibold tracking-tight"
        style={{
          backgroundImage: `linear-gradient(90deg, var(--color-fg-subtle) 0%, var(--color-fg-subtle) ${50 - spread / 2}%, var(--color-fg) 50%, var(--color-fg-subtle) ${50 + spread / 2}%, var(--color-fg-subtle) 100%)`,
          backgroundSize: '250% 100%',
          backgroundPosition: '100% 0',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          ...cssAnimation('thoth-text-shimmer', params, loop, playing),
        }}
      >
        {String(params.text)}
      </p>
    </>
  )
}

export const textShimmer = defineAnimation({
  id: 'text-shimmer',
  name: 'Brilho no texto',
  description: 'Uma faixa de luz passa sobre um texto apagado. Um aviso discreto de “trabalhando nisso” para respostas de IA, sincronização e tarefas longas.',
  category: 'text',
  tags: ['carregamento', 'ia', 'degradê', 'background-clip'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 2000, delay: 0, easing: 'linear', text: 'Pensando no seu layout…', spread: 24 },
  settings: ['duration', 'delay'],
  continuous: true,
  controls: {
    text: { type: 'text', label: 'Texto' },
    spread: { type: 'number', label: 'Largura do brilho', min: 6, max: 60, unit: '%' },
  },
  Demo: TextShimmer,
  html: (p) => `<p class="text-shimmer" style="margin: 0; font-size: 20px; font-weight: 500">${String(p.text).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`,
  code: (p) => `@keyframes text-shimmer {
  from { background-position: 100% 0; }
  to   { background-position: 0% 0; }
}

.text-shimmer {
  background-image: linear-gradient(90deg,
    var(--color-fg-subtle) ${50 - Number(p.spread) / 2}%, var(--color-fg) 50%, var(--color-fg-subtle) ${50 + Number(p.spread) / 2}%);
  background-size: 250% 100%;
  background-clip: text;
  color: transparent;
  animation: text-shimmer ${p.duration}ms linear ${p.delay}ms infinite;
}

@media (prefers-reduced-motion: reduce) {
  .text-shimmer { animation: none; color: var(--color-fg-muted); }
}`,
})

/* ------------------------------------------------------------- Flip words */

function FlipWords({ params, playing, iteration }: AnimationDemoProps) {
  const words = String(params.words)
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean)
  const [index, setIndex] = useState(0)
  useEffect(() => setIndex(0), [iteration, params.words])
  useEffect(() => {
    if (!playing || words.length < 2) return
    const t = setInterval(() => setIndex((i) => (i + 1) % words.length), Number(params.interval))
    return () => clearInterval(t)
  }, [playing, words.length, params.interval])

  const word = words[index] ?? ''
  return (
    <p className="text-2xl font-semibold tracking-tight text-fg" aria-live="off">
      Interfaces{' '}
      <span className="relative inline-block align-bottom [perspective:600px]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={word + index}
            initial={{ rotateX: 90, opacity: 0, y: '30%' }}
            animate={{ rotateX: 0, opacity: 1, y: '0%' }}
            exit={{ rotateX: -90, opacity: 0, y: '-30%' }}
            transition={toTransition({ ...params, delay: 0 })}
            className="inline-block text-primary-emphasis [backface-visibility:hidden] [transform-origin:50%_50%_-0.5em]"
          >
            {word}
          </motion.span>
        </AnimatePresence>
      </span>{' '}
      de verdade
    </p>
  )
}

export const flipWords = defineAnimation({
  id: 'flip-words',
  name: 'Palavras que giram em 3D',
  description: 'Uma palavra da frase gira em 3D e passa por uma lista. Títulos de destaque que dizem várias coisas sem precisar de carrossel.',
  category: 'text',
  tags: ['destaque', 'título', 'girar', '3d', 'perspectiva'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  supportsSpring: true,
  defaults: { duration: 500, delay: 0, easing: 'emphasized', interval: 1800, words: 'mais rápidas, acessíveis, mais calmas, bonitas', bounce: 0.25 },
  settings: ['duration', 'easing'],
  continuous: true,
  controls: {
    words: { type: 'text', label: 'Palavras (separadas por vírgula)' },
    interval: { type: 'number', label: 'Tempo de cada palavra', min: 800, max: 4000, step: 100, unit: 'ms' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  Demo: FlipWords,
  code: (p) => `const words = ${JSON.stringify(String(p.words).split(',').map((w) => w.trim()))}
const [i, setI] = useState(0)
useEffect(() => {
  const t = setInterval(() => setI((n) => (n + 1) % words.length), ${p.interval})
  return () => clearInterval(t)
}, [])

<p>
  Interfaces{' '}
  <span className="inline-block [perspective:600px]">
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={words[i]}
        initial={{ rotateX: 90, opacity: 0, y: '30%' }}
        animate={{ rotateX: 0, opacity: 1, y: '0%' }}
        exit={{ rotateX: -90, opacity: 0, y: '-30%' }}
        transition={${transitionCode({ ...p, delay: 0 })}}
        className="inline-block [backface-visibility:hidden]"
      >
        {words[i]}
      </motion.span>
    </AnimatePresence>
  </span>{' '}
  de verdade
</p>`,
})

/* ---------------------------------------------------------------- Tilt 3D */

function Tilt({ params }: AnimationDemoProps) {
  const max = Number(params.max)
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const spring = { stiffness: 220, damping: 20, mass: 0.5 }
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring)
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring)
  const glareX = useTransform(px, [0, 1], ['0%', '100%'])
  const glareY = useTransform(py, [0, 1], ['0%', '100%'])
  const glare = useTransform([glareX, glareY], ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgb(255 255 255 / ${Number(params.glare)}), transparent 55%)`)

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }
  return (
    <div className="p-8 [perspective:900px]">
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={() => {
          px.set(0.5)
          py.set(0.5)
        }}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative flex h-44 w-64 flex-col justify-between overflow-hidden rounded-2xl border border-border-strong bg-surface-elevated p-5 shadow-xl"
      >
        <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">THOTH · Pro</span>
        <span style={{ transform: 'translateZ(40px)' }} className="text-xl font-semibold tracking-tight text-fg">
          Incline com o mouse
        </span>
        <span className="font-mono text-xs text-fg-muted">•••• 4242</span>
        <motion.span aria-hidden style={{ background: glare }} className="pointer-events-none absolute inset-0" />
      </motion.div>
    </div>
  )
}

export const tilt = defineAnimation({
  id: 'tilt-3d',
  name: 'Cartão inclinável em 3D',
  description: 'O cartão se inclina na direção do cursor, com efeito de mola e um reflexo que acompanha o movimento; as camadas internas flutuam com translateZ. Só funciona com mouse: em telas de toque, o cartão fica reto.',
  category: 'depth',
  tags: ['3d', 'perspectiva', 'cartão', 'reflexo', 'paralaxe'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring', max: 12, glare: 0.18 },
  controls: {
    max: { type: 'number', label: 'Inclinação máxima', min: 2, max: 25, unit: '°' },
    glare: { type: 'number', label: 'Reflexo', min: 0, max: 0.5, step: 0.02 },
  },
  Demo: Tilt,
  code: (p) => `const px = useMotionValue(0.5)
const py = useMotionValue(0.5)
const rotateX = useSpring(useTransform(py, [0, 1], [${p.max}, -${p.max}]), { stiffness: 220, damping: 20 })
const rotateY = useSpring(useTransform(px, [0, 1], [-${p.max}, ${p.max}]), { stiffness: 220, damping: 20 })
// Reflexo: um brilho que acompanha o cursor (opacidade ${p.glare}).
const glare = useTransform([px, py], ([x, y]: number[]) =>
  \`radial-gradient(circle at ${'${x * 100}'}% ${'${y * 100}'}%, rgb(255 255 255 / ${p.glare}), transparent 55%)\`,
)

<div style={{ perspective: 900 }}>
  <motion.div
    style={{ rotateX, rotateY, transformStyle: 'preserve-3d', position: 'relative' }}
    onPointerMove={(e) => {
      const r = e.currentTarget.getBoundingClientRect()
      px.set((e.clientX - r.left) / r.width)
      py.set((e.clientY - r.top) / r.height)
    }}
    onPointerLeave={() => { px.set(0.5); py.set(0.5) }}
  >
    <h3 style={{ transform: 'translateZ(40px)' }}>Incline com o mouse</h3>
    <motion.span aria-hidden style={{ background: glare, position: 'absolute', inset: 0, borderRadius: 'inherit', pointerEvents: 'none' }} />
  </motion.div>
</div>`,
})

/* -------------------------------------------------------------- Flip card */

function FlipCard({ params }: AnimationDemoProps) {
  const [flipped, setFlipped] = useState(false)
  const face = 'absolute inset-0 flex flex-col justify-between rounded-2xl border border-border-strong p-5 [backface-visibility:hidden]'
  return (
    <div className="p-6 [perspective:1000px]">
      <motion.button
        type="button"
        aria-pressed={flipped}
        onClick={() => setFlipped((f) => !f)}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={toTransition(params)}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative h-44 w-64 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        {/* Only the face on show is read, so the name is always the visible text. */}
        <span aria-hidden={flipped} className={`${face} bg-surface-elevated shadow-lg`}>
          <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Plano</span>
          <span className="text-2xl font-semibold tracking-tight text-fg">Studio</span>
          <span className="text-xs text-fg-muted">Clique para ver o que está incluído</span>
        </span>
        <span aria-hidden={!flipped} className={`${face} bg-primary text-primary-fg shadow-lg [transform:rotateY(180deg)]`}>
          <span className="font-mono text-2xs tracking-inscription uppercase opacity-80">Incluído</span>
          <span className="flex flex-col gap-1 text-sm">
            <span>Projetos ilimitados</span>
            <span>10 usuários · SSO</span>
            <span>Suporte prioritário</span>
          </span>
          <span className="text-xs opacity-80">Clique para voltar à frente</span>
        </span>
      </motion.button>
    </div>
  )
}

export const flipCard = defineAnimation({
  id: 'flip-card',
  name: 'Cartão que vira',
  description: 'O cartão vira ao clicar e mostra o verso. As duas faces são conteúdo real, e o botão informa o estado com aria-pressed.',
  category: 'depth',
  tags: ['3d', 'girar', 'cartão', 'revelar', 'alternar'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 700, delay: 0, easing: 'spring', bounce: 0.2 },
  controls: {
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  Demo: FlipCard,
  code: (p) => `const [flipped, setFlipped] = useState(false)

<div style={{ perspective: 1000 }}>
  <motion.button
    aria-pressed={flipped}
    onClick={() => setFlipped(!flipped)}
    animate={{ rotateY: flipped ? 180 : 0 }}
    transition={${transitionCode(p)}}
    style={{ transformStyle: 'preserve-3d' }}
    className="relative h-44 w-64"
  >
    <span className="absolute inset-0 [backface-visibility:hidden]">Frente</span>
    <span className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">Verso</span>
  </motion.button>
</div>`,
})

/* -------------------------------------------------------------- Spotlight */

function Spotlight({ params }: AnimationDemoProps) {
  const ref = useRef<HTMLDivElement>(null)
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`)
  }
  const style = {
    '--size': `${params.size}px`,
    '--glow': `color-mix(in oklab, var(--color-primary) ${params.intensity}%, transparent)`,
  } as CSSProperties
  return (
    <div className="grid grid-cols-2 gap-3 p-4">
      {['Prévias automáticas', 'Funções na nuvem', 'Análises', 'Registro de auditoria'].map((title) => (
        <div
          key={title}
          ref={title === 'Prévias automáticas' ? ref : undefined}
          onPointerMove={onMove}
          style={style}
          className="group relative h-24 w-40 overflow-hidden rounded-xl border border-border-strong bg-surface-elevated p-3"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: 'radial-gradient(var(--size) circle at var(--x, 50%) var(--y, 50%), var(--glow), transparent 70%)' }}
          />
          <span className="relative text-sm font-medium text-fg">{title}</span>
        </div>
      ))}
    </div>
  )
}

export const spotlight = defineAnimation({
  id: 'spotlight',
  name: 'Holofote que segue o cursor',
  description: 'Um brilho suave segue o cursor dentro de cada cartão. Variáveis CSS são atualizadas no pointermove, sem renderizar o componente a cada quadro.',
  category: 'hover',
  tags: ['brilho', 'cursor', 'grade de cartões', 'variáveis css'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'hover',
  defaults: { duration: 300, delay: 0, easing: 'standard', size: 220, intensity: 28 },
  settings: ['duration'],
  controls: {
    size: { type: 'number', label: 'Tamanho do brilho', min: 80, max: 400, step: 10, unit: 'px' },
    intensity: { type: 'number', label: 'Intensidade', min: 5, max: 60, unit: '%' },
  },
  Demo: Spotlight,
  code: (p) => `function onMove(e: React.PointerEvent<HTMLDivElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--x', \`\${e.clientX - r.left}px\`)
  e.currentTarget.style.setProperty('--y', \`\${e.clientY - r.top}px\`)
}

<div onPointerMove={onMove} className="group relative overflow-hidden rounded-xl border">
  <span
    aria-hidden
    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-${p.duration} group-hover:opacity-100"
    style={{ background: 'radial-gradient(${p.size}px circle at var(--x) var(--y), color-mix(in oklab, var(--color-primary) ${p.intensity}%, transparent), transparent 70%)' }}
  />
  …
</div>`,
})

/* ------------------------------------------------------------- Morph icon */

function MorphMenu({ params }: AnimationDemoProps) {
  const [open, setOpen] = useState(false)
  const t = toTransition(params)
  const line = 'absolute left-1/2 block h-0.5 w-6 -translate-x-1/2 rounded-full bg-fg'
  return (
    <div className="flex flex-col items-center gap-4 p-8">
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? 'Fechar menu' : 'Abrir menu'}
        onClick={() => setOpen((o) => !o)}
        className="relative grid size-14 place-items-center rounded-xl border border-border-strong bg-surface-elevated shadow-sm focus-visible:outline-2 focus-visible:outline-ring"
      >
        <motion.span aria-hidden className={line} style={{ top: 19 }} animate={open ? { top: 27, rotate: 45 } : { top: 19, rotate: 0 }} transition={t} />
        <motion.span aria-hidden className={line} style={{ top: 27 }} animate={{ opacity: open ? 0 : 1, scaleX: open ? 0.2 : 1 }} transition={t} />
        <motion.span aria-hidden className={line} style={{ top: 35 }} animate={open ? { top: 27, rotate: -45 } : { top: 35, rotate: 0 }} transition={t} />
      </button>
      <span className="font-mono text-xs text-fg-subtle">{open ? 'aria-expanded="true"' : 'aria-expanded="false"'}</span>
    </div>
  )
}

export const morphMenu = defineAnimation({
  id: 'morph-menu',
  name: 'Ícone de menu que vira X',
  description: 'As três linhas do menu se dobram e formam um X, em vez de trocar de ícone. A mudança de estado fica visível e o rótulo acompanha.',
  category: 'micro',
  tags: ['hambúrguer', 'ícone', 'transformação', 'alternar', 'aria-expanded'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 380, delay: 0, easing: 'spring', bounce: 0.3 },
  controls: {
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  Demo: MorphMenu,
  code: (p) => `const t = ${transitionCode(p)}

<button aria-expanded={open} aria-label={open ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOpen(!open)} className="relative size-14">
  <motion.span className="line" animate={open ? { top: 27, rotate: 45 } : { top: 19, rotate: 0 }} transition={t} />
  <motion.span className="line" animate={{ opacity: open ? 0 : 1, scaleX: open ? 0.2 : 1 }} transition={t} />
  <motion.span className="line" animate={open ? { top: 27, rotate: -45 } : { top: 35, rotate: 0 }} transition={t} />
</button>`,
})
