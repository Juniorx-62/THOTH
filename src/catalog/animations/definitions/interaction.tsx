import { useState, type PointerEvent } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Copy01Icon, FavouriteIcon, Notification01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { defineAnimation } from '../../define'
import { cssEasing, toTransition, transitionCode } from '../runtime'
import { Specimen } from '../specimen'
import type { AnimationDemoProps } from '../../types'

const ADDED = '2026-11-14T12:30:00Z'

/* ------------------------------------------------------------------- Hover */

function HoverLift({ params }: AnimationDemoProps) {
  return (
    <motion.div
      whileHover={{ y: -Number(params.lift), scale: Number(params.scale) }}
      transition={toTransition({ ...params, delay: 0 })}
      className="rounded-xl transition-shadow duration-300 hover:shadow-xl"
    >
      <Specimen />
    </motion.div>
  )
}

export const hoverLift = defineAnimation({
  id: 'hover-lift',
  name: 'Elevar ao passar o mouse',
  description: 'Levanta o cartão alguns pixels e aprofunda a sombra. Mostra que a superfície inteira é clicável.',
  category: 'hover',
  tags: ['cartão', 'elevação', 'whileHover'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  supportsSpring: true,
  defaults: { duration: 300, delay: 0, easing: 'spring', lift: 4, scale: 1.01, bounce: 0.3 },
  controls: {
    lift: { type: 'number', label: 'Elevação', min: 0, max: 16, unit: 'px' },
    scale: { type: 'number', label: 'Escala', min: 1, max: 1.1, step: 0.005 },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  Demo: HoverLift,
  code: (p) => `<motion.div
  whileHover={{ y: -${p.lift}, scale: ${p.scale} }}
  transition={${transitionCode({ ...p, delay: 0 })}}
  className="hover:shadow-xl transition-shadow"
/>`,
})

function Magnetic({ params }: AnimationDemoProps) {
  const strength = Number(params.strength)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const spring = { stiffness: 260, damping: 18, mass: 0.6 }
  const sx = useSpring(x, spring)
  const sy = useSpring(y, spring)
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  return (
    <div className="grid place-items-center p-10">
      <motion.button
        type="button"
        style={{ x: sx, y: sy }}
        onPointerMove={onMove}
        onPointerLeave={() => {
          x.set(0)
          y.set(0)
        }}
        className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-fg shadow-md"
      >
        Passe o mouse perto
      </motion.button>
    </div>
  )
}

export const magnetic = defineAnimation({
  id: 'magnetic-button',
  name: 'Botão magnético',
  description: 'O botão se inclina na direção do cursor, como se fosse puxado por uma mola. Use com moderação: em uma ação de destaque, não em todos os controles.',
  category: 'hover',
  tags: ['ponteiro', 'mola', 'cursor', 'useSpring'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring', strength: 0.3 },
  controls: { strength: { type: 'number', label: 'Força de atração', min: 0, max: 0.8, step: 0.05 } },
  Demo: Magnetic,
  code: (p) => `const x = useMotionValue(0)
const y = useMotionValue(0)
const sx = useSpring(x, { stiffness: 260, damping: 18 })
const sy = useSpring(y, { stiffness: 260, damping: 18 })

<motion.button
  style={{ x: sx, y: sy }}
  onPointerMove={(e) => {
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * ${p.strength})
    y.set((e.clientY - (r.top + r.height / 2)) * ${p.strength})
  }}
  onPointerLeave={() => { x.set(0); y.set(0) }}
/>`,
})

function Underline({ params }: AnimationDemoProps) {
  const origin = String(params.origin)
  return (
    <div className="flex gap-8 text-md">
      {['Componentes', 'Animações', 'Tokens'].map((l) => (
        <a
          key={l}
          href="#"
          onClick={(e) => e.preventDefault()}
          className="group relative pb-1 font-medium text-fg"
        >
          {l}
          <span
            className="absolute inset-x-0 bottom-0 h-0.5 scale-x-0 rounded-full bg-primary-emphasis group-hover:scale-x-100 group-focus-visible:scale-x-100"
            style={{
              transformOrigin: origin,
              transition: `transform ${params.duration}ms ${cssEasing(params.easing)} ${params.delay}ms`,
            }}
          />
        </a>
      ))}
    </div>
  )
}

export const underline = defineAnimation({
  id: 'underline-grow',
  name: 'Sublinhado que cresce',
  description: 'Sublinhado de link feito só com CSS, desenhado com scaleX a partir do ponto escolhido. Também aparece com o foco do teclado.',
  category: 'hover',
  tags: ['link', 'css', 'navegação', 'foco'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'hover',
  defaults: { duration: 280, delay: 0, easing: 'emphasized', origin: 'left' },
  controls: { origin: { type: 'segmented', label: 'Ponto de partida', options: [{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }] } },
  Demo: Underline,
  html: () => `<a class="link" href="#" style="color: inherit; text-decoration: none; padding-bottom: 3px">Ver todos os projetos</a>`,
  code: (p) => `.link { position: relative; }
.link::after {
  content: '';
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  height: 2px;
  background: var(--color-primary-emphasis);
  transform: scaleX(0);
  transform-origin: ${p.origin};
  transition: transform ${p.duration}ms ${cssEasing(p.easing)}${p.delay ? ` ${p.delay}ms` : ''};
}
.link:hover::after,
.link:focus-visible::after { transform: scaleX(1); }
@media (prefers-reduced-motion: reduce) { .link::after { transition: none; } }`,
})

/* ------------------------------------------------------------------- Click */

function PressScale({ params }: AnimationDemoProps) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: Number(params.scale) }}
      transition={toTransition({ ...params, delay: 0 })}
      className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-fg shadow-md"
    >
      Pressione e segure
    </motion.button>
  )
}

