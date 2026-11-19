import { useEffect, useLayoutEffect, useRef } from 'react'
import { stagger, useAnimate, useReducedMotionConfig, type AnimationPlaybackControls, type Transition } from 'motion/react'

export interface StaggerListProps {
  items?: string[]
  /** Time between one item and the next, in seconds. */
  interval?: number
  /** Wait before the first item, in seconds. */
  delay?: number
  /** Curve and length of each item's entrance. */
  transition?: Transition
  /** Holds the cascade. Until it first plays, the list rests fully shown. */
  paused?: boolean
}

const ITEMS = ['Tokens exportados', 'Prévia atualizada', 'Trecho salvo', 'Referência adicionada', 'Tema alterado']

/**
 * The items come in one after the other: each one fades in while rising 8 px.
 * The total time grows with the list; for long lists, keep it near 300 ms.
 */
export function StaggerList({
  items = ITEMS,
  interval = 0.06,
  delay = 0,
  transition = { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
  paused = false,
}: StaggerListProps) {
  const [scope, animate] = useAnimate<HTMLUListElement>()
  const reduce = useReducedMotionConfig()
  const controls = useRef<AnimationPlaybackControls | undefined>(undefined)

  // Before paint, so the list never flashes in its final state first.
  useLayoutEffect(() => {
    if (paused) return controls.current?.pause()
    if (controls.current) return controls.current.play()
    // Reduced motion: the items are simply there.
    if (reduce) return
    controls.current = animate('li', { opacity: [0, 1], y: [8, 0] }, { ...transition, delay: stagger(interval, { startDelay: delay }) })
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
    <ul ref={scope} className="flex w-60 max-w-full flex-col gap-1.5">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-2.5 rounded-lg border border-border bg-surface-elevated px-3 py-2 text-sm text-fg">
          <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary-emphasis" />
          {item}
        </li>
      ))}
    </ul>
  )
}
