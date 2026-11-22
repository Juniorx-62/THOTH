import { useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface CircularGalleryProps {
  /** How much the row bends, 0 (flat) to 1. */
  bend?: number
  /** Width of each card, in px. */
  cardWidth?: number
  className?: string
}

const CARDS = [
  { title: 'Aurora', tone: 1 },
  { title: 'Duna', tone: 2 },
  { title: 'Floresta', tone: 3 },
  { title: 'Oceano', tone: 4 },
  { title: 'Cume', tone: 5 },
  { title: 'Vale', tone: 1 },
  { title: 'Ilha', tone: 2 },
]

/**
 * A row of cards bent along an arc, like the inside of a ring: the card in
 * the middle stands straight and the others rise and tilt away. Drag the row
 * sideways, or use the arrow buttons or the Left and Right keys, to bring
 * another card to the middle. The arc is computed from each card's distance
 * to the centre; with reduced motion the row steps without easing.
 */
export function CircularGallery({
  bend = 0.6,
  cardWidth = 120,
  className = '',
}: CircularGalleryProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [pos, setPos] = useState(3)
  const [drag, setDrag] = useState<null | { x: number; from: number }>(null)
  const [live, setLive] = useState(0)
  const step = cardWidth + 16
  const at = drag ? drag.from - live / step : pos
  const clamp = (v: number) => Math.max(0, Math.min(CARDS.length - 1, v))
  const root = useRef<HTMLDivElement>(null)

  return (
    <div className={`w-[min(560px,100%)] max-w-full ${className}`}>
      <div
        ref={root}
        role="group"
        aria-roledescription="galeria"
        aria-label="Galeria de paisagens"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') setPos((p) => clamp(p + 1))
          if (e.key === 'ArrowLeft') setPos((p) => clamp(p - 1))
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setDrag({ x: e.clientX, from: pos })
          setLive(0)
        }}
        onPointerMove={(e) => drag && setLive(e.clientX - drag.x)}
        onPointerUp={() => {
          if (drag) setPos(Math.round(clamp(at)))
          setDrag(null)
          setLive(0)
        }}
        className="relative h-56 cursor-grab touch-pan-y overflow-hidden rounded-2xl border border-border bg-surface outline-offset-2 select-none active:cursor-grabbing"
      >
        {CARDS.map((c, i) => {
          const d = i - at
          const x = d * step
          const y = Math.pow(Math.abs(d), 2) * 14 * bend
          const rot = d * 9 * bend
          return (
            <figure
              key={c.title}
              aria-label={`${c.title}, ${i + 1} de ${CARDS.length}`}
              className="absolute top-8 left-1/2 m-0 grid h-36 place-items-end rounded-xl border border-border-strong p-3 shadow-lg"
              style={{
                width: cardWidth,
                marginLeft: -cardWidth / 2,
                transform: `translate(${x}px, ${y}px) rotate(${rot}deg)`,
                transition: drag || reduce ? 'none' : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
                zIndex: 10 - Math.round(Math.abs(d)),
                background: `linear-gradient(160deg, var(--color-chart-${c.tone}), color-mix(in oklab, var(--color-chart-${c.tone}) 30%, var(--color-surface-elevated)))`,
              }}
            >
              <figcaption className="text-sm font-semibold text-primary-fg">{c.title}</figcaption>
            </figure>
          )
        })}
      </div>
      <div className="mt-3 flex justify-center gap-2">
        <button type="button" aria-label="Anterior" disabled={pos === 0} onClick={() => setPos((p) => clamp(p - 1))} className="h-control-md rounded-md border border-border-strong px-3 text-sm text-fg disabled:opacity-40">
          ←
        </button>
        <button type="button" aria-label="Próxima" disabled={pos === CARDS.length - 1} onClick={() => setPos((p) => clamp(p + 1))} className="h-control-md rounded-md border border-border-strong px-3 text-sm text-fg disabled:opacity-40">
          →
        </button>
      </div>
    </div>
  )
}
