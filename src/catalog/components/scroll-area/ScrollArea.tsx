import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { useReducedMotionConfig } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon } from '@hugeicons/core-free-icons'
import { JUMP_THRESHOLD, badgeText, isAwayFromEnd, jumpName } from './jump'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

type Axis = 'x' | 'y'

export interface ScrollAreaProps {
  children: ReactNode
  /** Which way the content scrolls. */
  orientation?: 'vertical' | 'horizontal' | 'both'
  /** When the custom scrollbar shows: on hover and while scrolling, only while scrolling, or always. */
  scrollbar?: 'hover' | 'scroll' | 'always'
  /** Hint that there is more content: a soft shadow, a fade of the content itself, or nothing. */
  edges?: 'shadow' | 'fade' | 'none'
  /** Thickness of the scrollbar. */
  size?: 'sm' | 'md'
  /** Names the scrolling region for screen readers (and makes it a landmark). */
  'aria-label'?: string
  /** Classes for the outer box: set the height or max-height here (h-72, max-h-96…). */
  className?: string
  /** Classes for the scrolling element. */
  viewportClassName?: string
  /**
   * Round "go to the end" button that shows when the view is far from the end
   * (more than `jumpThreshold` px) and takes the person back. Vertical only.
   */
  jumpToEnd?: boolean
  /** Accessible name of the jump button. */
  jumpLabel?: string
  /** How many items arrived while the person was away from the end: shown as a badge and spoken in the button name. */
  newCount?: number
  /** Describes the new items for screen readers ("3 mensagens novas"). */
  jumpNewLabel?: (count: number) => string
  /** Distance from the end, in px, beyond which the button shows. */
  jumpThreshold?: number
  /** Called when the view leaves or reaches the end (within `jumpThreshold`). Use it to count new items. */
  onAtEndChange?: (atEnd: boolean) => void
  /** Start at the end and stay there while the content grows, as long as the person was already at the end. */
  followEnd?: boolean
}

interface Edges {
  top: boolean
  bottom: boolean
  left: boolean
  right: boolean
  x: boolean
  y: boolean
}

const noEdges: Edges = { top: false, bottom: false, left: false, right: false, x: false, y: false }
const sameEdges = (a: Edges, b: Edges) =>
  a.top === b.top && a.bottom === b.bottom && a.left === b.left && a.right === b.right && a.x === b.x && a.y === b.y

const FADE = 28

/**
 * Scrolling box with a thin custom scrollbar that fades in on hover and while
 * scrolling, and edge shadows that show there is more to see. Scrolling stays
 * native (wheel, touch, keyboard, find in page); the custom bar is only drawn
 * on top, and can be dragged or clicked like a normal one.
 */