export const pressScale = defineAnimation({
  id: 'press-scale',
  name: 'Encolher ao pressionar',
  description: 'Resposta tátil imediata ao pressionar. Entre 0,96 e 0,98 parece um botão físico; abaixo disso, parece de brinquedo.',
  category: 'click',
  tags: ['toque', 'botão', 'whileTap', 'resposta'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 150, delay: 0, easing: 'spring', scale: 0.96, bounce: 0.4 },
  settings: ['duration', 'easing'],
  controls: {
    scale: { type: 'number', label: 'Escala ao pressionar', min: 0.8, max: 1, step: 0.01 },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  Demo: PressScale,
  code: (p) => `<motion.button
  whileTap={{ scale: ${p.scale} }}
  transition={${transitionCode({ ...p, delay: 0 })}}
/>`,
})

function Ripple({ params }: AnimationDemoProps) {
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([])
  const add = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const id = Date.now()
    setRipples((rs) => [...rs, { id, x: e.clientX - r.left, y: e.clientY - r.top }])
  }
  return (
    <button
      type="button"
      onPointerDown={add}
      className="relative h-14 w-64 max-w-full overflow-hidden rounded-xl border border-border-strong bg-surface-elevated text-sm font-medium text-fg"
    >
      Clique em qualquer lugar
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            className="pointer-events-none absolute size-4 -translate-1/2 rounded-full bg-primary-emphasis/40"
            style={{ left: r.x, top: r.y }}
            initial={{ scale: 0, opacity: 0.6 }}
            animate={{ scale: Number(params.size), opacity: 0 }}
            transition={toTransition(params)}
            onAnimationComplete={() => setRipples((rs) => rs.filter((x) => x.id !== r.id))}
          />
        ))}
      </AnimatePresence>
    </button>
  )
}

