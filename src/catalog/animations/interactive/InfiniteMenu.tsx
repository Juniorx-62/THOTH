import { useEffect, useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface InfiniteMenuProps {
  /** Radius of the sphere, in px. */
  radius?: number
  /** Turns the sphere slowly when nobody is dragging it. */
  autoRotate?: boolean
  className?: string
}

const ITEMS = ['Início', 'Projetos', 'Estúdio', 'Jornal', 'Loja', 'Agenda', 'Equipe', 'Vagas', 'Imprensa', 'Contato', 'Ajuda', 'Blog', 'Guias', 'Preços', 'Status', 'Sobre']

/**
 * A menu laid out on a sphere you can spin: drag to turn it, and the links
 * on the far side fade away. The labels are real links placed with CSS 3D
 * (no 3D library), so each can be clicked and tabbed to; the one you pick is
 * announced beside the sphere. The sphere coasts after a drag and, if asked,
 * turns on its own; with reduced motion it only turns while dragged.
 */
export function InfiniteMenu({
  radius = 130,
  autoRotate = true,
  className = '',
}: InfiniteMenuProps) {
  const reduce = useReducedMotionConfig() ?? false
  const sphere = useRef<HTMLDivElement>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const live = useRef({ rx: -10, ry: 0, vx: 0, vy: 0, last: null as null | { x: number; y: number }, moved: 0, auto: autoRotate, frame: 0 })
  live.current.auto = autoRotate

  useEffect(() => {
    const el = sphere.current
    if (!el) return
    const links = [...el.querySelectorAll<HTMLElement>('[data-item]')]
    const tick = () => {
      const s = live.current
      if (!s.last) {
        s.ry += s.vy + (s.auto && !reduce ? 0.2 : 0)
        s.rx += s.vx
        s.vx *= 0.94
        s.vy *= 0.94
      }
      el.style.transform = `translateZ(${-radius}px) rotateX(${s.rx}deg) rotateY(${s.ry}deg)`
      // Fade what faces away, using the angle between each item and the viewer.
      const cx = Math.cos((s.rx * Math.PI) / 180)
      const sx = Math.sin((s.rx * Math.PI) / 180)
      const cy = Math.cos((s.ry * Math.PI) / 180)
      const sy = Math.sin((s.ry * Math.PI) / 180)
      links.forEach((l, i) => {
        const y = 1 - (i / (ITEMS.length - 1)) * 2
        const r = Math.sqrt(1 - y * y)
        const th = i * 2.399963
        const x0 = Math.cos(th) * r
        const z0 = Math.sin(th) * r
        const z1 = -x0 * sy + z0 * cy
        const z2 = y * sx + z1 * cx
        l.style.opacity = String(Math.max(0.1, (z2 + 1) / 2))
      })
      s.frame = document.hidden ? 0 : requestAnimationFrame(tick)
    }
    live.current.frame = requestAnimationFrame(tick)
    const onVis = () => !document.hidden && !live.current.frame && (live.current.frame = requestAnimationFrame(tick))
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(live.current.frame)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [radius, reduce])

  return (
    <div className={`flex w-[min(520px,100%)] max-w-full flex-wrap items-center gap-4 ${className}`}>
      <div
        onPointerDown={(e) => {
          live.current.last = { x: e.clientX, y: e.clientY }
          live.current.moved = 0
        }}
        onPointerMove={(e) => {
          const s = live.current
          if (!s.last) return
          s.vy = (e.clientX - s.last.x) * 0.3
          s.vx = -(e.clientY - s.last.y) * 0.3
          s.moved += Math.abs(s.vy) + Math.abs(s.vx)
          s.ry += s.vy
          s.rx = Math.max(-80, Math.min(80, s.rx + s.vx))
          s.last = { x: e.clientX, y: e.clientY }
        }}
        onPointerUp={() => (live.current.last = null)}
        onPointerLeave={() => (live.current.last = null)}
        onClickCapture={(e) => {
          // A drag that ended on a link is not a click.
          if (live.current.moved > 6) {
            e.preventDefault()
            e.stopPropagation()
          }
        }}
        className="relative h-72 min-w-0 flex-1 basis-64 touch-pan-y overflow-hidden rounded-2xl border border-border bg-surface select-none"
        style={{ perspective: 800 }}
      >
        <div ref={sphere} className="absolute top-1/2 left-1/2 size-0" style={{ transformStyle: 'preserve-3d' }}>
          {ITEMS.map((label, i) => {
            const y = 1 - (i / (ITEMS.length - 1)) * 2
            const r = Math.sqrt(1 - y * y)
            const th = i * 2.399963
            const ry = Math.round(((Math.atan2(Math.cos(th) * r, Math.sin(th) * r) * 180) / Math.PI) * 100) / 100
            const rx = Math.round(((-Math.asin(y) * 180) / Math.PI) * 100) / 100
            return (
              <a
                key={label}
                data-item
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  setPicked(label)
                }}
                className="absolute -top-3.5 -left-10 grid h-7 w-20 place-items-center rounded-full bg-surface-elevated text-xs font-semibold text-fg shadow-sm hover:bg-primary hover:text-primary-fg"
                style={{ transform: `rotateY(${ry}deg) rotateX(${rx}deg) translateZ(${radius}px)` }}
              >
                {label}
              </a>
            )
          })}
        </div>
      </div>
      <p aria-live="polite" className="m-0 min-w-24 text-sm text-fg-muted">
        {picked ? (
          <>
            Você escolheu <strong className="text-fg">{picked}</strong>.
          </>
        ) : (
          'Arraste a esfera e escolha um link.'
        )}
      </p>
    </div>
  )
}
