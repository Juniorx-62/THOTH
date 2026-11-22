import { useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface ScrollStackProps {
  /** How many cards are in the stack (up to five). */
  count?: number
  /** How much each covered card shrinks, 0 to 0.1. */
  shrink?: number
  /** Height of the scrolling area, in px. */
  height?: number
  className?: string
}

const CARDS = [
  { title: '1 · Escolha', text: 'Navegue pelas peças e veja cada uma funcionando.', tone: 1 },
  { title: '2 · Ajuste', text: 'Mude as propriedades e acompanhe o código.', tone: 2 },
  { title: '3 · Teste', text: 'Confira em celular, tablet e computador.', tone: 3 },
  { title: '4 · Exporte', text: 'Leve os arquivos para o seu projeto.', tone: 4 },
  { title: '5 · Publique', text: 'Pronto para ir ao ar.', tone: 5 },
]

/**
 * Cards that pile up as you scroll: each one sticks near the top and the ones
 * it covers shrink a little, so the pile reads like a deck. Stickiness is
 * plain CSS (position: sticky); only the shrinking is written on scroll, one
 * frame at a time. The area scrolls with the wheel and hands the wheel back
 * to the page at its ends. With reduced motion the cards stack without
 * shrinking.
 */
export function ScrollStack({
  count = 5,
  shrink = 0.04,
  height = 320,
  className = '',
}: ScrollStackProps) {
  const reduce = useReducedMotionConfig() ?? false
  const area = useRef<HTMLDivElement>(null)
  const raf = useRef(0)
  const cards = CARDS.slice(0, Math.max(2, Math.min(5, count)))

  const update = () => {
    raf.current = 0
    const el = area.current
    if (!el || reduce) return
    const items = [...el.querySelectorAll<HTMLElement>('[data-card]')]
    items.forEach((card, i) => {
      let covers = 0
      for (let j = i + 1; j < items.length; j++) {
        const stuck = items[j].getBoundingClientRect().top - el.getBoundingClientRect().top <= 16 + j * 14 + 4
        if (stuck) covers++
      }
      card.style.transform = `scale(${1 - covers * shrink})`
    })
  }

  return (
    <div
      ref={area}
      onScroll={() => {
        if (!raf.current) raf.current = requestAnimationFrame(update)
      }}
      className={`w-[min(420px,100%)] max-w-full overflow-y-auto rounded-2xl border border-border bg-surface px-4 ${className}`}
      style={{ height }}
    >
      <ul className="m-0 list-none p-0 pt-4">
        {cards.map((c, i) => (
          <li
            key={c.title}
            data-card
            className="sticky mb-6 h-40 origin-top rounded-2xl border border-border-strong p-5 shadow-lg"
            style={{
              top: 16 + i * 14,
              background: `linear-gradient(150deg, color-mix(in oklab, var(--color-chart-${c.tone}) 60%, var(--color-surface-elevated)), var(--color-surface-elevated))`,
            }}
          >
            <h3 className="text-md font-semibold text-fg">{c.title}</h3>
            <p className="mt-1 text-sm text-fg-muted">{c.text}</p>
          </li>
        ))}
      </ul>
      <div aria-hidden style={{ height: height * 0.6 }} />
    </div>
  )
}