export function ScrollArea({
  children,
  orientation = 'vertical',
  scrollbar = 'hover',
  edges = 'shadow',
  size = 'sm',
  'aria-label': ariaLabel,
  className,
  viewportClassName,
  jumpToEnd = false,
  jumpLabel = 'Ir para o fim',
  newCount = 0,
  jumpNewLabel,
  jumpThreshold = JUMP_THRESHOLD,
  onAtEndChange,
  followEnd = false,
}: ScrollAreaProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const trackY = useRef<HTMLDivElement>(null)
  const thumbY = useRef<HTMLDivElement>(null)
  const trackX = useRef<HTMLDivElement>(null)
  const thumbX = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState<Edges>(noEdges)
  const [visible, setVisible] = useState(scrollbar === 'always')
  const hovering = useRef(false)
  const dragging = useRef(false)
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const frame = useRef(0)
  const [away, setAway] = useState(false)
  // Whether the view sat at the end before the content last changed (read by the resize observer).
  const atEnd = useRef(true)
  const follow = useRef(followEnd)
  const atEndCallback = useRef(onAtEndChange)
  const reduceMotion = useReducedMotionConfig()

  const allowY = orientation !== 'horizontal'
  const allowX = orientation !== 'vertical'

  /* Geometry ------------------------------------------------------------------ */
  const update = useCallback(() => {
    frame.current = 0
    const v = viewportRef.current
    if (!v) return
    const { scrollTop, scrollHeight, clientHeight, scrollLeft, scrollWidth, clientWidth } = v
    const y = allowY && scrollHeight > clientHeight + 1
    const x = allowX && scrollWidth > clientWidth + 1
    const place = (track: HTMLDivElement | null, thumb: HTMLDivElement | null, axis: Axis) => {
      if (!track || !thumb) return
      const length = axis === 'y' ? track.clientHeight : track.clientWidth
      const view = axis === 'y' ? clientHeight : clientWidth
      const full = axis === 'y' ? scrollHeight : scrollWidth
      const pos = axis === 'y' ? scrollTop : Math.abs(scrollLeft)
      const thumbLength = Math.max(20, (view / full) * length)
      const max = full - view
      const offset = max > 0 ? (pos / max) * (length - thumbLength) : 0
      thumb.style[axis === 'y' ? 'height' : 'width'] = `${thumbLength}px`
      thumb.style.transform = axis === 'y' ? `translate3d(0, ${offset}px, 0)` : `translate3d(${offset}px, 0, 0)`
    }
    place(trackY.current, thumbY.current, 'y')
    place(trackX.current, thumbX.current, 'x')
    const next: Edges = {
      x,
      y,
      top: y && scrollTop > 1,
      bottom: y && scrollTop < scrollHeight - clientHeight - 1,
      left: x && Math.abs(scrollLeft) > 1,
      right: x && Math.abs(scrollLeft) < scrollWidth - clientWidth - 1,
    }
    setEdge((prev) => (sameEdges(prev, next) ? prev : next))
    const farFromEnd = y && isAwayFromEnd({ scrollHeight, scrollTop, clientHeight }, jumpThreshold)
    atEnd.current = !farFromEnd
    setAway(farFromEnd)
  }, [allowX, allowY, jumpThreshold])

  const schedule = useCallback(() => {
    if (!frame.current) frame.current = requestAnimationFrame(update)
  }, [update])

  // The tracks mount once scrolling is possible: place the thumbs right after.
  // Opens at the end when asked to follow it (before the first measurement below).
  useIsoLayoutEffect(() => {
    const v = viewportRef.current
    if (followEnd && v) v.scrollTop = v.scrollHeight
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useIsoLayoutEffect(() => {
    update()
  })

  useEffect(() => {
    follow.current = followEnd
    atEndCallback.current = onAtEndChange
  })

  useEffect(() => {
    atEndCallback.current?.(!away)
  }, [away])

  useEffect(() => {
    const v = viewportRef.current
    const c = contentRef.current
    if (!v || !c) return
    const ro = new ResizeObserver(() => {
      // Content grew while the person was at the end: keep the end in view.
      if (follow.current && atEnd.current) v.scrollTop = v.scrollHeight
      schedule()
    })
    ro.observe(v)
    ro.observe(c)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(frame.current)
      frame.current = 0
      clearTimeout(hideTimer.current)
    }
  }, [schedule])

  /* Visibility ---------------------------------------------------------------- */
  useEffect(() => setVisible(scrollbar === 'always'), [scrollbar])
  const hideLater = () => {
    clearTimeout(hideTimer.current)
    if (scrollbar === 'always') return
    hideTimer.current = setTimeout(() => {
      if (dragging.current || (scrollbar === 'hover' && hovering.current)) return
      setVisible(false)
    }, 900)
  }
  const reveal = () => {
    setVisible(true)
    hideLater()
  }

  /* Dragging the thumb and clicking the track --------------------------------- */
  const onThumbDown = (axis: Axis) => (e: ReactPointerEvent<HTMLDivElement>) => {
    const v = viewportRef.current
    const track = axis === 'y' ? trackY.current : trackX.current
    if (e.button !== 0 || !v || !track) return
    e.preventDefault()
    e.stopPropagation()
    const thumb = e.currentTarget
    const t = track.getBoundingClientRect()
    const h = thumb.getBoundingClientRect()
    const start = axis === 'y' ? e.clientY : e.clientX
    const startScroll = axis === 'y' ? v.scrollTop : v.scrollLeft
    const max = axis === 'y' ? v.scrollHeight - v.clientHeight : v.scrollWidth - v.clientWidth
    // Screen pixels of thumb travel → content pixels (also right inside a scaled frame).
    const ratio = max / Math.max(1, axis === 'y' ? t.height - h.height : t.width - h.width)
    thumb.setPointerCapture(e.pointerId)
    dragging.current = true
    setVisible(true)
    const onMove = (ev: PointerEvent) => {
      const d = ((axis === 'y' ? ev.clientY : ev.clientX) - start) * ratio
      if (axis === 'y') v.scrollTop = startScroll + d
      else v.scrollLeft = startScroll + d
    }
    const onUp = () => {
      dragging.current = false
      thumb.removeEventListener('pointermove', onMove)
      thumb.removeEventListener('pointerup', onUp)
      thumb.removeEventListener('pointercancel', onUp)
      hideLater()
    }
    thumb.addEventListener('pointermove', onMove)
    thumb.addEventListener('pointerup', onUp)
    thumb.addEventListener('pointercancel', onUp)
  }

  const onTrackDown = (axis: Axis) => (e: ReactPointerEvent<HTMLDivElement>) => {
    const v = viewportRef.current
    const thumb = axis === 'y' ? thumbY.current : thumbX.current
    if (e.button !== 0 || !v || !thumb || e.target !== e.currentTarget) return
    const r = thumb.getBoundingClientRect()
    const before = axis === 'y' ? e.clientY < r.top : e.clientX < r.left
    const page = (axis === 'y' ? v.clientHeight : v.clientWidth) * 0.9 * (before ? -1 : 1)
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    v.scrollBy({ [axis === 'y' ? 'top' : 'left']: page, behavior: smooth ? 'smooth' : 'auto' })
  }

  /* Jump to the end ------------------------------------------------------------- */
  const jump = () => {
    const v = viewportRef.current
    if (!v) return
    // The app's own setting (MotionConfig) and the system setting both turn the glide into a jump.
    const reduce = reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    v.scrollTo({ top: v.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
    // The button hides once the end is reached: keep the keyboard focus inside the area.
    v.focus({ preventScroll: true })
  }

  /* Edges ----------------------------------------------------------------------- */
  // fade: the content itself fades out at an edge, whatever the background is.
  const maskStyle: CSSProperties | undefined =
    edges === 'fade'
      ? (() => {
          const v = `linear-gradient(to bottom, transparent, #000 ${edge.top ? FADE : 0}px, #000 calc(100% - ${edge.bottom ? FADE : 0}px), transparent)`
          const h = `linear-gradient(to right, transparent, #000 ${edge.left ? FADE : 0}px, #000 calc(100% - ${edge.right ? FADE : 0}px), transparent)`
          const image = allowX && allowY ? `${v}, ${h}` : allowX ? h : v
          return {
            maskImage: image,
            WebkitMaskImage: image,
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          } as CSSProperties
        })()
      : undefined

  // shadow: a strip just outside each edge casts the theme's own shadow
  // (--shadow-lg) into the box, so it is as strong as every other shadow in
  // the theme, dark or light. The box clips the strip itself, except for 1 px:
  // its border, a hairline that keeps the edge visible on dark surfaces.
  // The bottom strip is turned upside down so its shadow falls upward.
  const shade = (on: boolean, side: 'top' | 'bottom' | 'left' | 'right') => (
    <span
      aria-hidden
      className={cx(
        'pointer-events-none absolute z-[1] border-border-strong shadow-(--shadow-lg) transition-opacity duration-200 motion-reduce:transition-none',
        side === 'top' && '-inset-x-10 bottom-[calc(100%-1px)] h-10 border-b',
        side === 'bottom' && '-inset-x-10 top-[calc(100%-1px)] h-10 rotate-180 border-b',
        side === 'left' && '-inset-y-10 right-[calc(100%-1px)] w-10 border-r',
        side === 'right' && '-inset-y-10 left-[calc(100%-1px)] w-10 border-l',
        on ? 'opacity-100' : 'opacity-0',
      )}
    />
  )

  const thickness = size === 'sm' ? 'w-2.5' : 'w-3.5'
  const thicknessX = size === 'sm' ? 'h-2.5' : 'h-3.5'
  const barState = visible ? 'opacity-100' : 'pointer-events-none opacity-0'
  const scrollable = edge.x || edge.y

  return (
    <div
      className={cx('relative flex min-h-0 flex-col overflow-hidden', className)}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return
        hovering.current = true
        if (scrollbar === 'hover') {
          clearTimeout(hideTimer.current)
          setVisible(true)
        }
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return
        hovering.current = false
        hideLater()
      }}
    >
      <div
        ref={viewportRef}
        // A scrolling box must be reachable by keyboard to scroll it with the arrows.
        tabIndex={scrollable ? 0 : undefined}
        role={ariaLabel ? 'region' : undefined}
        aria-label={ariaLabel}
        onScroll={() => {
          schedule()
          reveal()
        }}
        onFocus={(e) => {
          if (e.target === e.currentTarget) reveal()
        }}
        style={maskStyle}
        className={cx(
          'min-h-0 flex-1 [max-height:inherit] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
          allowY ? 'overflow-y-auto' : 'overflow-y-hidden',
          allowX ? 'overflow-x-auto' : 'overflow-x-hidden',
          viewportClassName,
        )}
      >
        <div ref={contentRef} className={cx(allowX && 'w-max min-w-full')}>
          {children}
        </div>
      </div>

      {edges === 'shadow' && (
        <>
          {allowY && shade(edge.top, 'top')}
          {allowY && shade(edge.bottom, 'bottom')}
          {allowX && shade(edge.left, 'left')}
          {allowX && shade(edge.right, 'right')}
        </>
      )}

      {jumpToEnd && allowY && (
        <button
          type="button"
          // Hidden, it leaves the reading order and the Tab order, but keeps its place for the fade.
          inert={!away}
          aria-label={jumpName(jumpLabel, newCount, jumpNewLabel)}
          onClick={jump}
          className={cx(
            'absolute bottom-3 left-1/2 z-[3] grid size-control-lg -translate-x-1/2 place-items-center rounded-full border border-border-strong bg-surface-overlay text-fg shadow-lg',
            'transition-[opacity,translate,visibility] duration-200 ease-emphasized outline-offset-2 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none pointer-coarse:size-11',
            away ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-2 opacity-0',
          )}
        >
          <HugeiconsIcon icon={ArrowDown01Icon} className="size-4" aria-hidden />
          {newCount > 0 && (
            <span
              aria-hidden
              className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-2xs font-semibold text-primary-fg tabular-nums ring-2 ring-surface-overlay"
            >
              {badgeText(newCount)}
            </span>
          )}
        </button>
      )}

      {edge.y && (
        <div
          ref={trackY}
          aria-hidden
          onPointerDown={onTrackDown('y')}
          className={cx(
            'absolute top-1 right-0.5 z-[2] flex touch-none justify-center rounded-full transition-opacity duration-300 select-none',
            edge.x ? 'bottom-3.5' : 'bottom-1',
            thickness,
            barState,
          )}
        >
          <div
            ref={thumbY}
            onPointerDown={onThumbDown('y')}
            className="w-1 rounded-full bg-fg-subtle/45 transition-[width,background-color] duration-150 hover:w-full hover:bg-fg-subtle/70 active:w-full active:bg-fg-subtle/80"
          />
        </div>
      )}
      {edge.x && (
        <div
          ref={trackX}
          aria-hidden
          onPointerDown={onTrackDown('x')}
          className={cx(
            'absolute bottom-0.5 left-1 z-[2] flex touch-none flex-col justify-center rounded-full transition-opacity duration-300 select-none',
            edge.y ? 'right-3.5' : 'right-1',
            thicknessX,
            barState,
          )}
        >
          <div
            ref={thumbX}
            onPointerDown={onThumbDown('x')}
            className="h-1 rounded-full bg-fg-subtle/45 transition-[height,background-color] duration-150 hover:h-full hover:bg-fg-subtle/70 active:h-full active:bg-fg-subtle/80"
          />
        </div>
      )}
    </div>
  )
}
