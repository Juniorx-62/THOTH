import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { useAnimate, useInView, useReducedMotionConfig, type AnimationPlaybackControls, type AnimationSequence, type Easing } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { DatabaseIcon, ServerStack01Icon, SmartPhone01Icon } from '@hugeicons/core-free-icons'

export interface AnimatedBeamProps {
  /** Colour token of the beam: primary, accent, info, success, error… */
  color?: string
  /** How far each line bends away from the straight path, in SVG units. */
  curve?: number
  /** Seconds a pulse takes to cross one line. */
  duration?: number
  /** Seconds before each round starts. */
  delay?: number
  /** Motion easing of the pulse. */
  ease?: Easing | Easing[]
  /** Holds the pulse where it is (it starts on the first moment it is not paused). */
  paused?: boolean
  className?: string
}

/** The drawing's box, in SVG units; the nodes sit on the line y = BEAM_Y. */
const W = 360
const H = 150
const BEAM_Y = 62
/** Length of the bright band, in SVG units. */
const BAND = 72
/** Seconds between two rounds. */
const PAUSE = 0.5

const nodes = [
  { id: 'app', label: 'App', icon: SmartPhone01Icon, x: 50 },
  { id: 'api', label: 'API', icon: ServerStack01Icon, x: 180 },
  { id: 'db', label: 'Banco de dados', icon: DatabaseIcon, x: 310 },
]

/** Node centre to node centre (the nodes cover both ends); the first line bends up, the second down. */
const segments = [
  { from: 50, to: 180, bend: -1 },
  { from: 180, to: 310, bend: 1 },
]

/** Resting frame: each beam 60% along its line. */
const restHead = (s: (typeof segments)[number]) => s.from + (s.to - s.from) * 0.6

const beamPath = (s: (typeof segments)[number], curve: number) => {
  const y = BEAM_Y + s.bend * curve
  const third = (s.to - s.from) / 3
  const n = (v: number) => +v.toFixed(1)
  return `M${s.from} ${BEAM_Y} C ${n(s.from + third)} ${y}, ${n(s.to - third)} ${y}, ${s.to} ${BEAM_Y}`
}

/**
 * A pulse of light runs along the lines from the app to the API and on to the
 * database; each node pulses as the light reaches it. The line's gradient has
 * a bright band, and moving the gradient's x1/x2 along the path makes the band
 * travel. It loops while on screen, and holds a resting frame (both beams
 * halfway) when paused or with reduced motion.
 */
export function AnimatedBeam({
  color = 'primary',
  curve = 36,
  duration = 1.4,
  delay = 0,
  ease = [0.65, 0, 0.35, 1],
  paused = false,
  className = '',
}: AnimatedBeamProps) {
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, '')
  const reduce = useReducedMotionConfig() ?? false
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const inView = useInView(scope)
  const active = !paused && inView && !reduce
  const activeRef = useRef(active)
  activeRef.current = active
  // Starts on the first active moment; until then (and back to rest) the resting frame shows.
  const [started, setStarted] = useState(false)
  const run = useRef<AnimationPlaybackControls | null>(null)
  const timing = JSON.stringify([duration, delay, ease])

  useEffect(() => {
    if (active) setStarted(true)
  }, [active])

  // New timing while held goes back to the resting frame; while running, the round starts over.
  const lastTiming = useRef(timing)
  useEffect(() => {
    if (timing !== lastTiming.current && !activeRef.current) setStarted(false)
    lastTiming.current = timing
  }, [timing])

  useEffect(() => {
    if (!started || reduce) return
    const sequence: AnimationSequence = [
      // The bright band slides along each line (head x1, tail x2); the second leaves as the first arrives.
      ...segments.map(
        (s, i): AnimationSequence[number] => [
          `[data-grad="${i}"]`,
          { x1: [s.from, s.to + BAND], x2: [s.from - BAND, s.to] },
          { duration, ease, at: delay + i * duration * 0.7 },
        ],
      ),
      ['[data-node="api"]', { scale: [1, 1.1, 1] }, { duration: 0.45, at: delay + duration * 0.6 }],
      ['[data-node="db"]', { scale: [1, 1.1, 1] }, { duration: 0.45, at: delay + duration * 1.3 }],
    ]
    const controls = animate(sequence, { repeat: Infinity, repeatDelay: PAUSE })
    run.current = controls
    if (!activeRef.current) controls.pause()
    const root = scope.current
    return () => {
      controls.stop()
      run.current = null
      // Back to the resting frame.
      root?.querySelectorAll<SVGLinearGradientElement>('[data-grad]').forEach((g, i) => {
        g.setAttribute('x1', String(restHead(segments[i])))
        g.setAttribute('x2', String(restHead(segments[i]) - BAND))
      })
      root?.querySelectorAll<HTMLElement>('[data-node]').forEach((n) => (n.style.transform = ''))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, reduce, timing])

  useEffect(() => {
    if (active) run.current?.play()
    else run.current?.pause()
  }, [active])

  const beam = `var(--color-${color})`
  return (
    <div className={`w-[min(360px,90vw)] max-w-full ${className}`} style={{ '--beam': beam } as CSSProperties}>
      <div ref={scope} className="relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
          <defs>
            {segments.map((s, i) => (
              <linearGradient
                key={i}
                id={`${uid}-g${i}`}
                data-grad={i}
                gradientUnits="userSpaceOnUse"
                x1={restHead(s)}
                x2={restHead(s) - BAND}
                y1={0}
                y2={0}
              >
                <stop offset="0" stopOpacity="0" style={{ stopColor: 'var(--beam)' }} />
                <stop offset="0.12" style={{ stopColor: 'color-mix(in oklab, var(--beam), white 35%)' }} />
                <stop offset="0.45" style={{ stopColor: 'var(--beam)' }} />
                <stop offset="1" stopOpacity="0" style={{ stopColor: 'var(--beam)' }} />
              </linearGradient>
            ))}
            <filter id={`${uid}-glow`} x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>
          {segments.map((s, i) => (
            <g key={i} fill="none" strokeLinecap="round">
              {/* The line itself, the blurred glow under the beam and the beam. */}
              <path d={beamPath(s, curve)} className="stroke-border-strong" strokeWidth={2} />
              <path d={beamPath(s, curve)} stroke={`url(#${uid}-g${i})`} strokeWidth={6} opacity={0.55} filter={`url(#${uid}-glow)`} />
              <path d={beamPath(s, curve)} stroke={`url(#${uid}-g${i})`} strokeWidth={2.5} />
            </g>
          ))}
        </svg>
        {nodes.map((n) => (
          <div
            key={n.id}
            data-node={n.id}
            className={`absolute grid size-12 -translate-1/2 place-items-center rounded-full border bg-surface-elevated text-fg shadow-md ${
              n.id === 'api' ? 'border-primary/60' : 'border-border-strong'
            }`}
            style={{ left: `${(n.x / W) * 100}%`, top: `${(BEAM_Y / H) * 100}%` }}
          >
            <HugeiconsIcon icon={n.icon} className="size-5" aria-hidden />
            <span className="absolute top-full left-1/2 mt-1.5 -translate-x-1/2 text-xs whitespace-nowrap text-fg-muted">{n.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
