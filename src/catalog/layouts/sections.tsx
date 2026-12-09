import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type FocusEvent, type ReactNode, createContext, useContext, type ComponentProps } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { PauseIcon, PlayIcon } from '@hugeicons/core-free-icons'
import { animate, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotionConfig, useTransform, type MotionValue } from 'motion/react'
import { Button } from '../components/button/Button'
import { SegmentedControl } from '../components/segmented/SegmentedControl'
import { Tooltip } from '../components/tooltip/Tooltip'

/**
 * Shared pieces of the website-section screens (hero, pricing, footer…): the
 * variation switcher, headings, number formats and the small motion helpers
 * (marquee, count-up, rolling digits, autoplay with pause). Everything that
 * moves on its own stops off screen, pauses on hover or focus, offers a pause
 * button and stays still with reduced motion.
 */

export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/** useLayoutEffect in the browser, useEffect on the server (no SSR warning). */
export const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

const brlFormat = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const intFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })
/** R$ 1.234,56 */
export const brl = (n: number) => brlFormat.format(n)
/** 1.234 */
export const int = (n: number) => intFormat.format(Math.round(n))

/* ---------------------------------------------------------------------- */
/* Variations                                                              */
/* ---------------------------------------------------------------------- */

export interface SectionVariant {
  id: string
  /** Short name in the switcher, e.g. "Janela do produto". */
  label: string
  /** One sentence beside the switcher: what this variation shows and does. */
  description: string
  Component: ComponentType
}

/**
 * The screen's own toolbar: a segmented control that swaps one variation of
 * the section for another. Each variation mounts fresh, so its state (forms,
 * tabs, carts) starts over. The description says what the variation does.
 */
export function SectionVariants({ variants, label = 'Variação' }: { variants: SectionVariant[]; label?: string }) {
  const [active, setActive] = useState(variants[0]?.id ?? '')
  const current = variants.find((v) => v.id === active) ?? variants[0]
  if (!current) return null
  const Current = current.Component
  return (
    <div className="@container flex min-h-full flex-col bg-background text-fg">
      <div className="flex flex-col gap-1.5 border-b border-border bg-background-subtle px-4 py-2.5 @4xl:flex-row @4xl:items-center @4xl:gap-4 @4xl:px-6">
        {/* The tabs keep their size: when the screen is narrower than they are, they scroll sideways instead of being cut off. */}
        <div className="-mx-1 max-w-full shrink-0 overflow-x-auto px-1 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <SegmentedControl
            label={label}
            size="sm"
            value={current.id}
            onValueChange={setActive}
            options={variants.map((v) => ({ value: v.id, label: v.label }))}
            className="w-max"
          />
        </div>
        <p className="min-w-0 text-xs text-fg-muted" aria-live="polite">
          {current.description}
        </p>
      </div>
      {/* Taller than the section (full screen): the section sits in the middle of what is left, not stuck to the top. */}
      <div key={current.id} className="flex flex-1 flex-col justify-center">
        <Current />
      </div>
    </div>
  )
}

/** Eyebrow, title and supporting line of a section. `level={1}` for the page's main heading (heroes). */
export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = 'start',
  level = 2,
  className,
}: {
  id?: string
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  align?: 'start' | 'center'
  level?: 1 | 2
  className?: string
}) {
  const Heading = level === 1 ? 'h1' : 'h2'
  return (
    <div className={cx('flex flex-col gap-3', align === 'center' && 'mx-auto max-w-2xl items-center text-center', className)}>
      {eyebrow && <span className="inscription text-fg-subtle">{eyebrow}</span>}
      <Heading id={id} className={cx('font-semibold tracking-tight text-balance', level === 1 ? 'text-3xl @5xl:text-4xl' : 'text-2xl')}>
        {title}
      </Heading>
      {description && <p className="max-w-2xl text-base text-fg-muted">{description}</p>}
    </div>
  )
}

