import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export const defaultTags = [
  'Tipografia', 'Cores', 'Grid', 'Movimento', 'Acessibilidade', 'Tokens', 'Ícones', 'Formulários',
  'Gráficos', 'Tema escuro', 'Componentes', 'Layouts', 'Contraste', 'Espaçamento', 'Sombras', 'Foco',
  'Teclado', 'Toque', 'Bordas', 'Estados', 'Microtexto', 'Imagens', 'Tabelas', 'Navegação',
]

type Matrix = number[] // 3 × 3, row by row

/** Points spread evenly over a unit sphere (Fibonacci lattice). */
function spherePoints(n: number): Array<[number, number, number]> {
  const golden = Math.PI * (3 - Math.sqrt(5))
  return Array.from({ length: n }, (_, i) => {
    const y = n === 1 ? 0 : 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    return [Math.cos(golden * i) * r, y, Math.sin(golden * i) * r]
  })
}

/** `m` turned by `ax` around the screen's x axis and `ay` around its y axis (radians). */
function rotate(m: Matrix, ax: number, ay: number): Matrix {
  const [cx, sx, cy, sy] = [Math.cos(ax), Math.sin(ax), Math.cos(ay), Math.sin(ay)]
  // R = Rx(ax) · Ry(ay), in CSS axes (y down, z toward the viewer).
  const r = [cy, 0, sy, sx * sy, cx, -sx * cy, -cx * sy, sx, cx * cy]
  const out = new Array<number>(9)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) out[i * 3 + j] = r[i * 3] * m[j] + r[i * 3 + 1] * m[3 + j] + r[i * 3 + 2] * m[6 + j]
  return out
}

const START: Matrix = rotate([1, 0, 0, 0, 1, 0, 0, 0, 1], -0.35, 0.5)

export interface TagSphereProps {
  tags?: string[]
  /** How many of the tags go on the sphere (the first ones). */
  count?: number
  /** Radius of the sphere, in px. */
  radius?: number
  /** Turning speed: 1 is the default. */
  speed?: number
  label?: string
  className?: string
}

/**
 * Tags on a sphere that turns toward the pointer: the further the pointer is
 * from the centre, the faster it spins (it calms down over a tag, so tags are
 * easy to click). Drag to roll it. Every tag is a toggle button, and focusing
 * one with the keyboard turns the sphere until that tag faces you. The loop
 * runs only while something moves and stops off screen or in a hidden tab.
 */
