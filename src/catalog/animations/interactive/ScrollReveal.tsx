import { useRef, type ReactNode, type RefObject } from 'react'
import { motion, useInView, useReducedMotionConfig, type Transition } from 'motion/react'

export interface ScrollRevealProps {
  /** How many items the scroll area holds. */
  count?: number
  /** How far each item rises as it appears, in px. */
  distance?: number
  /** How much of an item must be visible before it appears, from 0 to 1. */
  amount?: number
  /** Wait before each item appears, in seconds. */
  delay?: number
  transition?: Transition
  /** Appear only the first time (true), or hide again when scrolled away (false). */
  once?: boolean
}

/**
 * Items come in as a set part of them enters the visible area (useInView),
 * rising and growing from 97%. Here they live in a scroll area of their own;
 * for the page itself, leave out `root`.
 */
export function ScrollReveal({
  count = 8,
  distance = 24,
  amount = 0.4,
  delay = 0,
  transition = { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  once = false,
}: ScrollRevealProps) {
  const root = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={root}
      tabIndex={0}
      role="region"
      aria-label="Área de demonstração com rolagem"
      className="h-64 w-64 max-w-full overflow-y-auto rounded-xl border border-border bg-background-subtle p-3"
    >
      <p className="mb-24 text-center text-xs text-fg-subtle">Role dentro desta caixa ↓</p>
      <div className="flex flex-col gap-3 pb-6">
        {Array.from({ length: count }, (_, i) => (
          <Reveal key={i} root={root} distance={distance} amount={amount} once={once} transition={{ ...transition, delay }}>
            <SampleCard />
          </Reveal>
        ))}
      </div>
    </div>
  )
}

/** One item: hidden below its place until enough of it is in view. */
function Reveal({
  root,
  distance,
  amount,
  once,
  transition,
  children,
}: {
  root: RefObject<HTMLElement | null>
  distance: number
  amount: number
  once: boolean
  transition: Transition
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { root, amount, once })
  // Reduced motion: the items only fade.
  const reduce = useReducedMotionConfig()
  const hidden = reduce ? { opacity: 0 } : { opacity: 0, y: distance, scale: 0.97 }
  return (
    <motion.div ref={ref} initial={false} animate={inView ? { opacity: 1, y: 0, scale: 1 } : hidden} transition={transition}>
      {children}
    </motion.div>
  )
}

/** Stand-in content: a small card with a mark and two lines of text. */
function SampleCard() {
  return (
    <div className="flex w-full items-center gap-3 rounded-xl border border-border-strong bg-surface-elevated p-2.5 shadow-md">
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