/* The THOTH mark (brand/geometry.ts): crescent and diamond, then the wordmark. Copied here because screens are exported without brand/. */
const THOTH_MARK_BODY = 'M11.92 1.67A12.5 12.5 0 1 0 26.33 16.08A10.2 10.2 0 0 1 11.92 1.67Z'
const THOTH_MARK_ACCENT = 'M19.6 4L24 8.4L19.6 12.8L15.2 8.4Z'
const thothT = (x: number) => `M${x} 0h17v3.2h-6.9V20h-3.2V3.2H${x}Z`
const thothH = (x: number) => `M${x} 0h3.2v8.45h10V0h3.2v20h-3.2v-8.45h-10V20H${x}Z`
const thothO = (cx: number) => `M${cx} -0.6a10.6 10.6 0 1 1 0 21.2a10.6 10.6 0 0 1 0-21.2Zm0 3.35a7.25 7.25 0 1 0 0 14.5a7.25 7.25 0 0 0 0-14.5Z`
const THOTH_WORDMARK = [thothT(0), thothH(20.8), thothO(52.4), thothT(66.4), thothH(87.2)].join('')

/**
 * The official THOTH logo (symbol and wordmark), for the brand slot of a demo
 * screen: header, footer, sign-in. The crescent and the wordmark take the text
 * colour, so the logo reads on the light and the dark theme; the diamond keeps
 * the accent colour. `name` is kept for the screens that pass the demo company's
 * name, but the picture is always the THOTH mark.
 */
export function BrandMark({ className }: { name?: string; className?: string }) {
  return (
    <span role="img" aria-label="THOTH" className={cx('inline-flex items-center gap-2 text-fg', className)}>
      <svg viewBox="0 0 28 28" aria-hidden className="size-6 shrink-0">
        <path d={THOTH_MARK_ACCENT} className="fill-accent" />
        <path d={THOTH_MARK_BODY} fillRule="evenodd" className="fill-current" />
      </svg>
      <svg viewBox="0 -0.6 103.6 21.2" aria-hidden className="h-3.5 w-auto shrink-0">
        <path d={THOTH_WORDMARK} fillRule="evenodd" className="fill-current" />
      </svg>
    </span>
  )
}

/* ---------------------------------------------------------------------- */
/* Scrolling inside the page or the preview frame                          */
/* ---------------------------------------------------------------------- */

/** The nearest ancestor that scrolls vertically, or null when it is the page itself. */
export function scrollParent(el: HTMLElement | null): HTMLElement | null {
  let box = el?.parentElement ?? null
  while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement
  return box
}

/**
 * Scrolls the nearest scrolling box (the page, or the preview frame in the
 * gallery) so `el` starts `offset` px below its top, e.g. under a sticky header.
 * On a real page, anchor links with scroll-margin-top do the same job.
 */
export function scrollToElement(el: HTMLElement | null, offset = 72) {
  if (!el) return
  const box = scrollParent(el)
  const target = box ?? document.scrollingElement
  if (!target) return
  // The preview frame is scaled down: convert screen pixels back to the frame's own.
  const scale = box ? box.getBoundingClientRect().height / box.offsetHeight || 1 : 1
  const top = (el.getBoundingClientRect().top - (box?.getBoundingClientRect().top ?? 0)) / scale + target.scrollTop - offset
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!el.closest('[data-motion="reduce"]')
  target.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' })
}

/**
 * Which of the sections (by element id) is being read: the first one inside a
 * band near the top of the scrolling box. Use it for "you are here" marks.
 */
export function useScrollSpy(ids: string[], rootMargin = '-20% 0px -70% 0px') {
  const [active, setActive] = useState(ids[0] ?? '')
  const key = ids.join('|')
  useEffect(() => {
    const list = key ? key.split('|') : []
    const els = list.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e)
    if (!els.length) return
    const seen = new Map<string, boolean>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting)
        const first = list.find((id) => seen.get(id))
        if (first) setActive(first)
      },
      { root: scrollParent(els[0]), rootMargin },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [key, rootMargin])
  return [active, setActive] as const
}

/* ---------------------------------------------------------------------- */
/* Motion helpers                                                          */
/* ---------------------------------------------------------------------- */