export function TagSphere({
  tags: allTags = defaultTags,
  count = 16,
  radius = 100,
  speed = 1,
  label = 'Temas de interesse',
  className = '',
}: TagSphereProps) {
  const tags = allTags.slice(0, count)
  const reduce = useReducedMotionConfig() ?? false
  const [chosen, setChosen] = useState<string[]>(['Movimento', 'Acessibilidade'])
  const box = useRef<HTMLDivElement>(null)
  const items = useRef<Array<HTMLButtonElement | null>>([])
  const matrix = useRef<Matrix>(START)
  const points = spherePoints(tags.length)

  // Live state for the loop: refs, so changing them never re-renders.
  const live = useRef({
    /** Pointer offset from the centre (-1 to 1) while the mouse is over the sphere. */
    pointer: null as null | { x: number; y: number; overTag: boolean },
    press: null as null | { id: number; x: number; y: number; t: number; dragging: boolean },
    vx: 0,
    vy: 0,
    /** Tag being steered to the front (-1: none). */
    focus: -1,
    visible: true,
    frame: 0,
    last: 0,
  })
  const settings = useRef({ radius, speed, reduce, points })
  settings.current = { radius, speed, reduce, points }

  /** Where tag `i` sits for the current matrix: position, size and fade by depth. */
  const place = (i: number) => {
    const m = matrix.current
    const [x, y, z] = settings.current.points[i]
    const r = settings.current.radius
    const qx = (m[0] * x + m[1] * y + m[2] * z) * r
    const qy = (m[3] * x + m[4] * y + m[5] * z) * r
    const qz = (m[6] * x + m[7] * y + m[8] * z) * r
    const depth = (qz + r) / (2 * r) // 0 at the back, 1 in front
    return {
      transform: `translate(-50%, -50%) translate3d(${qx.toFixed(1)}px, ${qy.toFixed(1)}px, 0) scale(${(0.6 + 0.5 * depth).toFixed(3)})`,
      opacity: +(0.14 + 0.86 * depth * depth).toFixed(3),
      zIndex: Math.round(depth * 100),
      back: depth < 0.32,
      qx,
      qy,
      qz,
    }
  }
  const paint = () => {
    items.current.forEach((el, i) => {
      if (!el || i >= settings.current.points.length) return
      const p = place(i)
      el.style.transform = p.transform
      el.style.opacity = String(p.opacity)
      el.style.zIndex = String(p.zIndex)
      // Tags at the back are faded: clicks go to the ones in front.
      el.style.pointerEvents = p.back ? 'none' : ''
    })
  }

  /** Advance the sphere by `dt` seconds; returns whether it is still moving. */
  const step = (dt: number) => {
    const s = live.current
    const { reduce: still, speed: k, radius: r } = settings.current
    if (s.focus >= 0) {
      // Steer the focused tag to the front; it slows down as it arrives.
      const p = place(s.focus)
      s.vy = (-p.qx / r) * 5
      s.vx = (p.qy / r) * 5
      if (Math.abs(p.qx) < 0.5 && Math.abs(p.qy) < 0.5 && p.qz > 0) {
        s.focus = -1
        s.vx = 0
        s.vy = 0
      }
    } else if (s.pointer && !still) {
      // Spin toward the pointer (rad/s), but almost stop over a tag so it can be clicked.
      const ease = 1 - Math.exp(-dt * 5)
      const gain = s.pointer.overTag ? 0.08 : 1.4 * k
      s.vy += (s.pointer.x * gain - s.vy) * ease
      s.vx += (-s.pointer.y * gain - s.vx) * ease
    } else {
      // Let go: the spin fades out.
      const fade = Math.exp(-dt * 2.2)
      s.vx *= fade
      s.vy *= fade
    }
    matrix.current = rotate(matrix.current, s.vx * dt, s.vy * dt)
    return s.focus >= 0 || (s.pointer !== null && !still) || Math.abs(s.vx) + Math.abs(s.vy) > 0.004
  }

  const tick = (now: number) => {
    const s = live.current
    const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 1 / 60
    s.last = now
    const moving = s.press?.dragging ? true : step(dt)
    paint()
    if (moving && s.visible && !document.hidden) s.frame = requestAnimationFrame(tick)
    else {
      s.frame = 0
      s.last = 0
    }
  }
  const wake = () => {
    const s = live.current
    if (!s.frame && s.visible && !document.hidden) s.frame = requestAnimationFrame(tick)
  }

  // Keep tags in place after React renders (new radius, new tags, a toggled tag).
  useLayoutEffect(paint)

  useEffect(() => {
    const el = box.current
    const s = live.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting
      if (s.visible) wake()
    })
    io.observe(el)
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      cancelAnimationFrame(s.frame)
      s.frame = 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const s = live.current
    s.press = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dragging: false }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = live.current
    const el = e.currentTarget
    const press = s.press
    if (press && press.id === e.pointerId) {
      const scale = el.getBoundingClientRect().width / el.offsetWidth || 1
      const dx = (e.clientX - press.x) / scale
      const dy = (e.clientY - press.y) / scale
      if (!press.dragging) {
        if (Math.hypot(dx, dy) < 5) return
        // Capture only once it is a drag, so a plain click still reaches the tag.
        press.dragging = true
        el.setPointerCapture(e.pointerId)
        s.focus = -1
      }
      // Drag: the sphere rolls under the pointer like a ball.
      const dt = Math.max(0.008, (e.timeStamp - press.t) / 1000)
      const ay = dx / settings.current.radius
      const ax = -dy / settings.current.radius
      matrix.current = rotate(matrix.current, ax, ay)
      s.vx = ax / dt
      s.vy = ay / dt
      s.press = { ...press, x: e.clientX, y: e.clientY, t: e.timeStamp }
      paint()
      return
    }
    if (e.pointerType === 'mouse') {
      const r = el.getBoundingClientRect()
      s.pointer = {
        x: ((e.clientX - r.left) / r.width) * 2 - 1,
        y: ((e.clientY - r.top) / r.height) * 2 - 1,
        overTag: (e.target as HTMLElement).closest('button') !== null,
      }
      s.focus = -1
      wake()
    }
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = live.current
    const press = s.press
    if (!press || press.id !== e.pointerId) return
    s.press = null
    if (!press.dragging) return
    // A flick keeps spinning; a release after holding still (or with reduced motion) stops.
    if (settings.current.reduce || e.timeStamp - press.t > 80) {
      s.vx = 0
      s.vy = 0
    }
    wake()
  }

  return (
    <div
      ref={box}
      role="group"
      aria-label={label}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={() => {
        live.current.pointer = null
        wake()
      }}
      className={`relative touch-pan-y select-none ${className}`}
      style={{ width: radius * 2 + 72, height: radius * 2 + 40 }}
    >
      {tags.map((tag, i) => {
        const p = place(i)
        const on = chosen.includes(tag)
        return (
          <button
            key={tag}
            ref={(el) => {
              items.current[i] = el
            }}
            type="button"
            aria-pressed={on}
            onClick={() => setChosen((c) => (on ? c.filter((t) => t !== tag) : [...c, tag]))}
            onFocus={(e) => {
              if (!e.currentTarget.matches(':focus-visible')) return
              const s = live.current
              s.focus = i
              if (!settings.current.reduce) return wake()
              // Reduced motion: no visible turn, the tag is simply brought to the front.
              for (let k = 0; k < 600 && s.focus >= 0; k++) step(1 / 60)
              paint()
            }}
            className={`absolute top-1/2 left-1/2 rounded-full border px-2.5 py-1 text-sm font-medium whitespace-nowrap transition-colors will-change-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              on ? 'border-primary bg-primary text-primary-fg shadow-sm' : 'border-transparent text-fg hover:border-border-strong hover:bg-surface-elevated'
            }`}
            style={{ transform: p.transform, opacity: p.opacity, zIndex: p.zIndex }}
          >
            {tag}
          </button>
        )
      })}
    </div>
  )
}
