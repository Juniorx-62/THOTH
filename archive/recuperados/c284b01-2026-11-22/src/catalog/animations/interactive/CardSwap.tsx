import { useEffect, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface CardSwapProps {
  /** Seconds between swaps. */
  interval?: number
  /** Offset between stacked cards, in px. */
  spread?: number
  /** Holds the swapping. */
  paused?: boolean
  className?: string
}

const CARDS = [
  { title: 'Rápido', text: 'Carrega em menos de um segundo.', tone: 'var(--color-chart-1)' },
  { title: 'Seguro', text: 'Dados protegidos de ponta a ponta.', tone: 'var(--color-chart-2)' },
  { title: 'Simples', text: 'Sem configuração para começar.', tone: 'var(--color-chart-3)' },
  { title: 'Flexível', text: 'Cresce junto com o seu time.', tone: 'var(--color-chart-4)' },
]

/**
 * A stack of cards that takes turns: the front card drops out of the stack,
 * and the others each move one place forward while it slips in at the back,
 * on a loop. Hovering the stack holds it, so a card can be read.
 * Plain content in a list for screen readers; with reduced motion the stack
 * stays still.
 */
export function CardSwap({
  interval = 3.5,
  spread = 28,
  paused = false,
  className = '',
}: CardSwapProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [order, setOrder] = useState(() => CARDS.map((_, i) => i))
  const [dropping, setDropping] = useState(false)
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (reduce || paused || held) return
    let drop = 0
    const id = window.setInterval(() => {
      setDropping(true)
      drop = window.setTimeout(() => {
        setOrder((o) => [...o.slice(1), o[0]])
        setDropping(false)
      }, 500)
    }, interval * 1000)
    return () => {
      window.clearInterval(id)
      window.clearTimeout(drop)
    }
  }, [interval, paused, held, reduce])

  return (
    <ul
      aria-label="Vantagens"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      className={`relative m-0 h-64 w-[min(380px,100%)] max-w-full list-none p-0 ${className}`}
      style={{ perspective: 900 }}
    >
      {CARDS.map((c, i) => {
        const rank = order.indexOf(i)
        const front = rank === 0
        const y = front && dropping ? 200 : rank * -spread * 0.6
        return (
          <li
            key={c.title}
            className="absolute inset-x-0 bottom-0 h-44 rounded-2xl border border-border-strong p-5 shadow-lg"
            style={{
              background: `linear-gradient(150deg, color-mix(in oklab, ${c.tone} 55%, var(--color-surface-elevated)), var(--color-surface-elevated))`,
              transform: `translate3d(${rank * spread * 0.6}px, ${y}px, ${-rank * 60}px) rotateX(${front && dropping ? 0 : 4}deg) scale(${1 - rank * 0.04})`,
              transition: reduce ? 'none' : 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1), opacity 400ms',
              zIndex: CARDS.length - rank,
              opacity: front && dropping ? 0.2 : 1,
            }}
          >
            <h3 className="text-md font-semibold text-fg">{c.title}</h3>
            <p className="mt-1 text-sm text-fg-muted">{c.text}</p>
          </li>
        )
      })}
    </ul>
  )
}