export const ripple = defineAnimation({
  id: 'ripple',
  name: 'Onda a partir do clique',
  description: 'Um anel se expande a partir do ponto exato do clique e mostra à pessoa onde ela tocou.',
  category: 'click',
  tags: ['onda', 'material', 'ponteiro', 'resposta'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 600, delay: 0, easing: 'standard', size: 24 },
  controls: { size: { type: 'number', label: 'Alcance', min: 4, max: 40, unit: '×' } },
  Demo: Ripple,
  code: (p) => `<motion.span
  className="absolute size-4 rounded-full bg-primary/40"
  style={{ left: x, top: y }}
  initial={{ scale: 0, opacity: 0.6 }}
  animate={{ scale: ${p.size}, opacity: 0 }}
  transition={${transitionCode(p)}}
  onAnimationComplete={remove}
/>`,
})

function LikeBurst({ params }: AnimationDemoProps) {
  const [liked, setLiked] = useState(false)
  const [burst, setBurst] = useState(0)
  const n = Number(params.particles)
  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={liked ? 'Descurtir' : 'Curtir'}
      onClick={() => {
        setLiked(!liked)
        if (!liked) setBurst((b) => b + 1)
      }}
      className="relative grid size-16 place-items-center rounded-full border border-border-strong bg-surface-elevated"
    >
      <motion.span key={`h-${burst}-${liked}`} initial={liked ? { scale: 0.4 } : false} animate={{ scale: 1 }} transition={toTransition({ ...params, delay: 0 })}>
        <HugeiconsIcon icon={FavouriteIcon} aria-hidden className={liked ? 'size-7 fill-error text-error' : 'size-7 text-fg-muted'} />
      </motion.span>
      {liked &&
        Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2
          return (
            <motion.span
              key={`${burst}-${i}`}
              className="pointer-events-none absolute size-1.5 rounded-full bg-error"
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{ x: Math.cos(a) * 34, y: Math.sin(a) * 34, opacity: 0, scale: 0.4 }}
              transition={{ duration: params.duration / 1000, ease: [0.16, 1, 0.3, 1] }}
            />
          )
        })}
    </button>
  )
}

export const likeBurst = defineAnimation({
  id: 'like-burst',
  name: 'Explosão de curtida',
  description: 'O ícone salta, passa um pouco do tamanho final e solta partículas ao redor. Uma confirmação festiva para ações simples.',
  category: 'click',
  tags: ['favorito', 'partículas', 'comemoração', 'alternar'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 520, delay: 0, easing: 'spring', particles: 8, bounce: 0.55 },
  settings: ['duration', 'easing'],
  controls: {
    particles: { type: 'number', label: 'Partículas', min: 0, max: 16 },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  Demo: LikeBurst,
  code: (p) => `<motion.span
  key={liked ? 'on' : 'off'}
  initial={{ scale: 0.4 }}
  animate={{ scale: 1 }}
  transition={${transitionCode({ ...p, delay: 0 })}}
>
  <HugeiconsIcon icon={FavouriteIcon} aria-hidden />
</motion.span>
{liked && Array.from({ length: ${p.particles} }, (_, i) => {
  const a = (i / ${p.particles}) * Math.PI * 2
  return (
    <motion.span
      key={i}
      initial={{ x: 0, y: 0, opacity: 1 }}
      animate={{ x: Math.cos(a) * 34, y: Math.sin(a) * 34, opacity: 0 }}
      transition={{ duration: ${p.duration / 1000} }}
    />
  )
})}`,
})

/* -------------------------------------------------------- Microinteractions */

function CheckDraw({ params }: AnimationDemoProps) {
  const [on, setOn] = useState(true)
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      onClick={() => setOn(!on)}
      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-fg hover:bg-muted"
    >
      <span className={`grid size-6 place-items-center rounded-md border transition-colors duration-200 ${on ? 'border-success bg-success' : 'border-border-strong bg-surface'}`}>
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            fill="none"
            stroke="white"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
            transition={toTransition(params)}
          />
        </svg>
      </span>
      Publicar a nova versão
    </button>
  )
}