/** Play and pause for anything that moves by itself. Hidden with reduced motion, when nothing moves. */
export function PauseButton({ paused, onPausedChange, className }: { paused: boolean; onPausedChange: (paused: boolean) => void; className?: string }) {
  const reduce = useReducedMotionConfig() ?? false
  if (reduce) return null
  const label = paused ? 'Retomar o movimento' : 'Pausar o movimento'
  return (
    <Tooltip content={label}>
      <Button size="icon-sm" variant="ghost" aria-label={label} onClick={() => onPausedChange(!paused)} className={className}>
        <HugeiconsIcon icon={paused ? PlayIcon : PauseIcon} aria-hidden />
      </Button>
    </Tooltip>
  )
}

/**
 * Moves through `count` items every `interval` ms. It only runs while the
 * element behind `ref` is on screen, not paused and not with reduced motion.
 * `progress` (0 → 1) is the time spent on the current item, for progress bars:
 * `style={{ scaleX: progress }}`. `setIndex` jumps to an item and restarts the timer.
 */
export function useAutoplay<T extends HTMLElement = HTMLDivElement>(count: number, { interval = 5000, paused = false }: { interval?: number; paused?: boolean } = {}) {
  const ref = useRef<T>(null)
  const inView = useInView(ref)
  const reduce = useReducedMotionConfig() ?? false
  const [index, setCurrent] = useState(0)
  const progress = useMotionValue(0)
  const running = !paused && !reduce && inView && count > 1

  useAnimationFrame((_, delta) => {
    if (!running) return
    const next = progress.get() + delta / interval
    if (next >= 1) {
      progress.set(0)
      setCurrent((i) => (i + 1) % count)
    } else progress.set(next)
  })

  const setIndex = (i: number) => {
    progress.set(0)
    setCurrent(((i % count) + count) % count)
  }
  return { ref, index, setIndex, progress, running, reduce }
}

export interface MarqueeProps {
  children: ReactNode
  direction?: 'left' | 'right' | 'up' | 'down'
  /** Pixels per second. */
  speed?: number
  /** Space between the copies, in px (use the same gap between the items inside). */
  gap?: number
  paused?: boolean
  /** Stop while the pointer rests on it or focus is inside it, so things can be read and clicked. */
  pauseOnHover?: boolean
  /** Fade the edges where the items come in and go out. */
  fade?: boolean
  className?: string
}

/**
 * An endless strip: copies of the same content side by side (or stacked), moved
 * by a frame loop. Only the first copy is read by screen readers and reachable
 * with Tab; the others are inert. With reduced motion it is a still list.
 * Vertical strips need a height from the parent (`className="h-96"`).
 */
