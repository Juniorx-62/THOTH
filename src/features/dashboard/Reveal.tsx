import { useEffect, useState, type ReactNode } from 'react'
import { useReducedMotionPreference } from '~/components/app/preferences'
import { useHydrated } from '~/lib/use-hydrated'
import { useInView } from '~/lib/use-in-view'
import { cn } from '~/lib/utils'

/**
 * Fades its content up the first time it scrolls into view. Server HTML is
 * always visible (no JS, no hidden content); reduced motion skips the effect.
 */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.12 })
  const hydrated = useHydrated()
  const reduced = useReducedMotionPreference()
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (inView) setSeen(true)
  }, [inView])
  const hidden = hydrated && !reduced && !seen
  return (
    <div
      ref={ref}
      className={cn('transition-[opacity,translate] duration-700 ease-emphasized', hidden && 'translate-y-4 opacity-0', className)}
      style={seen && delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  )
}
