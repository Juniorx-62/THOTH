import { Children, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface PathMarqueeProps {
  /** The items that run along the curve: photos, cards, words. */
  children: ReactNode
  /** The curve, as the `d` of an SVG <path>, in viewBox units. */
  path: string
  /** The box the curve is drawn in, "minX minY width height". The marquee keeps its proportions. */
  viewBox: string
  /** Percent of the curve covered per second (8 = one lap every 12.5 s). */
  speed?: number
  /** 'normal' runs from the start of the path to its end; 'reverse' the other way. */
  direction?: 'normal' | 'reverse'
  /** How many times the items repeat along the curve. */
  repeat?: number
  /** Items turn to follow the curve. */
  rotate?: boolean
  /** Over an item, the speed eases to this fraction (1 keeps it). */
  hoverSpeed?: number
  /** Drag with the mouse or a finger to push the items; they glide after release. */
  draggable?: boolean
  /** Strength of a drag, in percent of the curve per pixel. */
  dragSensitivity?: number
  /** Fades the items in and out at the left and right edges. */
  fade?: boolean
  /** Draws the curve as a thin line. */
  showPath?: boolean
  /** Milliseconds to wait before the run starts. */
  delay?: number
  /** Stops the automatic movement (dragging still works). */
  paused?: boolean
  className?: string
}

/** A place on the curve, kept between 0 and 100 (percent of its length). */
const wrap = (v: number) => ((v % 100) + 100) % 100

/** Decays are tuned per 60 fps frame and scaled by the real frame time. */
const FRAME = 1000 / 60

/** What the keyboard could reach inside an item (links, buttons, fields). */
const FOCUSABLE = 'a[href], button, input, select, textarea, summary, iframe, [contenteditable="true"], [tabindex]'

/**
 * Items that run along any curve, turning with it (CSS `offset-path`). The
 * further an item is along the curve, the higher it sits, so overlaps always
 * read the same way. Hovering an item slows the run down; dragging pushes it
 * and lets it glide. Keyboard focus inside pauses it, and with reduced motion
 * it only moves when dragged. Repeated copies answer the mouse like the first
 * one, but stay hidden from screen readers and out of the tab order.
 */
export function PathMarquee({
  children,
  path = 'M0 50C25 10 75 90 100 50',
  viewBox = '0 0 100 100',
  speed = 8,
  direction = 'normal',
  repeat = 3,
  rotate = true,
  hoverSpeed = 0.3,
  draggable = true,
  dragSensitivity = 0.1,
  fade = true,
  showPath = false,
  delay = 0,
  paused = false,
  className = '',
}: PathMarqueeProps) {
  const reduce = useReducedMotionConfig() ?? false
  const root = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLDivElement | null)[]>([])
  const wake = useRef(() => {})
  const [minX = 0, minY = 0, width = 100, height = 100] = viewBox.split(/[\s,]+/).map(Number)
  const list = Children.toArray(children)
  const total = list.length * repeat
  // Scale and offset that fit the viewBox in the element, centred (like an SVG's "meet").
  const [fit, setFit] = useState<{ k: number; x: number; y: number } | null>(null)

  // Everything the frame loop reads, so it never has to restart.
  const s = useRef({
    offset: 0,
    factor: reduce || paused || delay > 0 ? 0 : 1,
    push: 0,
    hovered: false,
    focused: false,
    dragging: false,
    dragged: false,
    down: null as { x: number; y: number; id: number } | null,
    visible: true,
    frame: 0,
    last: 0,
    start: 0,
    delay,
    speed,
    dir: direction === 'reverse' ? -1 : 1,
    hoverSpeed,
    paused,
    reduce,
    total,
  }).current

  useEffect(() => {
    const el = root.current
    if (!el) return
    const paint = () => {
      for (let i = 0; i < s.total; i++) {
        const item = items.current[i]
        if (!item) continue
        const at = wrap(s.offset + (i * 100) / s.total)
        item.style.offsetDistance = `${at}%`
        item.style.zIndex = String(Math.floor(1 + at / 10))
      }
    }
    const tick = (time: number) => {
      s.frame = 0
      const dt = Math.min(64, Math.max(0, time - s.last))
      s.last = time
      const frames = dt / FRAME
      const waiting = time - s.start < s.delay
      const target = waiting || s.paused || s.reduce || s.focused ? 0 : s.hovered ? s.hoverSpeed : 1
      // The speed eases to its target in about a tenth of a second.
      s.factor += (target - s.factor) * (1 - Math.exp(-dt / 100))
      if (Math.abs(target - s.factor) < 0.002) s.factor = target
      if (s.dragging) {
        s.offset += s.push * frames
        s.push *= 0.9 ** frames
      } else {
        s.offset += s.dir * s.speed * (dt / 1000) * s.factor + s.push * frames
        s.push *= 0.96 ** frames
      }
      if (Math.abs(s.push) < 0.01) s.push = 0
      paint()
      if (s.dragging || s.push || s.factor || target || (waiting && !s.paused && !s.reduce)) wake.current()
    }
    wake.current = () => {
      if (s.frame || !s.visible || document.hidden) return
      s.last = performance.now()
      s.frame = requestAnimationFrame(tick)
    }
    s.start = performance.now()
    const io = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting
      wake.current()
    })
    io.observe(el)
    const onVisibility = () => wake.current()
    document.addEventListener('visibilitychange', onVisibility)
    paint()
    wake.current()
    return () => {
      cancelAnimationFrame(s.frame)
      s.frame = 0
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [s])

  // New settings reach the running loop (and wake it if it was resting).
  useEffect(() => {
    Object.assign(s, { speed, dir: direction === 'reverse' ? -1 : 1, hoverSpeed, delay, paused, reduce, total })
    wake.current()
  })

  useEffect(() => {
    const el = root.current
    if (!el) return
    const measure = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      if (!w || !h) return
      const k = Math.min(w / width, h / height)
      setFit({ k, x: (w - width * k) / 2 - minX * k, y: (h - height * k) / 2 - minY * k })
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    measure()
    return () => ro.disconnect()
  }, [minX, minY, width, height])

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggable || e.button !== 0) return
    s.down = { x: e.clientX, y: e.clientY, id: e.pointerId }
    s.dragged = false
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const down = s.down
    if (!down || down.id !== e.pointerId) return
    const dx = e.clientX - down.x
    const dy = e.clientY - down.y
    if (!s.dragging) {
      // A few pixels of slack keep a plain click on an item (a link, say) working.
      if (Math.hypot(dx, dy) < 4) return
      s.dragging = true
      s.dragged = true
      e.currentTarget.setPointerCapture(e.pointerId)
      e.currentTarget.dataset.dragging = ''
    }
    // Right pushes forward along the curve, left pushes back; the distance sets the strength.
    s.push = Math.sign(dx) * Math.hypot(dx, dy) * dragSensitivity
    s.down = { x: e.clientX, y: e.clientY, id: e.pointerId }
    wake.current()
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!s.down || s.down.id !== e.pointerId) return
    s.down = null
    if (!s.dragging) return
    s.dragging = false
    if (s.reduce) s.push = 0 // no glide after the drag
    delete e.currentTarget.dataset.dragging
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
    wake.current()
  }
  // The click that ends a drag does not open what is under the pointer.
  const onClickCapture = (e: MouseEvent) => {
    if (!s.dragged) return
    s.dragged = false
    e.preventDefault()
    e.stopPropagation()
  }
  const hover = (on: boolean) => (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    s.hovered = on
    wake.current()
  }

  return (
    <div
      ref={root}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClickCapture={onClickCapture}
      onDragStart={(e) => e.preventDefault()}
      onFocus={() => {
        s.focused = true
        wake.current()
      }}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
        s.focused = false
        wake.current()
      }}
      style={{ aspectRatio: `${width} / ${height}` }}
      className={[
        'relative overflow-hidden select-none',
        draggable && 'cursor-grab touch-pan-y data-dragging:cursor-grabbing',
        fade && '[mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{
          width,
          height,
          contain: 'layout style',
          // Hidden for the instant before the first measure, so it never shows at the wrong size.
          visibility: fit ? undefined : 'hidden',
          transform: fit ? `translate(${fit.x}px, ${fit.y}px) scale(${fit.k})` : undefined,
        }}
      >
        {showPath && (
          <svg aria-hidden width={width} height={height} viewBox={viewBox} className="absolute overflow-visible text-border-strong" style={{ left: minX, top: minY }}>
            <path d={path} fill="none" stroke="currentColor" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          </svg>
        )}
        {Array.from({ length: repeat }, (_, r) =>
          list.map((child, i) => {
            const index = r * list.length + i
            const at = (index * 100) / total
            return (
              <div
                key={`${r}-${i}`}
                ref={(node) => {
                  items.current[index] = node
                  // The first copy is the content; the repeats are decoration that still answers the
                  // mouse (inert would make them ignore hover and clicks), so only the tab order skips them.
                  if (node && r > 0) node.querySelectorAll<HTMLElement>(FOCUSABLE).forEach((el) => (el.tabIndex = -1))
                }}
                aria-hidden={r > 0 || undefined}
                onPointerEnter={hover(true)}
                onPointerLeave={hover(false)}
                className="absolute top-0 left-0"
                style={{
                  offsetPath: `path("${path}")`,
                  offsetRotate: rotate ? 'auto' : '0deg',
                  offsetDistance: `${at}%`,
                  zIndex: Math.floor(1 + at / 10),
                  willChange: 'offset-distance',
                  backfaceVisibility: 'hidden',
                }}
              >
                {child}
              </div>
            )
          }),
        )}
      </div>
    </div>
  )
}
