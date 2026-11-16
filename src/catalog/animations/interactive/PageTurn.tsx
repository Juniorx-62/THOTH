import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotionConfig,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
  type Transition,
} from 'motion/react'

export interface BookPage {
  image: string
  alt: string
  title: string
  text: string
}

const page = (file: string, title: string, text: string, alt: string): BookPage => ({ image: `/kit/assets/fotos/${file}-p.jpg`, title, text, alt })

const defaultPages: BookPage[] = [
  page('baloes', 'Capadócia', 'Acordamos às 5h para ver os balões subirem com o sol.', 'Balões coloridos sobre os vales da Capadócia'),
  page('canyon-estrelas', 'Noite no cânion', 'Sem lua, o céu parecia ter o dobro de estrelas.', 'Cânion sob um céu cheio de estrelas'),
  page('atitlan', 'Lago Atitlán', 'O píer de madeira leva direto para o silêncio.', 'Píer de madeira sobre o Lago Atitlán'),
  page('montanhas-neve', 'Neve em maio', 'A trilha subiu até onde o verde acaba.', 'Montanhas com neve acima de um vale verde'),
  page('casa-lago', 'Casa no lago', 'Três dias sem sinal de celular. Ninguém reclamou.', 'Casa de madeira à beira de um lago calmo'),
  page('floresta-luz', 'Floresta', 'A luz entrava em faixas entre os troncos.', 'Feixe de luz entre os troncos de uma floresta'),
  page('lago-barcos', 'Barcos', 'Barco a remo por R$ 40,00 a hora. Valeu cada minuto.', 'Barcos de madeira atracados num lago'),
  page('campo-por-do-sol', 'Último pôr do sol', 'Fim da viagem. Já pensando na próxima.', 'Campo dourado iluminado pelo pôr do sol'),
]

type Side = 'next' | 'prev'

export interface PageTurnProps {
  pages?: BookPage[]
  perspective?: number
  /** Strength of the shadows the turning page casts, 0 to 1. */
  shadow?: number
  /** Timing of a full turn. */
  transition?: Transition
  label?: string
  className?: string
}

const rad = (deg: number) => (deg * Math.PI) / 180
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * A two-page book. Drag the page by its edge (it follows the pointer and
 * finishes the turn past the middle), click a page, or use the arrow keys.
 * With the mouse, the corner lifts a little when you get close to it.
 */
