import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface FadeOutProps {
  /** How far it drops while leaving, in px. */
  distance?: number
  /** Time on screen before it leaves, in seconds. */
  delay?: number
  /** The exit: shorter than the entrance, with a curve that speeds up. */
  transition?: Transition
  /** Holds the countdown (pause it while the mouse is over a notice, say). */
  paused?: boolean
  /** Called once the exit is over and the element is gone. */
  onExited?: () => void
  children?: ReactNode
}

/**
 * Leaves with AnimatePresence: fades out, drops a little and shrinks to 98%,
 * speeding up as it goes. Here it leaves on its own after `delay`, like a
 * notice; in your app, render it while `open` and let AnimatePresence play
 * the exit when it turns false.
 */
export function FadeOut({
  distance = 6,
  delay = 0.3,
  transition = { duration: 0.2, ease: [0.4, 0, 1, 1] },
  paused = false,
  onExited,
  children = <SampleCard />,
}: FadeOutProps) {
  const [open, setOpen] = useState(true)
  const reduce = useReducedMotionConfig()
  useCountdown(delay * 1000, paused, () => setOpen(false))

  return (
    <AnimatePresence onExitComplete={onExited}>
      {open && (
        <motion.div key="panel" exit={reduce ? { opacity: 0 } : { opacity: 0, y: distance, scale: 0.98 }} transition={transition}>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Calls `done` after `ms` of unpaused time: pausing keeps the time left. */
function useCountdown(ms: number, paused: boolean, done: () => void) {
  const left = useRef(ms)
  const fired = useRef(false)
  useEffect(() => {
    if (paused || fired.current) return
    const started = performance.now()
    const timer = setTimeout(() => {
      fired.current = true
      done()
    }, left.current)
    return () => {
      clearTimeout(timer)
      left.current -= performance.now() - started
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused])
}

/** Stand-in content: a small card with a mark and two lines of text. */
function SampleCard() {
  return (
    <div className="flex w-56 items-center gap-3 rounded-xl border border-border-strong bg-surface-elevated p-3.5 shadow-md">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/14">
        <svg viewBox="0 0 28 28" className="size-5" aria-hidden>
          <path d="M19.6 4L24 8.4L19.6 12.8L15.2 8.4Z" className="fill-accent" />
          <path fillRule="evenodd" d="M11.92 1.67A12.5 12.5 0 1 0 26.33 16.08A10.2 10.2 0 0 1 11.92 1.67Z" className="fill-fg" />
        </svg>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="h-2 w-4/5 rounded-full bg-fg/80" />
        <span className="h-1.5 w-1/2 rounded-full bg-fg-subtle/60" />
      </span>
    </div>
  )
}
