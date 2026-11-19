import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { useAnimate, useInView, useReducedMotionConfig, type AnimationPlaybackControls, type Transition } from 'motion/react'

export interface HighlighterProps {
  /** The sentence; each *part between asterisks* gets a marker stroke. */
  text?: string
  /** Colour token of the marker: accent, warning, success, info, primary… */
  color?: string
  /** How each stroke is drawn; its delay is the first stroke's. */
  transition?: Transition
  /** Seconds between one stroke and the next. */
  stagger?: number
  /** Holds the strokes where they are (they start on the first moment they are not paused). */
  paused?: boolean
  className?: string
}

/** The sentence split at the asterisks: odd parts are marked. */
export const markParts = (text: string) => text.split('*').map((part, i) => ({ part, mark: i % 2 === 1 && part.length > 0 }))

const DRAWN = '100% 70%'
const HIDDEN = '0% 70%'

/** A marker stroke: a gradient on the lower part of the line, drawn by growing its width. */
const marker: CSSProperties = {
  backgroundColor: 'transparent',
  color: 'inherit',
  backgroundImage:
    'linear-gradient(100deg, color-mix(in oklab, var(--hl) 26%, transparent), color-mix(in oklab, var(--hl) 50%, transparent) 8%, color-mix(in oklab, var(--hl) 38%, transparent) 92%, color-mix(in oklab, var(--hl) 22%, transparent))',
  backgroundRepeat: 'no-repeat',
  backgroundPosition: '0 85%',
  borderRadius: '0.4em 0.25em',
  padding: '0 0.2em',
  margin: '0 -0.05em',
  // Across several lines, each line gets its own stroke.
  boxDecorationBreak: 'clone',
  WebkitBoxDecorationBreak: 'clone',
}

/**
 * A highlighter stroke is drawn behind the important words, one after the
 * other, when the sentence comes into view. Rendered on the server, paused
 * before it starts, and with reduced motion, the strokes are already drawn.
 */
export function Highlighter({
  text = 'Animações boas *guiam a atenção* e *nunca atrasam* quem tem pressa.',
  color = 'accent',
  transition = { duration: 0.7, ease: [0.65, 0, 0.35, 1], delay: 0.2 },
  stagger = 0.45,
  paused = false,
  className = '',
}: HighlighterProps) {
  const parts = markParts(text)
  const reduce = useReducedMotionConfig() ?? false
  const [scope, animate] = useAnimate<HTMLParagraphElement>()
  const inView = useInView(scope, { once: true })
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  // Starts on the first moment it is on screen and not paused.
  const [started, setStarted] = useState(false)
  const run = useRef<AnimationPlaybackControls | null>(null)
  const settings = JSON.stringify([text, transition, stagger])

  useEffect(() => {
    if (!paused && inView && !reduce) setStarted(true)
  }, [paused, inView, reduce])

  // New settings while paused show the finished strokes again; while playing, they are drawn again.
  const lastSettings = useRef(settings)
  useEffect(() => {
    if (settings !== lastSettings.current && pausedRef.current) setStarted(false)
    lastSettings.current = settings
  }, [settings])

  useEffect(() => {
    if (!started || reduce || !parts.some((s) => s.mark)) return
    const first = transition.delay ?? 0
    const controls = animate('[data-mark]', { backgroundSize: [HIDDEN, DRAWN] }, { ...transition, delay: (i: number) => first + i * stagger })
    run.current = controls
    if (pausedRef.current) controls.pause()
    return () => {
      controls.stop()
      run.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, reduce, settings])

  useEffect(() => {
    if (paused) run.current?.pause()
    else run.current?.play()
  }, [paused])

  // The server and the first render show the strokes drawn (the page works without JavaScript).
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  // Then, waiting to start, they are hidden; paused before the start (or reduced motion), drawn.
  const size = started || (mounted && !paused && !reduce) ? HIDDEN : DRAWN
  return (
    <p
      ref={scope}
      className={`max-w-sm text-center text-2xl leading-snug font-semibold tracking-tight text-balance text-fg ${className}`}
      style={{ '--hl': `var(--color-${color})` } as CSSProperties}
    >
      {parts.map((s, i) =>
        s.mark ? (
          <mark key={i} data-mark style={{ ...marker, backgroundSize: size }}>
            {s.part}
          </mark>
        ) : (
          <Fragment key={i}>{s.part}</Fragment>
        ),
      )}
    </p>
  )
}
