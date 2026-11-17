import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { motion, useReducedMotionConfig, useScroll, useSpring, useTransform } from 'motion/react'

export interface ContainerScrollProps {
  /** Heading above the screen; it rises a little as you scroll. */
  title: ReactNode
  /** What the screen shows: a screenshot, a video or a live interface. */
  children: ReactNode
  /** Tilt of the screen before the scroll starts, in degrees. */
  tilt?: number
  /** How far the heading rises over the whole scroll, in px. */
  rise?: number
  /** Milliseconds the screen takes to catch up with the scroll; 0 follows it at once. */
  lag?: number
  /** The element that scrolls. Leave it out to follow the page. */
  scrollContainer?: RefObject<HTMLElement | null>
  className?: string
}

/** Box shadow of the device: six layers, from a tight edge to a wide soft glow. */
const DEVICE_SHADOW = '0 0 #0000004d, 0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026, 0 149px 60px #0000000a, 0 233px 65px #00000003'

/**
 * A screen that lies tilted back in 3D and straightens up as the page
 * scrolls, while the heading above it rises. The scroll drives every frame
 * (no timers), so scrolling back plays it in reverse. In narrow spaces the
 * screen starts smaller and grows instead of shrinking.
 */
export function ContainerScroll({
  title,
  children,
  tilt = 20,
  rise = 100,
  lag = 0,
  scrollContainer,
  className = '',
}: ContainerScrollProps) {
  const section = useRef<HTMLDivElement>(null)
  const still = useReducedMotionConfig() ?? false
  // Narrow by the width this section really has (a column, a preview), not by the window.
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const el = section.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width <= 768))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // 0 while the section's top is at (or below) the top of the view, 1 once its bottom reaches the bottom.
  const { scrollYProgress } = useScroll({ target: section, container: scrollContainer })
  // With a lag, a critically damped spring trails the scroll and settles in about `lag` ms
  // (natural frequency 5.8 / seconds: within 2% of the target by then).
  const w = 5800 / Math.max(lag, 1)
  const trailing = useSpring(scrollYProgress, { stiffness: w * w, damping: 2 * w, restDelta: 0.0005 })
  const progress = lag > 0 ? trailing : scrollYProgress
  const rotateX = useTransform(progress, [0, 1], [still ? 0 : tilt, 0])
  const scale = useTransform(progress, [0, 1], still ? [1, 1] : narrow ? [0.7, 0.9] : [1.05, 1])
  const y = useTransform(progress, [0, 1], [0, still ? 0 : -rise])

  return (
    <div ref={section} className={`@container ${className}`}>
      <div className="relative flex h-240 items-center justify-center p-2 @3xl:h-320 @3xl:p-20">
        <div className="relative w-full py-10 @3xl:py-40" style={{ perspective: '1000px' }}>
          <motion.div style={{ y }} className="mx-auto max-w-5xl text-center">
            {title}
          </motion.div>
          <motion.div
            style={{ rotateX, scale, boxShadow: DEVICE_SHADOW }}
            className="mx-auto -mt-12 h-120 w-full max-w-5xl rounded-[30px] border-4 border-border-strong bg-surface-elevated p-2 @3xl:h-160 @3xl:p-6"
          >
            <div className="size-full overflow-hidden rounded-2xl bg-muted @3xl:p-4">{children}</div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
