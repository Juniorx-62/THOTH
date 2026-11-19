import { useState } from 'react'
import { motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface StackCard {
  title: string
  when: string
  who: string
  /** Square photo of the person. */
  photo: string
  /** Colour token of the card's label: primary, accent, success, info… */
  tone: string
}

export interface CardStackProps {
  cards?: StackCard[]
  /** How far each card behind peeks out above the one in front, in px. */
  gap?: number
  /** How much smaller each card behind is (0.05 = 5% per card). */
  shrink?: number
  /** How the cards move up; the front card drops in half this duration. */
  transition?: Transition
  className?: string
}

export const defaultCards: StackCard[] = [
  { title: 'Reunião de alinhamento', when: 'Hoje, 14:00', who: 'Ana Souza', photo: '/fotos/pessoas/ana.webp', tone: 'primary' },
  { title: 'Revisar a proposta', when: 'Amanhã, 10:30', who: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', tone: 'accent' },
  { title: 'Enviar o orçamento', when: '18/11, 9:00', who: 'Marina Costa', photo: '/fotos/pessoas/marina.webp', tone: 'success' },
  { title: 'Publicar a nova versão', when: '20/11, 16:00', who: 'Bruno Alves', photo: '/fotos/pessoas/bruno.webp', tone: 'info' },
]

/**
 * A stack of cards seen one at a time. A click (or Enter, or Space) drops the
 * front card, sends it to the back and moves the others up. With reduced
 * motion the cards change places without moving.
 */
export function CardStack({
  cards = defaultCards,
  gap = 10,
  shrink = 0.05,
  transition = { type: 'spring', duration: 0.56, bounce: 0.2 },
  className = '',
}: CardStackProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [order, setOrder] = useState(() => cards.map((_, i) => i))
  const [leaving, setLeaving] = useState(false)
  const n = cards.length
  const front = cards[order[0]]
  const move: Transition = reduce ? { duration: 0 } : transition
  // Step 1 is quicker: the front card only gets out of the way.
  const drop: Transition = reduce ? { duration: 0 } : { ...transition, duration: (transition.duration ?? 0.5) / 2 }

  return (
    <div className={`flex flex-col items-center pb-12 ${className}`} style={{ paddingTop: gap * (n - 1) }}>
      <button
        type="button"
        onClick={() => setLeaving(true)}
        className="relative h-[132px] w-[min(280px,85vw)] max-w-full rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <span className="sr-only">{`Mostrar o próximo cartão. Na frente agora: ${front.title}`}</span>
        {cards.map((card, id) => {
          const i = order.indexOf(id) // 0 = front
          const out = leaving && i === 0
          return (
            <motion.div
              key={id}
              aria-hidden
              initial={false}
              // Step 1: the front card drops. Step 2: it goes to the back and the others move up.
              animate={out ? { y: 52, rotate: -3, scale: 1 } : { y: -i * gap, rotate: 0, scale: 1 - i * shrink }}
              transition={out ? drop : move}
              onAnimationComplete={() => {
                if (!out) return
                setOrder(([first, ...rest]) => [...rest, first])
                setLeaving(false)
              }}
              style={{ zIndex: n - i, transformOrigin: '50% 0%' }}
              className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-border-strong bg-surface-elevated p-4 shadow-lg"
            >
              <span className="flex items-center justify-between">
                <span className="inscription" style={{ color: `var(--color-${card.tone})` }}>
                  Tarefa
                </span>
                <span className="font-mono text-2xs text-fg-subtle">
                  {id + 1}/{n}
                </span>
              </span>
              <span className="text-md font-semibold tracking-tight text-fg">{card.title}</span>
              <span className="flex items-center gap-2 text-xs text-fg-muted">
                <img src={card.photo} alt="" width={24} height={24} loading="lazy" decoding="async" draggable={false} className="size-6 rounded-full bg-muted object-cover" />
                {card.who} · {card.when}
              </span>
            </motion.div>
          )
        })}
      </button>
      <span role="status" className="sr-only">
        {`Cartão ${order[0] + 1} de ${n}: ${front.title}`}
      </span>
    </div>
  )
}
