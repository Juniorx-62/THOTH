import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface GridMotionProps {
  /** How far the rows slide with the pointer, in px. */
  travel?: number
  /** How quickly the rows catch up with the pointer, 0.02 to 0.3. */
  follow?: number
  className?: string
}

const WORDS = ['Cor', 'Forma', 'Ritmo', 'Luz', 'Traço', 'Escala', 'Peso', 'Vazio', 'Contraste', 'Grade', 'Textura', 'Foco', 'Tom', 'Camada', 'Margem', 'Eixo', 'Pausa', 'Fluxo', 'Ponto', 'Linha', 'Curva', 'Sombra', 'Brilho', 'Eco']

/**
 * A tilted wall of tiles whose rows slide sideways in opposite directions as
 * the pointer moves, each row following it with a different lag so the wall
 * ripples. The slide is written straight to each row's transform on every
 * frame while the pointer is over the wall, and stops when it settles. The
 * tiles are decoration, hidden from screen readers; without a mouse, or with
 * reduced motion, the wall stays still.
 */
export function GridMotion({
  travel = 90,
  follow = 0.08,
  className = '',
}: GridMotionProps) {
  const reduce = useReducedMotionConfig() ?? false
  const wall = useRef<HTMLDivElement>(null)
  const live = useRef({ target: 0, current: [0, 0, 0, 0], travel, follow, wake: () => {} })
  live.current.travel = travel
  live.current.follow = follow

  useEffect(() => {
    const el = wall.current
    if (!el || reduce) return
    const rows = [...el.querySelectorAll<HTMLElement>('[data-row]')]
    let frame = 0
    const tick = () => {
      const s = live.current
      let busy = false
      rows.forEach((row, i) => {
        const dir = i % 2 ? -1 : 1
        const goal = s.target * s.travel * dir
        s.current[i] += (goal - s.current[i]) * s.follow * (1 - i * 0.12)
        if (Math.abs(goal - s.current[i]) > 0.2) busy = true
        row.style.transform = `translateX(${s.current[i]}px)`
      })
      frame = busy ? requestAnimationFrame(tick) : 0
    }
    live.current.wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    return () => cancelAnimationFrame(frame)
  }, [reduce])

  return (
    <div
      ref={wall}
      aria-hidden
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        live.current.target = (e.clientX - r.left) / r.width - 0.5
        live.current.wake()
      }}
      onPointerLeave={() => {
        live.current.target = 0
        live.current.wake()
      }}
      className={`relative h-72 w-[min(560px,100%)] max-w-full overflow-hidden rounded-2xl border border-border bg-surface ${className}`}
    >
      <div className="absolute inset-[-30%] flex -rotate-12 flex-col justify-center gap-3">
        {[0, 1, 2, 3].map((r) => (
          <div key={r} data-row className="flex gap-3 will-change-transform" style={{ marginLeft: -120 }}>
            {WORDS.slice(r * 6, r * 6 + 6).concat(WORDS.slice(r * 6, r * 6 + 6)).map((w, i) => (
              <span
                key={i}
                className="grid h-20 w-36 shrink-0 place-items-center rounded-xl text-md font-semibold text-primary-fg"
                style={{ background: `color-mix(in oklab, var(--color-chart-${((r + i) % 5) + 1}) 70%, var(--color-surface-elevated))` }}
              >
                {w}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