export function PageTurn({
  pages = defaultPages,
  perspective = 1400,
  shadow = 0.5,
  transition = { duration: 0.9, ease: [0.65, 0, 0.35, 1] },
  label = 'Diário de viagem',
  className = '',
}: PageTurnProps) {
  const reduce = useReducedMotionConfig() ?? false
  const spreads = Math.ceil(pages.length / 2)
  const [spread, setSpread] = useState(0)
  /** Which page is lifted (the leaf exists only while one is). */
  const [side, setSide] = useState<Side | null>(null)
  /** 0 = lying on its side of the book, 180 = turned over. */
  const angle = useMotionValue(0)
  const book = useRef<HTMLDivElement>(null)
  const running = useRef<AnimationPlaybackControls | null>(null)
  const mode = useRef<'idle' | 'peek' | 'drag' | 'turn'>('idle')
  const drag = useRef<{ id: number; x: number; cos0: number; moved: boolean; side: Side; samples: Array<{ t: number; v: number }> } | null>(null)

  const can = (s: Side) => (s === 'next' ? spread < spreads - 1 : spread > 0)

  // When React has drawn the new spread (and dropped the leaf), the leaf may lie flat again.
  useLayoutEffect(() => {
    if (side === null) angle.set(0)
  }, [side, angle])

  // Warm up the photos of the neighbouring spreads, so a turn never reveals an empty page.
  useEffect(() => {
    for (let k = spread * 2 - 2; k < spread * 2 + 4; k++) {
      if (pages[k]) new Image().src = pages[k].image
    }
  }, [spread, pages])

  /** Animate the lifted page to flat (0) or turned (180), then settle the spread. */
  const run = (to: 0 | 180, s: Side, velocity?: number) => {
    running.current?.stop()
    mode.current = 'turn'
    const done = () => {
      mode.current = 'idle'
      if (to === 180) setSpread((n) => n + (s === 'next' ? 1 : -1))
      setSide(null)
    }
    if (reduce) {
      angle.set(to)
      done()
      return
    }
    // Part of a turn (after a drag) takes part of the time; a spring keeps the hand's speed.
    const rest = Math.abs(to - angle.get()) / 180
    const timing: Transition =
      velocity === undefined
        ? transition
        : transition.type === 'spring'
          ? { ...transition, delay: 0, velocity }
          : { ...transition, delay: 0, duration: Math.max(0.25, Number(transition.duration ?? 0.9) * rest) }
    running.current = animate(angle, to, { ...timing, onComplete: done })
  }

  const lift = (s: Side) => {
    if (side !== s) {
      angle.set(0)
      setSide(s)
    }
  }
  const turn = (s: Side) => {
    if (mode.current === 'turn' || mode.current === 'drag' || !can(s)) return
    lift(s)
    run(180, s)
  }

  /** With the mouse near the outer edge, the corner lifts a little: a hint that the page turns. */
  const peek = (e: PointerEvent<HTMLButtonElement>, s: Side) => {
    if (reduce || mode.current === 'turn' || mode.current === 'drag') return
    const r = e.currentTarget.getBoundingClientRect()
    const fromEdge = s === 'next' ? (r.right - e.clientX) / r.width : (e.clientX - r.left) / r.width
    const near = fromEdge < 0.3 && can(s)
    if (near && mode.current !== 'peek') {
      mode.current = 'peek'
      lift(s)
      running.current?.stop()
      running.current = animate(angle, 28, { type: 'spring', stiffness: 260, damping: 22 })
    } else if (!near) unpeek()
  }
  const unpeek = () => {
    if (mode.current !== 'peek') return
    mode.current = 'idle'
    running.current?.stop()
    running.current = animate(angle, 0, {
      type: 'spring',
      stiffness: 260,
      damping: 26,
      onComplete: () => mode.current === 'idle' && setSide(null),
    })
  }

  const onPointerDown = (s: Side) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || mode.current === 'turn' || !can(s)) return
    running.current?.stop()
    lift(s)
    mode.current = 'drag'
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, x: e.clientX, cos0: Math.cos(rad(angle.get())), moved: false, side: s, samples: [{ t: e.timeStamp, v: angle.get() }] }
  }
  const onPointerMove = (s: Side) => (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) {
      if (e.pointerType === 'mouse' && e.buttons === 0) peek(e, s)
      return
    }
    const el = book.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) < 4 * (r.width / el.offsetWidth || 1)) return
    d.moved = true
    // The free edge of the page stays under the pointer: edge = spine + half width × cos(angle).
    const travel = (d.side === 'next' ? dx : -dx) / (r.width / 2)
    const a = (Math.acos(clamp(d.cos0 + travel, -1, 1)) * 180) / Math.PI
    angle.set(a)
    d.samples.push({ t: e.timeStamp, v: a })
    if (d.samples.length > 8) d.samples.shift()
  }
  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    mode.current = 'idle'
    if (!d.moved) {
      if (e.type === 'pointerup') turn(d.side)
      else run(0, d.side, 0)
      return
    }
    const last = d.samples[d.samples.length - 1]
    const first = d.samples.find((p) => last.t - p.t < 100) ?? d.samples[0]
    const v = last.t > first.t ? ((last.v - first.v) / (last.t - first.t)) * 1000 : 0
    const a = angle.get()
    // Past the middle it completes unless flicked back; before it, only a quick flick turns it.
    const complete = a > 90 ? v > -250 : v > 350
    run(complete ? 180 : 0, d.side, v)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      turn(e.key === 'ArrowRight' ? 'next' : 'prev')
    }
  }
  // Enter and Space reach us as a click with detail 0; pointer clicks are handled on pointerup.
  const onClick = (s: Side) => (e: MouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0) turn(s)
  }

  // What each slot shows: while a page is lifted, the slot under it already shows the page after it.
  const base = spread * 2
  const left = side === 'prev' ? base - 2 : base
  const right = side === 'next' ? base + 3 : base + 1
  const front = side === 'next' ? base + 1 : base
  const back = side === 'next' ? base + 2 : base - 1

  const leafRotate = useTransform(angle, (a) => (side === 'prev' ? a : -a))
  const leafShade = useTransform(angle, (a) => Math.sin(rad(a)) * shadow * 0.7)
  const underShade = useTransform(angle, (a) => Math.sin(rad(a)) * shadow)
  const landShade = useTransform(angle, (a) => (a > 90 ? Math.sin(rad(a)) * shadow * 0.8 : 0))

  const first = base + 1
  const last = Math.min(base + 2, pages.length)
  return (
    <div className={`flex w-[min(300px,86vw)] max-w-full flex-col items-center gap-3 ${className}`}>
      <div ref={book} role="group" aria-label={label} className="relative grid aspect-[3/2] w-full grid-cols-2 rounded-xl shadow-lg ring-1 ring-border-strong" style={{ perspective }}>
        <div className="relative overflow-hidden rounded-l-xl">
          <Sheet page={pages[left]} number={left + 1} at="left" />
          {side === 'prev' && <Shadow value={underShade} from="right" />}
          {side === 'next' && <Shadow value={landShade} from="right" />}
        </div>
        <div className="relative overflow-hidden rounded-r-xl">
          <Sheet page={pages[right]} number={right + 1} at="right" />
          {side === 'next' && <Shadow value={underShade} from="left" />}
          {side === 'prev' && <Shadow value={landShade} from="left" />}
        </div>

        {side && (
          <motion.div
            aria-hidden
            className="absolute inset-y-0 z-10 w-1/2"
            style={{ left: side === 'next' ? '50%' : 0, originX: side === 'next' ? 0 : 1, rotateY: leafRotate, transformStyle: 'preserve-3d' }}
          >
            <div className={`absolute inset-0 overflow-hidden [backface-visibility:hidden] ${side === 'next' ? 'rounded-r-xl' : 'rounded-l-xl'}`}>
              <Sheet page={pages[front]} number={front + 1} at={side === 'next' ? 'right' : 'left'} />
              <Shadow value={leafShade} from={side === 'next' ? 'left' : 'right'} wide />
            </div>
            <div
              className={`absolute inset-0 overflow-hidden [backface-visibility:hidden] ${side === 'next' ? 'rounded-l-xl' : 'rounded-r-xl'}`}
              style={{ transform: 'rotateY(180deg)' }}
            >
              <Sheet page={pages[back]} number={back + 1} at={side === 'next' ? 'left' : 'right'} />
              <Shadow value={leafShade} from={side === 'next' ? 'right' : 'left'} wide />
            </div>
          </motion.div>
        )}

        {(['prev', 'next'] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-label={s === 'next' ? 'Virar para a próxima página' : 'Voltar uma página'}
            aria-disabled={!can(s)}
            onPointerDown={onPointerDown(s)}
            onPointerMove={onPointerMove(s)}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onPointerLeave={(e) => e.pointerType === 'mouse' && unpeek()}
            onClick={onClick(s)}
            onKeyDown={onKeyDown}
            className={`absolute inset-y-0 z-20 w-1/2 touch-pan-y outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${
              s === 'next' ? 'right-0 rounded-r-xl' : 'left-0 rounded-l-xl'
            } ${can(s) ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
          />
        ))}
      </div>
      <p aria-live="polite" className="font-mono text-2xs text-fg-subtle tabular-nums">
        {first === last ? `Página ${first}` : `Páginas ${first} e ${last}`} de {pages.length}
      </p>
    </div>
  )
}

function Sheet({ page, number, at }: { page?: BookPage; number: number; at: 'left' | 'right' }) {
  return (
    <div className="relative flex size-full flex-col gap-1.5 bg-surface-elevated p-2.5">
      {page && (
        <>
          <img src={page.image} alt={page.alt} draggable={false} className="aspect-[4/3] w-full rounded-sm object-cover select-none" />
          <p className="text-sm leading-tight font-semibold text-fg">{page.title}</p>
          <p className="line-clamp-3 text-2xs leading-snug text-fg-muted">{page.text}</p>
          <span className={`mt-auto font-mono text-3xs text-fg-subtle tabular-nums ${at === 'left' ? 'self-start' : 'self-end'}`}>{number}</span>
        </>
      )}
      {/* The fold: pages darken a little toward the spine. */}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-y-0 w-1/6 from-black/15 to-transparent ${at === 'left' ? 'right-0 bg-linear-to-l' : 'left-0 bg-linear-to-r'}`}
      />
    </div>
  )
}

/** A shadow that starts at the spine side (`from`) and fades out across the page. */
function Shadow({ value, from, wide }: { value: MotionValue<number>; from: 'left' | 'right'; wide?: boolean }) {
  return (
    <motion.span
      aria-hidden
      style={{ opacity: value }}
      className={`pointer-events-none absolute inset-y-0 ${wide ? 'w-full' : 'w-3/4'} from-black/60 to-transparent ${
        from === 'left' ? 'left-0 bg-linear-to-r' : 'right-0 bg-linear-to-l'
      }`}
    />
  )
}
