import { Fragment, useEffect, useRef } from 'react'
import { motion, useReducedMotionConfig, useScroll, useTransform, type MotionValue } from 'motion/react'

export interface ScrollTextRevealProps {
  text?: string
  /** Opacity of a word before the scroll reaches it, 0 to 1. */
  dim?: number
  /** Blur of a word before it lights up, in px (0 keeps it sharp). */
  blur?: number
  /** How a word lights up, as a CSS transition: duration and delay in ms, and the curve. */
  duration?: number
  delay?: number
  easing?: string
  /** Where the box starts, 0 to 1 of its scroll (0 is the top). */
  start?: number
  className?: string
}

/**
 * The words light up one by one as the box scrolls, at reading pace, and dim
 * again when it scrolls back. The progress is this box's own scroll (useScroll
 * with a container); for the page's scroll, drop the container. With reduced
 * motion the words still follow the scroll, without the fade.
 */
export function ScrollTextReveal({
  text = 'Cada palavra acende quando chega a vez dela. Role devagar e veja o texto ganhar vida, uma ideia de cada vez.',
  dim = 0.18,
  blur = 0,
  duration = 260,
  delay = 0,
  easing = 'cubic-bezier(0.2, 0, 0, 1)',
  start = 0,
  className = '',
}: ScrollTextRevealProps) {
  const box = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ container: box })
  const reduce = useReducedMotionConfig() ?? false
  const words = text.split(/\s+/).filter(Boolean)
  const fade = reduce ? 'none' : `opacity ${duration}ms ${easing} ${delay}ms, filter ${duration}ms ${easing} ${delay}ms`

  useEffect(() => {
    const el = box.current
    if (el && start) el.scrollTop = Math.round((el.scrollHeight - el.clientHeight) * start)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      ref={box}
      tabIndex={0}
      aria-label="Texto com rolagem. Role para revelar as palavras."
      className={`h-48 w-[min(340px,90vw)] max-w-full overflow-y-auto rounded-2xl border border-border-strong bg-surface outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      {/* A tall track to scroll through; the text stays pinned meanwhile. */}
      <div className="h-[340%]">
        <div className="sticky top-0 flex h-48 items-center px-6">
          <p className="text-lg leading-snug font-semibold tracking-tight text-fg">
            {words.map((word, i) => (
              <Fragment key={i}>
                <Word progress={scrollYProgress} at={0.05 + (i / words.length) * 0.9} dim={dim} blur={reduce ? 0 : blur} fade={fade}>
                  {word}
                </Word>
                {i < words.length - 1 && ' '}
              </Fragment>
            ))}
          </p>
        </div>
      </div>
    </div>
  )
}

function Word({ children, progress, at, dim, blur, fade }: { children: string; progress: MotionValue<number>; at: number; dim: number; blur: number; fade: string }) {
  // Lit once the scroll passes this word's spot; the CSS transition smooths the change.
  const opacity = useTransform(progress, (v) => (v >= at ? 1 : dim))
  const filter = useTransform(progress, (v) => (v >= at || !blur ? 'blur(0px)' : `blur(${blur}px)`))
  return <motion.span style={{ opacity, filter, transition: fade }}>{children}</motion.span>
}
