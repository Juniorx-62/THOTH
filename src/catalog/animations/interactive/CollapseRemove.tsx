import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig, type TargetAndTransition, type Transition } from 'motion/react'

export interface CollapseItem {
  id: string
  label: string
}

export interface CollapseRemoveProps {
  items?: CollapseItem[]
  /** The item that leaves. */
  removeId?: string
  /** Wait before it leaves, in seconds. */
  delay?: number
  /** First step: how long the content takes to fade and slide away, in seconds. */
  fade?: number
  /** Second step: the space closing. */
  transition?: Transition
  /** Holds the countdown. Until it runs out, the list rests complete. */
  paused?: boolean
}

const ITEMS: CollapseItem[] = [
  { id: 'top', label: 'Primeiro item' },
  { id: 'mid', label: 'Item removido' },
  { id: 'bottom', label: 'Último item' },
]

/**
 * Removing in two steps: first the content fades and slides away, then its
 * space closes, so the neighbours never jump. Here the item leaves on its own
 * after `delay`; in your app, take it out of the list and AnimatePresence
 * plays the same exit.
 */
export function CollapseRemove({
  items = ITEMS,
  removeId = 'mid',
  delay = 0.4,
  fade = 0.14,
  transition = { duration: 0.28, ease: [0.2, 0, 0, 1] },
  paused = false,
}: CollapseRemoveProps) {
  const [list, setList] = useState(items)
  const reduce = useReducedMotionConfig()
  useCountdown(delay * 1000, paused, () => setList((l) => l.filter((item) => item.id !== removeId)))

  // The space closes only once the content is gone.
  const close = { ...transition, delay: fade }
  const exit: TargetAndTransition = reduce
    ? { opacity: 0, height: 0, marginBottom: 0, borderWidth: 0, transition: { opacity: { duration: fade }, default: { duration: 0, delay: fade } } }
    : {
        opacity: 0,
        x: -12,
        height: 0,
        marginBottom: 0,
        borderWidth: 0,
        transition: { opacity: { duration: fade, ease: 'easeOut' }, x: { duration: fade, ease: 'easeOut' }, default: close },
      }

  return (
    <ul className="flex w-60 max-w-full flex-col">
      <AnimatePresence initial={false}>
        {list.map((item) => (
          <motion.li
            key={item.id}
            exit={exit}
            className="mb-1.5 flex h-[52px] items-center gap-3 overflow-hidden rounded-lg border border-border bg-surface-elevated px-3 text-sm text-fg"
          >
            <span aria-hidden className="size-6 shrink-0 rounded-md bg-muted" />
            {item.label}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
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
