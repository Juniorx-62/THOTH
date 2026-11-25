import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/**
 * Pieces shared by the authored sites (each one a whole site with its own art
 * direction, copy and photos, not a stack of generic sections).
 */
export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/**
 * Fades its content up when it scrolls into view. It shows at once for reduced
 * motion, in a still picture (an inert ancestor: the gallery cards) and where
 * IntersectionObserver is missing, so nothing is ever left invisible.
 */
export function Reveal({ children, delay = 0, className, as: Tag = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'section' | 'article' }) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || el.closest('[inert]') || !('IntersectionObserver' in window)) {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const style: CSSProperties = { transitionDelay: shown ? `${delay}ms` : '0ms' }
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} style={style} className={cx('transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none', shown ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0', className)}>
      {children}
    </Tag>
  )
}

/** A small label above a heading: number and name of the section. */
export const Eyebrow = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cx('text-xs font-medium tracking-[0.14em] uppercase', className)}>{children}</p>
)

/** Questions and answers in <details>, coloured by the site that uses it. */
export function Faq({ items, muted, line, accent }: { items: Array<[string, string]>; muted: string; line: string; accent?: string }) {
  return (
    <div className="divide-y" style={{ borderColor: line }}>
      {items.map(([q, a]) => (
        <details key={q} className="group py-5" style={{ borderColor: line }}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium outline-none focus-visible:underline">
            {q}
            <span aria-hidden className="text-xl leading-none transition-transform group-open:rotate-45" style={accent ? { color: accent } : undefined}>+</span>
          </summary>
          <p className="mt-3 max-w-xl text-sm leading-relaxed" style={{ color: muted }}>{a}</p>
        </details>
      ))}
    </div>
  )
}

/** The photo folders the authored sites draw from. */
export const photo = (path: string) => `/fotos/${path}.webp`

/**
 * Writes `--p` (0 to 1) on the element while it scrolls into view: 0 when its top
 * edge is at the bottom of the screen, 1 once it has risen `span` of the screen.
 * Stays at `rest` for reduced motion and in still pictures.
 */
export function useScrollVar<T extends HTMLElement>(span = 0.7, rest = 1) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || el.closest('[inert]')) {
      el.style.setProperty('--p', String(rest))
      return
    }
    let raf = 0
    const tick = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight || 800
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * span)))
      el.style.setProperty('--p', p.toFixed(3))
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    tick()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [span, rest])
  return ref
}
