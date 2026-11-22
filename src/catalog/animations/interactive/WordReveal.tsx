import { useEffect, useLayoutEffect, useRef } from 'react'
import { stagger, useAnimate, useReducedMotionConfig, type AnimationPlaybackControls, type Transition } from 'motion/react'

export interface WordRevealProps {
  text?: string
  /** Whether each word or each letter comes in on its own. */
  split?: 'words' | 'letters'
  /** Time between one word (or letter) and the next, in seconds. */
  interval?: number
  /** Wait before the first word, in seconds. */
  delay?: number
  /** Curve and length of each word's entrance. */
  transition?: Transition
  /** Holds the reveal. Until it first plays, the whole line rests shown. */
  paused?: boolean
}

/**
 * The words rise and come out of a blur one at a time. Screen readers get the
 * whole sentence at once, from a visually hidden copy.
 */
export function WordReveal({
  text = 'Conhecimento, criatividade e engenharia.',
  split = 'words',
  interval = 0.07,
  delay = 0,
  transition = { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  paused = false,
}: WordRevealProps) {
  const [scope, animate] = useAnimate<HTMLParagraphElement>()
  const reduce = useReducedMotionConfig()
  const controls = useRef<AnimationPlaybackControls | undefined>(undefined)

  // Before paint, so the line never flashes in its final state first.
  useLayoutEffect(() => {
    if (paused) return controls.current?.pause()
    if (controls.current) return controls.current.play()
    controls.current = reduce
      ? // Reduced motion: the words only fade in, in the same order.
        animate('[data-word]', { opacity: [0, 1] }, { duration: 0.2, delay: stagger(interval, { startDelay: delay }) })
      : animate(
          '[data-word]',
          { opacity: [0, 1], y: ['0.5em', '0em'], filter: ['blur(6px)', 'blur(0px)'] },
          { ...transition, delay: stagger(interval, { startDelay: delay }) },
        )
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
    <p ref={scope} className="max-w-sm text-center text-2xl font-semibold tracking-tight text-fg">
      <span className="sr-only">{text}</span>
      {text.split(' ').map((word, i) =>
        split === 'letters' ? (
          // Letters animate one by one; the word stays whole when the line wraps.
          <span key={i} aria-hidden className="mr-[0.25em] inline-block whitespace-nowrap">
            {[...word].map((ch, k) => (
              <span key={k} data-word className="inline-block">
                {ch}
              </span>
            ))}
          </span>
        ) : (
          <span key={i} data-word aria-hidden className="mr-[0.25em] inline-block">
            {word}
          </span>
        ),
      )}
    </p>
  )
}
