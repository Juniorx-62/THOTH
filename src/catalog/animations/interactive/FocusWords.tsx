import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotionConfig } from 'motion/react'

export interface FocusWordsProps {
  /** The sentence; each word gets its turn in focus. */
  text?: string
  /** How long the focus rests on each word, in ms. */
  interval?: number
  /** Blur on the words out of focus, in px. */
  blur?: number
  /** Never moves on its own: the focus only goes where the mouse is. */
  manual?: boolean
  /** Holds the focus where it is. */
  paused?: boolean
  className?: string
}

/**
 * A sentence whose words sit out of focus while a frame of four corners moves
 * from one word to the next and brings it into focus. It moves on its own, and
 * as soon as the mouse is over the area the focus follows the mouse (the word
 * nearest to it) until the mouse leaves; with `manual` it never moves alone.
 * The text is plain text for screen readers. With reduced motion nothing is
 * blurred and the frame jumps instead of gliding.
 */
export function FocusWords({
  text = 'Foco no que importa',
  interval = 1200,
  blur = 4,
  manual = false,
  paused = false,
  className = '',
}: FocusWordsProps) {
  const reduce = useReducedMotionConfig() ?? false
  const words = text.split(/\s+/).filter(Boolean)
  const [active, setActive] = useState(0)
  const [box, setBox] = useState({ x: 0, y: 0, w: 0, h: 0 })
  const root = useRef<HTMLParagraphElement>(null)
  const refs = useRef<Array<HTMLSpanElement | null>>([])
  const inside = useRef(false)

  useEffect(() => {
    if (manual || paused || words.length < 2) return
    const t = setInterval(() => {
      if (!inside.current) setActive((i) => (i + 1) % words.length)
    }, interval)
    return () => clearInterval(t)
  }, [manual, paused, interval, words.length])

  // Measure the word in focus (and again on resize).
  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[active % Math.max(1, words.length)]
      if (el) setBox({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (root.current) ro.observe(root.current)
    return () => ro.disconnect()
  }, [active, text, words.length])

  /** The focus goes to the word nearest to the mouse (the scale of a reduced card is undone). */
  const follow = (e: React.PointerEvent) => {
    const el = root.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    const k = r.width / (el.offsetWidth || r.width)
    const x = (e.clientX - r.left) / k
    const y = (e.clientY - r.top) / k
    inside.current = true
    let best = 0
    let near = Infinity
    refs.current.forEach((w, i) => {
      if (!w) return
      const d = Math.hypot(x - (w.offsetLeft + w.offsetWidth / 2), (y - (w.offsetTop + w.offsetHeight / 2)) * 2)
      if (d < near) {
        near = d
        best = i
      }
    })
    setActive(best)
  }

  const corner = 'absolute size-3 border-primary-emphasis'
  return (
    <div onPointerMove={follow} onPointerLeave={() => (inside.current = false)} className="grid min-h-44 w-full place-items-center">
    <p ref={root} className={`relative flex flex-wrap justify-center gap-x-4 gap-y-2 text-3xl font-semibold tracking-tight text-fg select-none ${className}`}>
      <span className="sr-only">{text}</span>
      {words.map((word, i) => (
        <motion.span
          key={i}
          aria-hidden
          ref={(el) => {
            refs.current[i] = el
          }}
          animate={{ filter: reduce || i === active ? 'blur(0px)' : `blur(${blur}px)`, opacity: i === active ? 1 : 0.55 }}
          transition={{ duration: reduce ? 0 : 0.4 }}
          className="relative px-1"
        >
          {word}
        </motion.span>
      ))}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute top-0 left-0"
        initial={false}
        animate={{ x: box.x - 6, y: box.y - 4, width: box.w + 12, height: box.h + 8 }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 30 }}
      >
        <span className={`${corner} top-0 left-0 border-t-2 border-l-2`} />
        <span className={`${corner} top-0 right-0 border-t-2 border-r-2`} />
        <span className={`${corner} bottom-0 left-0 border-b-2 border-l-2`} />
        <span className={`${corner} right-0 bottom-0 border-r-2 border-b-2`} />
      </motion.span>
    </p>
    </div>
  )
}
