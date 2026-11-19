import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useAnimate, useReducedMotionConfig, type AnimationPlaybackControls, type Transition } from 'motion/react'

export interface SwipeDismissProps {
  /** Time on screen before the swipe, in seconds. */
  delay?: number
  /** The throw: quick, with a curve that speeds up. */
  transition?: Transition
  /** Holds the swipe. Until it first plays, the card rests in place. */
  paused?: boolean
  /** Called once the card has left. */
  onDismiss?: () => void
  children?: ReactNode
}

/**
 * A small pull back, then a quick throw to the side: the wind-up makes the
 * exit feel intentional. Here it runs on its own after `delay`; in your app,
 * start it from the dismiss action and remove the card in onDismiss.
 */
export function SwipeDismiss({
  delay = 0.3,
  transition = { duration: 0.32, ease: [0.4, 0, 1, 1] },
  paused = false,
  onDismiss,
  children = <SampleCard />,
}: SwipeDismissProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const reduce = useReducedMotionConfig()
  const controls = useRef<AnimationPlaybackControls | undefined>(undefined)

  useLayoutEffect(() => {
    if (paused) return controls.current?.pause()
    if (controls.current) return controls.current.play()
    const run = reduce
      ? // Reduced motion: it only fades.
        animate(scope.current, { opacity: [1, 0] }, { duration: 0.2, delay })
      : animate([
          [scope.current, { x: [0, -10] }, { duration: 0.18, delay }],
          [scope.current, { x: [-10, 260], opacity: [1, 0], rotate: [0, 4] }, transition],
        ])
    controls.current = run
    run.then(() => controls.current === run && onDismiss?.())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused])
  useEffect(
    () => () => {
      controls.current?.stop()
      controls.current = undefined
    },
    [],
  )

  return (
    // The card leaves past a clipped edge.
    <div className="overflow-hidden px-8 py-4">
      <div ref={scope}>{children}</div>
    </div>
  )
}

/** Stand-in content: a small card with a mark and two lines of text. */
function SampleCard() {
  return (
    <div className="flex w-56 items-center gap-3 rounded-xl border border-border-strong bg-surface-elevated p-3.5 shadow-md">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/14">
        <svg viewBox="0 0 28 28" className="size-5" aria-hidden>
          <path d="M23.5 11.75V16.25H15C11.8 16.25 9.55 16.62 7.95 17.35C8.85 13.8 11.4 11.75 15 11.75Z" className="fill-primary-emphasis" />
          <path fillRule="evenodd" d="M14 1.5a12.5 12.5 0 1 1 0 25a12.5 12.5 0 0 1 0-25Zm0 4.5a8 8 0 1 0 0 16a8 8 0 0 0 0-16Z" className="fill-fg" />
        </svg>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="h-2 w-4/5 rounded-full bg-fg/80" />
        <span className="h-1.5 w-1/2 rounded-full bg-fg-subtle/60" />
      </span>
    </div>
  )
}
