import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotionConfig, useSpring, useTransform, type MotionValue } from 'motion/react'

export interface StickyCursorProps {
  /** Diameter of the cursor dot, in px. */
  size?: number
  /** Space between an item and the highlight around it, in px. */
  padding?: number
  /** How much the highlight and the label lean toward the pointer, 0 to 0.4. */
  magnet?: number
  /** Spring stiffness: higher follows the pointer more closely. */
  stiffness?: number
  className?: string
}

interface Box {
  x: number
  y: number
  w: number
  h: number
  r: number
}

const sections = ['Início', 'Projetos', 'Equipe']

/**
 * A custom cursor for one area of the page: a dot that follows the pointer
 * with a spring and, over a link or button, stretches into a highlight that
 * hugs it (pill, circle or card). When the pointer leaves, the highlight rests
 * on the current section. Keyboard focus moves the highlight too, and touch
 * screens keep the normal behaviour. The real cursor is hidden only for a
 * mouse, inside this area.
 */
export function StickyCursor({
  size = 12,
  padding = 6,
  magnet = 0.15,
  stiffness = 420,
  className = '',
}: StickyCursorProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [current, setCurrent] = useState(0)
  const area = useRef<HTMLDivElement>(null)
  const frame = useRef({ w: 0, h: 0 })
  const radii = useRef(new WeakMap<Element, number>())
  /** The item the highlight is on (pointer or focus), if any. */
  const stuck = useRef<HTMLElement | null>(null)

  // Target shape; springs make the visible shape chase it.
  const tx = useMotionValue(0)
  const ty = useMotionValue(0)
  const tw = useMotionValue(0)
  const th = useMotionValue(0)
  const tr = useMotionValue(0)
  const tFill = useMotionValue(1) // 0 = solid dot, 1 = soft highlight
  const tShow = useMotionValue(0)
  const spring = reduce ? { stiffness: 2000, damping: 100 } : { stiffness, damping: 30, mass: 0.6 }
  const x = useSpring(tx, spring)
  const y = useSpring(ty, spring)
  const w = useSpring(tw, spring)
  const h = useSpring(th, spring)
  const r = useSpring(tr, spring)
  const fill = useSpring(tFill, { stiffness: 320, damping: 32 })
  const show = useSpring(tShow, { stiffness: 320, damping: 32 })

  // One element draws both shapes: clip-path cuts a rounded box out of a full-size layer,
  // so morphing never touches layout.
  const clipPath = useTransform([x, y, w, h, r], ([x, y, w, h, r]: number[]) => {
    const { w: W, h: H } = frame.current
    return `inset(${y.toFixed(1)}px ${(W - x - w).toFixed(1)}px ${(H - y - h).toFixed(1)}px ${x.toFixed(1)}px round ${r.toFixed(1)}px)`
  })
  const opacity = useTransform([fill, show], ([f, s]: number[]) => s * (0.92 - 0.8 * f))

  const radiusOf = (el: Element) => {
    let v = radii.current.get(el)
    if (v === undefined) {
      v = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0
      radii.current.set(el, v)
    }
    return v
  }
  /** Box of an item in the area's own pixels (offsets ignore any scale on the page). */
  const boxOf = (el: HTMLElement): Box => {
    let x = 0
    let y = 0
    for (let n: HTMLElement | null = el; n && n !== area.current; n = n.offsetParent as HTMLElement | null) {
      x += n.offsetLeft
      y += n.offsetTop
    }
    return { x: x - padding, y: y - padding, w: el.offsetWidth + padding * 2, h: el.offsetHeight + padding * 2, r: radiusOf(el) + padding }
  }
  const aim = (b: Box, f: number, jump = false) => {
    const set = (mv: MotionValue<number>, sp: MotionValue<number>, v: number) => {
      mv.set(v)
      if (jump) sp.jump(v)
    }
    set(tx, x, b.x)
    set(ty, y, b.y)
    set(tw, w, b.w)
    set(th, h, b.h)
    set(tr, r, b.r)
    tFill.set(f)
  }
  /** Back to the current section (pointer gone, focus gone). */
  const rest = (jump = false) => {
    stuck.current = null
    const el = area.current?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!el) return
    aim(boxOf(el), 1, jump)
    tShow.set(1)
  }

  useEffect(() => {
    const el = area.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      frame.current = { w: el.clientWidth, h: el.clientHeight }
      if (!stuck.current) rest(true)
    })
    ro.observe(el)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // A new current section (or new padding) moves the resting highlight.
  useEffect(() => {
    if (!stuck.current) rest()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, padding])

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    const el = area.current
    if (!el) return
    // Pointer in the area's own pixels, from its padding edge (like offsetLeft/offsetTop).
    const rect = el.getBoundingClientRect()
    const scale = rect.width / el.offsetWidth || 1
    const px = (e.clientX - rect.left) / scale - el.clientLeft
    const py = (e.clientY - rect.top) / scale - el.clientTop
    const item = (e.target as HTMLElement).closest<HTMLElement>('[data-sticky]')
    tShow.set(1)
    if (item && el.contains(item)) {
      stuck.current = item
      const b = boxOf(item)
      // The highlight leans toward the pointer: it feels attached to it.
      const k = reduce ? 0 : magnet * 0.5
      aim({ ...b, x: b.x + (px - (b.x + b.w / 2)) * k, y: b.y + (py - (b.y + b.h / 2)) * k }, 1)
    } else {
      stuck.current = null
      aim({ x: px - size / 2, y: py - size / 2, w: size, h: size, r: size / 2 }, 0)
    }
  }

  return (
    <div
      ref={area}
      onPointerMove={onPointerMove}
      onPointerLeave={() => rest()}
      onFocus={(e) => {
        const item = (e.target as HTMLElement).closest<HTMLElement>('[data-sticky]')
        if (!item || !item.matches(':focus-visible')) return
        stuck.current = item
        aim(boxOf(item), 1)
        tShow.set(1)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) rest()
      }}
      className={`relative isolate flex w-[min(340px,90vw)] max-w-full flex-col gap-3 rounded-2xl border border-border-strong bg-surface p-3 shadow-md pointer-fine:cursor-none pointer-fine:[&_*]:cursor-none ${className}`}
    >
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-fg" style={{ clipPath, opacity }} />
      <nav aria-label="Seções" className="flex items-center gap-1">
        {sections.map((label, i) => (
          <Sticky key={label} magnet={reduce ? 0 : magnet}>
            <button
              type="button"
              data-sticky
              aria-current={current === i ? 'page' : undefined}
              onClick={() => setCurrent(i)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${current === i ? 'text-fg' : 'text-fg-muted hover:text-fg'}`}
            >
              {label}
            </button>
          </Sticky>
        ))}
        <span className="ml-auto">
          <Sticky magnet={reduce ? 0 : magnet}>
            <a
              href="#perfil"
              data-sticky
              onClick={(e) => e.preventDefault()}
              className="grid size-8 place-items-center rounded-full bg-primary text-2xs font-semibold text-primary-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span aria-hidden>AS</span>
              <span className="sr-only">Perfil de Ana Souza</span>
            </a>
          </Sticky>
        </span>
      </nav>
      <div className="grid grid-cols-2 gap-2">
        <Card title="Vendas do mês" value="R$ 18.420,00" />
        <Card title="Tarefas abertas" value="12" />
      </div>
    </div>
  )
}

/** Moves its child a little toward the pointer while the pointer is over it. */
function Sticky({ children, magnet }: { children: ReactNode; magnet: number }) {
  const x = useSpring(0, { stiffness: 300, damping: 20 })
  const y = useSpring(0, { stiffness: 300, damping: 20 })
  return (
    <motion.span
      className="inline-flex"
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType === 'touch') return
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * magnet)
        y.set((e.clientY - (r.top + r.height / 2)) * magnet)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.span>
  )
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <a
      href="#painel"
      data-sticky
      onClick={(e) => e.preventDefault()}
      className="flex flex-col gap-1 rounded-xl border border-border bg-surface-elevated p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="truncate text-xs text-fg-muted">{title}</span>
      <span className="text-base font-semibold tracking-tight whitespace-nowrap text-fg tabular-nums">{value}</span>
    </a>
  )
}
