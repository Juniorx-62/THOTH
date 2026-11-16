import { Children, useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon, PauseIcon, PlayIcon } from '@hugeicons/core-free-icons'
import { useReducedMotionConfig } from 'motion/react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface CarouselProps {
  /** Each child is one slide. */
  children: ReactNode
  /** Accessible name, e.g. "Destinos para o verão". */
  label: string
  /** Visible heading above the slides (optional). */
  title?: ReactNode
  /** Slides side by side on wide containers; narrow ones always show one. */
  perView?: 1 | 2 | 3
  /** Shows the edge of the next slide, a hint that there is more. */
  peek?: boolean
  /** Space between slides, in px. */
  gap?: number
  /** "Next" on the last slide goes back to the first. */
  loop?: boolean
  /** Moves on by itself; pauses on hover and stops when focus enters. Starts paused with reduced motion. */
  autoplay?: boolean
  /** Time on each slide during autoplay, in ms. */
  interval?: number
  showArrows?: boolean
  showDots?: boolean
  onIndexChange?: (index: number) => void
  className?: string
}

/**
 * Reduced motion from the OS or from a surrounding <MotionConfig reducedMotion="always">.
 * The OS setting is read after mount, so the server HTML and the first render match.
 */
function usePrefersReducedMotion() {
  const config = useReducedMotionConfig()
  const [os, setOs] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setOs(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return os || Boolean(config)
}

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))

/**
 * Carousel on native scroll snap: swipe on touch screens, arrows and dots,
 * the keyboard arrows, optional autoplay with a pause button. Follows the
 * WAI-ARIA carousel pattern (slides are named groups, "1 de 5").
 */