export function Marquee({ children, direction = 'left', speed = 40, gap = 16, paused = false, pauseOnHover = true, fade = true, className }: MarqueeProps) {
  const vertical = direction === 'up' || direction === 'down'
  const reduce = useReducedMotionConfig() ?? false
  const root = useRef<HTMLDivElement>(null)
  const first = useRef<HTMLDivElement>(null)
  const inView = useInView(root)
  const [held, setHeld] = useState(false)
  const [copies, setCopies] = useState(2)
  const offset = useMotionValue(0)
  const size = useRef(0)

  useEffect(() => {
    const box = root.current
    const el = first.current
    if (!box || !el) return
    const measure = () => {
      const one = (vertical ? el.offsetHeight : el.offsetWidth) + gap
      const room = vertical ? box.offsetHeight : box.offsetWidth
      size.current = one
      // Enough copies to cover the box while one of them slides out.
      setCopies(one > 0 ? Math.max(2, Math.ceil(room / one) + 1) : 2)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(box)
    ro.observe(el)
    return () => ro.disconnect()
  }, [vertical, gap])

  const running = !reduce && !paused && !(pauseOnHover && held) && inView
  useAnimationFrame((_, delta) => {
    if (!running || !size.current) return
    const sign = direction === 'left' || direction === 'up' ? -1 : 1
    let next = offset.get() + (sign * speed * delta) / 1000
    // Stay within one copy: when a copy has slid out, the next one is exactly in its place.
    if (next <= -size.current) next += size.current
    if (next > 0) next -= size.current
    offset.set(next)
  })
  const x = useTransform(offset, (v) => (vertical ? 0 : v))
  const y = useTransform(offset, (v) => (vertical ? v : 0))

  const mask = fade
    ? vertical
      ? '[mask-image:linear-gradient(to_bottom,transparent,#000_12%,#000_88%,transparent)]'
      : '[mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]'
    : ''

  if (reduce) {
    return (
      <div className={cx(vertical ? 'overflow-hidden' : 'overflow-x-auto', className)}>
        <div className={cx('flex', vertical ? 'flex-col' : 'flex-wrap justify-center')} style={{ gap }}>
          {children}
        </div>
      </div>
    )
  }

  const hold = pauseOnHover
    ? {
        onPointerEnter: () => setHeld(true),
        onPointerLeave: () => setHeld(false),
        onFocus: () => setHeld(true),
        onBlur: (e: FocusEvent) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false)
        },
      }
    : {}

  return (
    <div ref={root} className={cx('overflow-hidden', mask, className)} {...hold}>
      <motion.div className={cx('flex', vertical ? 'h-max w-full flex-col' : 'w-max')} style={{ x, y, gap }}>
        {Array.from({ length: copies }, (_, i) => (
          <div
            key={i}
            ref={i === 0 ? first : undefined}
            aria-hidden={i > 0 || undefined}
            inert={i > 0 || undefined}
            className={cx('flex shrink-0', vertical && 'flex-col')}
            style={{ gap }}
          >
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  )
}

const easeOut: [number, number, number, number] = [0.16, 1, 0.3, 1]

/**
 * A number that counts up from zero the first time it comes into view. The
 * server, screen readers and reduced motion get the final number straight away.
 */
export function CountUp({ value, format = int, duration = 1.4, className }: { value: number; format?: (v: number) => string; duration?: number; className?: string }) {
  const reduce = useReducedMotionConfig() ?? false
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const current = useMotionValue(value)
  const text = useTransform(current, (v) => format(v))

  // Before the first paint in the browser: start from zero (the server showed the final number).
  useIsoLayoutEffect(() => {
    if (!reduce) current.set(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (reduce) {
      current.set(value)
      return
    }
    if (!inView) return
    const run = animate(current, value, { duration, ease: easeOut })
    return () => run.stop()
  }, [inView, reduce, value, duration, current])

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{format(value)}</span>
      <motion.span aria-hidden>{text}</motion.span>
    </span>
  )
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

/**
 * A number whose digits roll like an odometer whenever the value changes
 * (a counter that ticks, a total that grows). Tabular figures keep it steady.
 */
export function RollingNumber({ value, format = int, className }: { value: number; format?: (v: number) => string; className?: string }) {
  const text = format(value)
  return (
    <span className={cx('inline-flex tabular-nums', className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        {Array.from(text).map((ch, i) =>
          // Keys count from the right, so units stay units when the number grows.
          /\d/.test(ch) ? (
            <RollingDigit key={text.length - i} digit={Number(ch)} />
          ) : (
            <span key={`${text.length - i}-${ch}`} className="whitespace-pre">
              {ch}
            </span>
          ),
        )}
      </span>
    </span>
  )
}

function RollingDigit({ digit }: { digit: number }) {
  return (
    <span className="relative inline-block h-[1lh] overflow-hidden">
      <span className="invisible">0</span>
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col items-center"
        animate={{ y: `${-digit * 10}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      >
        {DIGITS.map((n) => (
          <span key={n} className="block h-[1lh]">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  )
}

/** A bar that fills with `progress` (0 → 1), e.g. the time left on an autoplaying slide. */
export function ProgressLine({ progress, className }: { progress: MotionValue<number>; className?: string }) {
  return (
    <span aria-hidden className={cx('block h-0.5 overflow-hidden rounded-full bg-border', className)}>
      <motion.span className="block h-full origin-left bg-primary" style={{ scaleX: progress }} />
    </span>
  )
}

/** Nível do título principal da tela: `h1` no seu projeto; a prévia do laboratório, que já tem o próprio `h1`, pede `h2`. */
export const ScreenTitleLevel = createContext<'h1' | 'h2'>('h1')

export function ScreenTitle(props: ComponentProps<'h1'>) {
  const Tag = useContext(ScreenTitleLevel)
  return <Tag {...props} />
}
