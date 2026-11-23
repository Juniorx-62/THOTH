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
  { title: 'Escolha a peça', text: 'Navegue pela biblioteca e veja cada uma funcionando de verdade.', tone: 1, photo: '/fotos/premium/costa-turquesa.webp' },
  { title: 'Ajuste ao seu jeito', text: 'Mude as propriedades e acompanhe o código mudando junto.', tone: 2, photo: '/fotos/premium/lago-alpino.webp' },
  { title: 'Teste em qualquer tela', text: 'Confira em celular, tablet e computador, nos dois temas.', tone: 3, photo: '/fotos/premium/cidade-neon.webp' },
  { title: 'Exporte o código', text: 'Leve só os arquivos de que precisa para o seu projeto.', tone: 4, photo: '/fotos/premium/aurora-montanhas.webp' },
  { title: 'Publique', text: 'Tudo pronto para ir ao ar, sem retrabalho.', tone: 5, photo: '/fotos/premium/toquio-neon.webp' },
]

/**
 * Cards that pile up as you scroll: each one sticks near the top and the ones
 * it covers shrink a little, so the pile reads like a deck. Every card has a
 * step number, a title, a line of text and a photo. Stickiness is plain CSS
 * (position: sticky); only the shrinking is written on scroll, one frame at a
 * time. The area scrolls with the wheel and hands the wheel back to the page
 * at its ends. With reduced motion the cards stack without shrinking.
 */
export function ScrollStack({
  count = 5,
  shrink = 0.04,
  height = 340,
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
    const top = el.getBoundingClientRect().top
    const k = el.getBoundingClientRect().height / (el.offsetHeight || 1)
    items.forEach((card, i) => {
      let covers = 0
      for (let j = i + 1; j < items.length; j++) {
        const stuck = (items[j].getBoundingClientRect().top - top) / k <= 16 + j * 14 + 4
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
      className={`w-[min(480px,100%)] max-w-full overflow-y-auto rounded-2xl border border-border bg-surface px-4 ${className}`}
      style={{ height }}
    >
      <ul className="m-0 list-none p-0 pt-4">
        {cards.map((c, i) => (
          <li
            key={c.title}
            data-card
            className="sticky mb-6 grid h-44 origin-top grid-cols-[1fr_38%] gap-4 overflow-hidden rounded-2xl border border-border-strong p-4 shadow-xl"
            style={{
              top: 16 + i * 14,
              background: `linear-gradient(150deg, color-mix(in oklab, var(--color-chart-${c.tone}) 38%, var(--color-surface-elevated)), var(--color-surface-elevated) 70%)`,
            }}
          >
            <div className="flex min-w-0 flex-col justify-between">
              <span className="font-mono text-xs tracking-widest text-fg-subtle">
                {String(i + 1).padStart(2, '0')} / {String(cards.length).padStart(2, '0')}
              </span>
              <div>
                <h3 className="text-lg leading-tight font-semibold tracking-tight text-fg">{c.title}</h3>
                <p className="mt-1.5 text-sm text-fg-muted">{c.text}</p>
              </div>
            </div>
            <img src={c.photo} alt="" draggable={false} className="size-full rounded-xl object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
          </li>
        ))}
      </ul>
      <div aria-hidden style={{ height: height * 0.6 }} />
    </div>
  )
}