export function Carousel({
  children,
  label,
  title,
  perView = 1,
  peek = false,
  gap = 16,
  loop = false,
  autoplay = false,
  interval = 5000,
  showArrows = true,
  showDots = true,
  onIndexChange,
  className,
}: CarouselProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const reduce = usePrefersReducedMotion()
  const slides = Children.toArray(children)
  const n = slides.length
  const track = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const [pages, setPages] = useState(n)
  const [playing, setPlaying] = useState(autoplay)
  const [hovered, setHovered] = useState(false)
  const [visible, setVisible] = useState(true)
  const [announcement, setAnnouncement] = useState('')
  const [cycle, setCycle] = useState(0)
  const auto = useRef(false)

  // Reduced motion: never start on its own (the play button still works).
  useEffect(() => {
    if (reduce) setPlaying(false)
  }, [reduce])
  useEffect(() => setPlaying(autoplay && !reduce), [autoplay]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Scroll offsets each slide snaps to; the last ones may share the end of the track. */
  const positions = useCallback(() => {
    const el = track.current
    if (!el) return [] as number[]
    const kids = [...el.children] as HTMLElement[]
    const first = kids[0]?.offsetLeft ?? 0
    const max = el.scrollWidth - el.clientWidth
    return kids.map((k) => Math.min(k.offsetLeft - first, max))
  }, [])

  // Track which slide is in view, from the scroll position (swipes included).
  useEffect(() => {
    const el = track.current
    if (!el) return
    let frame = 0
    const measure = () => {
      const pos = positions()
      // Slides that can't reach the start (the last ones, with several per view) share one stop.
      let count = pos.length ? 1 : 0
      for (let i = 1; i < pos.length; i++) if (pos[i] - pos[i - 1] > 1) count++
      let best = 0
      pos.forEach((p, i) => {
        if (Math.abs(p - el.scrollLeft) < Math.abs(pos[best] - el.scrollLeft) - 0.5) best = i
      })
      setPages(Math.max(1, count))
      setIndex(Math.min(best, Math.max(0, count - 1)))
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    measure()
    el.addEventListener('scroll', onScroll, { passive: true })
    const ro = new ResizeObserver(onScroll)
    ro.observe(el)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('scroll', onScroll)
      ro.disconnect()
    }
  }, [n, perView, peek, gap, positions])

  // Announce slide changes the person caused; stay quiet on load and during autoplay.
  const shown = useRef(index)
  useEffect(() => {
    if (shown.current === index) return
    shown.current = index
    onIndexChange?.(index)
    if (!auto.current) setAnnouncement(`Slide ${index + 1} de ${pages}`)
    auto.current = false
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  const goTo = useCallback(
    (i: number, fromAutoplay = false) => {
      const el = track.current
      if (!el) return
      const target = loop || fromAutoplay ? (i + pages) % pages : Math.max(0, Math.min(pages - 1, i))
      auto.current = fromAutoplay
      el.scrollTo({ left: positions()[target] ?? 0, behavior: reduce ? 'auto' : 'smooth' })
    },
    [loop, pages, positions, reduce],
  )

  // Autoplay: one timer per slide; hover pauses, a hidden tab or an off-screen carousel waits.
  useEffect(() => {
    const el = root.current
    if (!el || !autoplay) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && document.visibilityState === 'visible'), { threshold: 0.3 })
    io.observe(el)
    const onVisibility = () => setVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [autoplay])
  const running = playing && !hovered && visible && pages > 1
  useEffect(() => {
    if (!running) return
    setCycle((c) => c + 1)
    const t = setTimeout(() => goTo(index + 1, true), interval)
    return () => clearTimeout(t)
  }, [running, index, interval, goTo])

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (isTyping(e.target)) return
    if (e.key === 'ArrowRight') goTo(index + 1)
    else if (e.key === 'ArrowLeft') goTo(index - 1)
    else if (e.key === 'Home') goTo(0)
    else if (e.key === 'End') goTo(pages - 1)
    else return
    e.preventDefault()
  }

  const narrow = peek ? `calc((100% - ${gap}px) / 1.15)` : '100%'
  const basis = (count: number) => (peek ? `calc((100% - ${count * gap}px) / ${count + 0.15})` : `calc((100% - ${(count - 1) * gap}px) / ${count})`)
  const vars = { '--slide-sm': narrow, '--slide-md': basis(Math.min(perView, 2)), '--slide-lg': basis(perView), gap } as CSSProperties
  const atStart = !loop && index === 0
  const atEnd = !loop && index >= pages - 1
  const button =
    'grid size-8 shrink-0 place-items-center rounded-full border border-border bg-surface text-fg-muted transition-colors outline-offset-2 hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4'

  return (
    <section
      ref={root}
      aria-roledescription="carrossel"
      aria-label={label}
      onKeyDown={onKeyDown}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      // Keyboard focus entering the carousel stops autoplay; the play button starts it again.
      onFocus={(e) => {
        if (e.target instanceof HTMLElement && e.target.matches(':focus-visible')) setPlaying(false)
      }}
      className={cx('@container flex w-full min-w-0 flex-col gap-3', className)}
    >
      {(title || showArrows || autoplay) && (
        <div className="flex min-h-8 items-center gap-2">
          <div className="min-w-0 flex-1">{title}</div>
          {autoplay && pages > 1 && (
            <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pausar a troca automática' : 'Retomar a troca automática'} className={button}>
              {playing ? <HugeiconsIcon icon={PauseIcon} aria-hidden /> : <HugeiconsIcon icon={PlayIcon} aria-hidden />}
            </button>
          )}
          {showArrows && pages > 1 && (
            <>
              <button type="button" aria-controls={`${uid}-track`} aria-label="Slide anterior" disabled={atStart} onClick={() => goTo(index - 1)} className={button}>
                <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />
              </button>
              <button type="button" aria-controls={`${uid}-track`} aria-label="Próximo slide" disabled={atEnd} onClick={() => goTo(index + 1)} className={button}>
                <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />
              </button>
            </>
          )}
        </div>
      )}
      <p id={`${uid}-help`} className="sr-only">
        Use as setas para a esquerda e para a direita para trocar de slide.
      </p>
      <div
        ref={track}
        id={`${uid}-track`}
        role="group"
        tabIndex={0}
        aria-label="Slides"
        aria-describedby={`${uid}-help`}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-2xl outline-offset-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-scrollbar]:hidden"
        style={vars}
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${n}`}
            className="min-w-0 shrink-0 snap-start basis-(--slide-sm) @lg:basis-(--slide-md) @3xl:basis-(--slide-lg)"
          >
            {slide}
          </div>
        ))}
      </div>
      {showDots && pages > 1 && (
        <div role="group" aria-label="Escolher slide" className="flex flex-wrap items-center justify-center">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ir para o slide ${i + 1}`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => goTo(i)}
              className="group grid h-6 min-w-6 place-items-center rounded-full outline-offset-0 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span
                className={cx(
                  'relative block h-1.5 overflow-hidden rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none',
                  i === index ? 'w-6 bg-border-strong' : 'w-1.5 bg-border-strong group-hover:bg-fg-subtle',
                )}
              >
                {i === index && (
                  <span
                    key={running ? cycle : 'still'}
                    className="absolute inset-y-0 left-0 rounded-full bg-fg"
                    style={running ? { width: '100%', animation: `carousel-progress ${interval}ms linear both` } : { width: '100%' }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      )}
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </p>
      {autoplay && <style>{'@keyframes carousel-progress{from{transform:translateX(-100%)}to{transform:translateX(0)}}'}</style>}
    </section>
  )
}
