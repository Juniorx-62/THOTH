import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
const clamp = (v: number) => Math.min(100, Math.max(0, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/** An image side: the slider draws it as a cover photo. Anything else is rendered as is. */
export interface CompareImage {
  src: string
  alt: string
  width?: number
  height?: number
}

export type CompareSide = ReactNode | CompareImage

export interface CompareSliderProps {
  /** What the divider reveals from the start edge: the left side, or the top when vertical. */
  before: CompareSide
  /** What lies underneath, on the other side of the divider. */
  after: CompareSide
  /** Names of the two sides: the chips over the media and the accessible name. */
  labels?: [string, string]
  /** Divider position in % of the width (height when vertical). Controlled. */
  value?: number
  /** Starting position when uncontrolled. */
  defaultValue?: number
  onValueChange?: (value: number) => void
  orientation?: 'horizontal' | 'vertical'
  /**
   * Plays once when the slider first comes into view: out to one side, across
   * to the other and back. Shows that the divider moves. Skipped with reduced motion.
   */
  introSweep?: boolean
  /** Spring that carries the divider toward the pointer: more stiffness is faster, more damping bounces less. */
  stiffness?: number
  damping?: number
  /** Where a double-click puts the divider; `null` turns it off. */
  snapTo?: number | null
  /** Label chips over the media (they fade out when the divider gets near their edge). */
  showLabels?: boolean
  /** Colour of the divider and the handle. */
  tone?: 'primary' | 'accent' | 'neutral'
  'aria-label'?: string
  className?: string
}

const TONES = {
  primary: 'var(--color-primary)',
  accent: 'var(--color-accent)',
  neutral: 'var(--color-white)',
} as const

/** Seconds the intro sweep takes, and the keyboard steps in %. */
const SWEEP_SECONDS = 2.6
const STEP = 2
const BIG_STEP = 10
/** A label hides when its side is narrower than this (in %), so it never covers the divider. */
const LABEL_ROOM = 12

/** Intro path: out to 96 %, across to 4 %, back to where it rests. */
function sweepAt(t: number, rest: number) {
  if (t < 0.38) return lerp(rest, 96, easeInOutCubic(t / 0.38))
  if (t < 0.78) return lerp(96, 4, easeInOutCubic((t - 0.38) / 0.4))
  return lerp(4, rest, easeInOutCubic((t - 0.78) / 0.22))
}

const isImage = (side: CompareSide): side is CompareImage =>
  typeof side === 'object' && side !== null && !Array.isArray(side) && 'src' in side && 'alt' in side

function renderSide(side: CompareSide) {
  if (!isImage(side)) return side
  return (
    <img
      src={side.src}
      alt={side.alt}
      width={side.width}
      height={side.height}
      loading="lazy"
      decoding="async"
      draggable={false}
      className="size-full object-cover"
    />
  )
}

/**
 * Reduced motion from the OS or from a surrounding <MotionConfig reducedMotion="always">.
 * The OS setting is read after mount, so the server HTML and the first render match.
 */
function usePrefersReducedMotion() {
  const config = useReducedMotionConfig()
  const [os, setOs] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setOs(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return os || Boolean(config)
}

/**
 * Before/after comparison: the divider follows the pointer on a spring, any
 * point of the media can be clicked or dragged, the handle is a keyboard
 * slider and a double-click puts it back in the middle. The first time it
 * comes into view it sweeps once to show both sides.
 */
export function CompareSlider({
  before,
  after,
  labels = ['Antes', 'Depois'],
  value,
  defaultValue = 50,
  onValueChange,
  orientation = 'horizontal',
  introSweep = true,
  stiffness = 140,
  damping = 18,
  snapTo = 50,
  showLabels = true,
  tone = 'primary',
  'aria-label': ariaLabel,
  className,
}: CompareSliderProps) {
  const vertical = orientation === 'vertical'
  const reduced = usePrefersReducedMotion()
  const [inner, setInner] = useState(() => clamp(defaultValue))
  const current = clamp(value ?? inner)
  const rounded = Math.round(current)

  const rootRef = useRef<HTMLDivElement>(null)
  const beforeRef = useRef<HTMLDivElement>(null)
  const dividerRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<HTMLDivElement>(null)
  const labelRefs = useRef<Array<HTMLSpanElement | null>>([])

  // The divider is animated outside React: one spring, painted straight onto the DOM.
  const sim = useRef({ x: current, v: 0, target: current, pointer: null as number | null, introStart: -1, introDone: false, frame: 0, last: 0 })
  const live = useRef({ stiffness, damping, reduced, vertical, rest: current })
  live.current = { stiffness, damping, reduced, vertical, rest: current }

  const paint = useCallback(() => {
    const x = clamp(sim.current.x)
    const hidden = (100 - x).toFixed(3)
    const v = live.current.vertical
    if (beforeRef.current) beforeRef.current.style.clipPath = v ? `inset(0 0 ${hidden}% 0)` : `inset(0 ${hidden}% 0 0)`
    if (dividerRef.current) dividerRef.current.style[v ? 'top' : 'left'] = `${x.toFixed(3)}%`
    const [first, second] = labelRefs.current
    if (first) first.style.opacity = x > LABEL_ROOM ? '1' : '0'
    if (second) second.style.opacity = x < 100 - LABEL_ROOM ? '1' : '0'
  }, [])

  const stop = useCallback(() => {
    cancelAnimationFrame(sim.current.frame)
    sim.current.frame = 0
  }, [])

  const tick = useCallback(
    (now: number) => {
      const s = sim.current
      const dt = Math.min(0.05, Math.max(0.001, (now - s.last) / 1000))
      s.last = now
      if (s.introStart >= 0) {
        const t = (now / 1000 - s.introStart) / SWEEP_SECONDS
        if (t >= 1) {
          s.introStart = -1
          s.introDone = true
          s.target = live.current.rest
        } else {
          s.target = sweepAt(t, live.current.rest)
        }
      }
      const { stiffness: k, damping: c } = live.current
      s.v += ((s.target - s.x) * k - s.v * c) * dt
      s.x += s.v * dt
      if (s.x < 0 || s.x > 100) {
        s.x = clamp(s.x)
        s.v = 0
      }
      const settled = s.introStart < 0 && Math.abs(s.target - s.x) < 0.01 && Math.abs(s.v) < 0.01
      if (settled) s.x = s.target
      paint()
      s.frame = settled ? 0 : requestAnimationFrame(tick)
    },
    [paint],
  )

  /** Moves toward the target: on the spring, or straight there with reduced motion. */
  const kick = useCallback(() => {
    const s = sim.current
    if (live.current.reduced) {
      stop()
      s.introStart = -1
      s.x = s.target
      s.v = 0
      paint()
      return
    }
    if (s.frame) return
    s.last = performance.now()
    s.frame = requestAnimationFrame(tick)
  }, [paint, stop, tick])

  // A new value (drag, keys or the controlled prop) becomes the spring's target.
  useEffect(() => {
    const s = sim.current
    if (s.introStart >= 0) return
    s.target = current
    kick()
  }, [current, kick])

  // Orientation changes swap which edge is clipped: repaint at once.
  useEffect(() => paint(), [vertical, paint])

  // Reduced motion switched on mid-animation: jump to the end.
  useEffect(() => {
    if (reduced) kick()
  }, [reduced, kick])

  // The intro sweep runs once, when at least a fifth of the slider is on screen.
  // Scrolled away mid-sweep, it stops and plays again next time it shows up.
  useEffect(() => {
    const el = rootRef.current
    if (!el || !introSweep || reduced || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => {
        const s = sim.current
        if (entry.isIntersecting && !s.introDone && s.introStart < 0 && s.pointer === null) {
          s.introStart = performance.now() / 1000
          kick()
        } else if (!entry.isIntersecting && s.introStart >= 0) {
          stop()
          s.introStart = -1
          s.x = s.target = live.current.rest
          s.v = 0
          paint()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [introSweep, reduced, kick, stop, paint])

  useEffect(() => stop, [stop])

  /** Any interaction ends the intro for good and moves the divider. */
  const commit = (next: number) => {
    const s = sim.current
    s.introStart = -1
    s.introDone = true
    const clamped = clamp(next)
    if (value === undefined) setInner(clamped)
    onValueChange?.(clamped)
    // Uncontrolled: aim now (a click on the same spot changes no state). Controlled: wait for the prop.
    s.target = value === undefined ? clamped : clamp(value)
    kick()
  }

  const fromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return vertical ? ((e.clientY - r.top) / Math.max(1, r.height)) * 100 : ((e.clientX - r.left) / Math.max(1, r.width)) * 100
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    sim.current.pointer = e.pointerId
    e.currentTarget.setPointerCapture?.(e.pointerId)
    // The handle takes focus, like a native range input, so the arrows work right after a click.
    // Without preventDefault the mousedown that follows would move focus back to the page
    // (and start a text selection). Touch scrolling is unaffected: touch-action decides that.
    e.preventDefault()
    const handle = handleRef.current
    if (handle) {
      // Focus from a click shows no ring (like a native slider) until a key is used.
      handle.dataset.pointerFocus = ''
      handle.focus({ preventScroll: true })
    }
    commit(fromPointer(e))
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (sim.current.pointer !== e.pointerId) return
    commit(fromPointer(e))
  }

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (sim.current.pointer !== e.pointerId) return
    sim.current.pointer = null
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    delete e.currentTarget.dataset.pointerFocus
    const s = sim.current
    const base = s.introStart >= 0 ? current : s.target
    const step = e.shiftKey ? BIG_STEP : STEP
    // Keys move the divider the way it looks: right/down grow the first side.
    const forward = vertical ? ['ArrowDown', 'ArrowRight'] : ['ArrowRight', 'ArrowUp']
    const backward = vertical ? ['ArrowUp', 'ArrowLeft'] : ['ArrowLeft', 'ArrowDown']
    let next: number
    if (forward.includes(e.key)) next = base + step
    else if (backward.includes(e.key)) next = base - step
    else if (e.key === 'PageUp') next = base + (vertical ? -BIG_STEP : BIG_STEP)
    else if (e.key === 'PageDown') next = base + (vertical ? BIG_STEP : -BIG_STEP)
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = 100
    else return
    e.preventDefault()
    commit(next)
  }

  // The styles the spring paints are only set by React for the first render (and the
  // server HTML). After that paint() owns them: a re-render mid-drag must not snap
  // the divider to the target and back.
  const first = useRef(current).current
  const toneStyle = { '--compare-tone': TONES[tone] } as CSSProperties

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={ariaLabel ?? `Comparação: ${labels[0]} e ${labels[1]}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={snapTo == null ? undefined : () => commit(snapTo)}
      style={toneStyle}
      className={cx(
        'relative isolate w-full overflow-hidden rounded-xl border border-border bg-surface select-none',
        vertical ? 'aspect-[4/5] cursor-ns-resize touch-pan-x' : 'aspect-[16/10] cursor-ew-resize touch-pan-y',
        className,
      )}
    >
      <div className="absolute inset-0">{renderSide(after)}</div>
      <div
        ref={beforeRef}
        className="absolute inset-0 will-change-[clip-path]"
        style={{ clipPath: vertical ? `inset(0 0 ${100 - first}% 0)` : `inset(0 ${100 - first}% 0 0)` }}
      >
        {renderSide(before)}
      </div>

      {showLabels &&
        labels.map((label, i) => (
          <span
            key={i}
            ref={(el) => {
              labelRefs.current[i] = el
            }}
            aria-hidden
            style={{ opacity: (i === 0 ? first > LABEL_ROOM : first < 100 - LABEL_ROOM) ? 1 : 0 }}
            className={cx(
              'inscription pointer-events-none absolute z-10 rounded-full border border-white/25 bg-black/55 px-3 py-1.5 text-white backdrop-blur-sm transition-opacity duration-300',
              vertical ? (i === 0 ? 'top-4 left-4' : 'bottom-4 left-4') : i === 0 ? 'top-4 left-4' : 'top-4 right-4',
            )}
          >
            {label}
          </span>
        ))}

      <div
        ref={dividerRef}
        className={cx(
          'pointer-events-none absolute z-20 will-change-[left,top]',
          vertical ? 'inset-x-0 -mt-px h-0.5' : 'inset-y-0 -ml-px w-0.5',
        )}
        style={{
          [vertical ? 'top' : 'left']: `${first}%`,
          background: 'color-mix(in oklab, var(--compare-tone) 85%, white)',
        }}
      >
        <div
          ref={handleRef}
          role="slider"
          tabIndex={0}
          aria-label={`Divisor entre ${labels[0]} e ${labels[1]}`}
          aria-orientation={orientation}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={rounded}
          aria-valuetext={`${labels[0]} ${rounded}%, ${labels[1]} ${100 - rounded}%`}
          onKeyDown={onKeyDown}
          onBlur={(e) => delete e.currentTarget.dataset.pointerFocus}
          className={cx(
            'pointer-events-auto absolute top-1/2 left-1/2 grid size-11.5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full',
            'border-2 border-(--compare-tone) bg-surface-elevated/80 text-(--compare-tone) backdrop-blur-xs',
            'outline-offset-2 transition-shadow duration-200 focus-visible:outline-2 focus-visible:outline-ring data-pointer-focus:focus-visible:outline-none',
            vertical ? 'cursor-ns-resize' : 'cursor-ew-resize',
          )}
          style={{
            boxShadow:
              '0 0 0 6px color-mix(in oklab, var(--compare-tone) 18%, transparent), 0 0 26px color-mix(in oklab, var(--compare-tone) 45%, transparent)',
          }}
        >
          <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden className={cx(vertical && 'rotate-90')}>
            <path d="M6 1 L1 7 L6 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 1 L17 7 L12 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  )
}