export const checkDraw = defineAnimation({
  id: 'check-draw',
  name: 'Marca de seleção desenhada',
  description: 'A marca é desenhada com pathLength em vez de simplesmente aparecer: dá para ver a tarefa sendo concluída.',
  category: 'micro',
  tags: ['caixa de seleção', 'svg', 'pathLength', 'tarefa'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 260, delay: 60, easing: 'emphasized' },
  Demo: CheckDraw,
  code: (p) => `<svg viewBox="0 0 24 24">
  <motion.path
    d="M5 12.5l4.5 4.5L19 7.5"
    initial={false}
    animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
    transition={${transitionCode(p)}}
  />
</svg>`,
})

function IconSwap({ params }: AnimationDemoProps) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1400)
      }}
      className="flex items-center gap-2 rounded-lg border border-border-strong bg-surface-elevated px-3 py-2 text-sm text-fg"
    >
      <span className="relative grid size-4 place-items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={copied ? 'check' : 'copy'}
            initial={{ opacity: 0, scale: 0.5, filter: 'blur(3px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.5, filter: 'blur(3px)' }}
            transition={toTransition(params)}
            className="absolute inset-0 grid place-items-center"
          >
            {copied ? <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-4 text-success" /> : <HugeiconsIcon icon={Copy01Icon} aria-hidden className="size-4" />}
          </motion.span>
        </AnimatePresence>
      </span>
      {copied ? 'Copiado' : 'Copiar token'}
    </button>
  )
}

export const iconSwap = defineAnimation({
  id: 'icon-swap',
  name: 'Troca de ícone',
  description: 'Troca um ícone pelo outro com desfoque e mudança de escala. É a confirmação que o THOTH usa em todo botão de copiar.',
  category: 'micro',
  tags: ['copiar', 'AnimatePresence', 'mudança de estado', 'ícone'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 180, delay: 0, easing: 'standard' },
  Demo: IconSwap,
  code: (p) => `<AnimatePresence mode="popLayout" initial={false}>
  <motion.span
    key={copied ? 'check' : 'copy'}
    initial={{ opacity: 0, scale: 0.5, filter: 'blur(3px)' }}
    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
    exit={{ opacity: 0, scale: 0.5, filter: 'blur(3px)' }}
    transition={${transitionCode(p)}}
  >
    <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} aria-hidden />
  </motion.span>
</AnimatePresence>`,
})

function BadgeBump({ params }: AnimationDemoProps) {
  const [count, setCount] = useState(3)
  return (
    <button
      type="button"
      onClick={() => setCount((c) => c + 1)}
      aria-label={`Notificações: ${count}`}
      className="relative grid size-12 place-items-center rounded-xl border border-border-strong bg-surface-elevated text-fg"
    >
      <HugeiconsIcon icon={Notification01Icon} aria-hidden className="size-5" />
      <motion.span
        key={count}
        initial={{ scale: Number(params.scale), y: -2 }}
        animate={{ scale: 1, y: 0 }}
        transition={toTransition({ ...params, delay: 0 })}
        className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-error px-1 font-mono text-2xs font-medium text-white"
      >
        {count}
      </motion.span>
    </button>
  )
}

export const badgeBump = defineAnimation({
  id: 'badge-bump',
  name: 'Salto do contador',
  description: 'A cada mudança, o número ganha uma nova key e volta ao tamanho normal com efeito de mola. Chama a atenção sem empurrar o resto da tela.',
  category: 'micro',
  tags: ['notificação', 'contador', 'selo', 'key'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 400, delay: 0, easing: 'spring', scale: 1.5, bounce: 0.5 },
  settings: ['duration', 'easing'],
  controls: {
    scale: { type: 'number', label: 'Escala inicial', min: 1, max: 2.5, step: 0.05 },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  Demo: BadgeBump,
  code: (p) => `<motion.span
  key={count}
  initial={{ scale: ${p.scale} }}
  animate={{ scale: 1 }}
  transition={${transitionCode({ ...p, delay: 0 })}}
>
  {count}
</motion.span>`,
})
