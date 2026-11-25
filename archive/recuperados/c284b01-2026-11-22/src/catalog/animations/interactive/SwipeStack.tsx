import { useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotionConfig, useTransform } from 'motion/react'

export interface SwipeStackProps {
  /** How far a card must be dragged before it goes to the back, in px. */
  threshold?: number
  /** Resting tilt of the cards behind the first, in degrees. */
  tilt?: number
  className?: string
}

const CARDS = [
  { title: 'Fernando de Noronha', text: 'Pernambuco', src: '/fotos/viagens/fernando-de-noronha.webp' },
  { title: 'Lençóis Maranhenses', text: 'Maranhão', src: '/fotos/viagens/lencois-maranhenses.webp' },
  { title: 'Gramado', text: 'Rio Grande do Sul', src: '/fotos/viagens/gramado.webp' },
  { title: 'Chapada dos Veadeiros', text: 'Goiás', src: '/fotos/viagens/chapada-dos-veadeiros.webp' },
]

function TopCard({ card, threshold, onGone, reduce }: { card: (typeof CARDS)[number]; threshold: number; onGone: () => void; reduce: boolean }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-14, 14])
  return (
    <motion.li
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      style={{ x, rotate, zIndex: 10 }}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > threshold) {
          animate(x, Math.sign(info.offset.x) * 380, { duration: reduce ? 0 : 0.25, onComplete: onGone })
        } else animate(x, 0, reduce ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 28 })
      }}
      className="absolute inset-0 cursor-grab touch-pan-y rounded-2xl border border-border-strong p-5 shadow-lg active:cursor-grabbing"
      aria-label={`${card.title}, ${card.text}. Arraste para o lado para ver o próximo destino.`}
    >
      <Content card={card} />
    </motion.li>
  )
}

function Content({ card }: { card: (typeof CARDS)[number] }) {
  return (
    <div className="relative flex h-full flex-col justify-end overflow-hidden rounded-xl p-4">
      <img src={card.src} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent" />
      <p className="relative text-lg font-semibold text-white">{card.title}</p>
      <p className="relative text-sm text-white/80">{card.text}</p>
    </div>
  )
}

/**
 * A pile of cards where you drag the top one sideways to send it to the back
 * of the pile: it rotates as it moves, and past the threshold it flies off
 * and slips under the others, which each move one place forward. A card
 * released early springs back. A Next button does the same for keyboard and
 * assistive tech. With reduced motion the cards swap without travel.
 */
export function SwipeStack({
  threshold = 90,
  tilt = 4,
  className = '',
}: SwipeStackProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [order, setOrder] = useState(() => CARDS.map((_, i) => i))
  const next = () => setOrder((o) => [...o.slice(1), o[0]])
  return (
    <div className={`w-[min(300px,100%)] max-w-full ${className}`}>
      <ul aria-label="Destinos" className="relative m-0 h-56 list-none p-0">
        {order
          .slice()
          .reverse()
          .map((id) => {
            const rank = order.indexOf(id)
            return rank === 0 ? (
              <TopCard key={id} card={CARDS[id]} threshold={threshold} onGone={next} reduce={reduce} />
            ) : (
              <motion.li
                key={id}
                aria-hidden
                animate={{ scale: 1 - rank * 0.05, y: rank * 10, rotate: (rank % 2 ? 1 : -1) * tilt * rank * 0.5 }}
                transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 26 }}
                className="absolute inset-0 rounded-2xl border border-border-strong p-5 shadow-md"
                style={{ zIndex: 10 - rank }}
              >
                <Content card={CARDS[id]} />
              </motion.li>
            )
          })}
      </ul>
      <button type="button" onClick={next} className="mx-auto mt-4 block h-control-md rounded-md border border-border-strong px-4 text-sm font-medium text-fg">
        Próximo destino
      </button>
    </div>
  )
}
