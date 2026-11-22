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
  { title: 'Gramado', src: '/fotos/viagens/gramado.webp' },
  { title: 'Bonito', src: '/fotos/viagens/bonito.webp' },
  { title: 'Chapada dos Veadeiros', src: '/fotos/viagens/chapada-dos-veadeiros.webp' },
  { title: 'Fernando de Noronha', src: '/fotos/viagens/fernando-de-noronha.webp' },
  { title: 'Lençóis Maranhenses', src: '/fotos/viagens/lencois-maranhenses.webp' },
  { title: 'Recife', src: '/fotos/lugares/recife-mar.webp' },
  { title: 'Padaria', src: '/fotos/lugares/padaria-paes.webp' },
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
        aria-label="Galeria de destinos"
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
              className="absolute top-8 left-1/2 m-0 h-36 overflow-hidden rounded-xl border border-border-strong shadow-lg"
              style={{
                width: cardWidth,
                marginLeft: -cardWidth / 2,
                transform: `translate(${x}px, ${y}px) rotate(${rot}deg)`,
                transition: drag || reduce ? 'none' : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
                zIndex: 10 - Math.round(Math.abs(d)),
              }}
            >
              <img src={c.src} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-2 text-xs font-semibold text-white">{c.title}</figcaption>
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
