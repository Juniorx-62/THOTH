import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react'
import { motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface FanCard {
  image: string
  alt: string
  title: string
}

const card = (file: string, title: string, alt: string): FanCard => ({ image: `/kit/assets/fotos/${file}-v.jpg`, title, alt })

const defaultCards: FanCard[] = [
  card('montanha-neblina', 'Neblina', 'Montanha coberta de neblina'),
  card('floresta-luz', 'Floresta', 'Feixe de luz entre os troncos de uma floresta'),
  card('baloes', 'Capadócia', 'Balões coloridos sobre os vales da Capadócia'),
  card('atitlan', 'Atitlán', 'Píer de madeira sobre o Lago Atitlán'),
  card('arvore-lago', 'Árvore no lago', 'Árvore solitária dentro de um lago'),
]

export interface FanCardsProps {
  cards?: FanCard[]
  /** Angle between the first and the last card when open, in degrees. */
  spread?: number
  /** How much the card under the pointer rises, in px. */
  lift?: number
  /** How much each card turns sideways in 3D, in degrees. */
  twist?: number
  transition?: Transition
  className?: string
}

/** Card size, in px: smaller cards on narrow screens keep the fan readable. */
const SIZES = { regular: [92, 124], small: [78, 106] } as const

/**
 * A stack of photos that opens into a fan when the pointer (or keyboard focus)
 * arrives. The card under the pointer rises toward you and its neighbours make
 * room. Click a card to make it the album cover: it goes on top of the stack.
 * On touch screens the first tap opens the fan.
 */
export function FanCards({
  cards = defaultCards,
  spread = 36,
  lift = 18,
  twist = 8,
  transition = { type: 'spring', duration: 0.5, bounce: 0.25 },
  className = '',
}: FanCardsProps) {
  const reduce = useReducedMotionConfig() ?? false
  const n = cards.length
  const [open, setOpen] = useState(false)
  const [hot, setHot] = useState<number | null>(null)
  const [cover, setCover] = useState(Math.floor(n / 2))
  const [width, setWidth] = useState(320)
  const box = useRef<HTMLDivElement>(null)
  const pointerType = useRef('mouse')

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // The fan turns around a point below the cards. It sits as far down as the width allows:
  // the top outer corner of the last card must stay inside the box.
  const [cardW, cardH] = width < 320 ? SIZES.small : SIZES.regular
  const half = ((spread / 2) * Math.PI) / 180
  const reach = (width / 2 - 8 - (cardW / 2) * Math.cos(half)) / Math.max(0.05, Math.sin(half))
  const origin = Math.min(4, Math.max(1.6, reach / cardH)) // in card heights, from the top edge
  const t: Transition = reduce ? { duration: 0 } : transition

  const pose = (i: number) => {
    const c = i - (n - 1) / 2 // -2 … 2
    if (!open) return { rotate: c * 0.9, x: 0, y: 0, z: 0, rotateY: 0, scale: 1 }
    const isHot = hot === i
    const away = hot === null || isHot ? 0 : Math.sign(i - hot) * 10
    return {
      rotate: n > 1 ? (c * spread) / (n - 1) : 0,
      x: away,
      y: isHot ? -lift : Math.abs(c) * 2,
      z: isHot ? 40 : -Math.abs(c) * 12,
      rotateY: isHot ? 0 : -c * twist,
      scale: isHot ? 1.05 : 1,
    }
  }

  const close = () => {
    setOpen(false)
    setHot(null)
  }
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close()
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation()
      close()
    }
  }

  return (
    <div className={`flex w-[min(340px,88vw)] max-w-full flex-col items-center gap-3 ${className}`}>
      <div
        ref={box}
        role="group"
        aria-label="Fotos do álbum"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && close()}
        onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
          pointerType.current = e.pointerType
          // Touch: a tap on the empty area closes the open fan.
          if (e.pointerType !== 'mouse' && open && e.target === e.currentTarget) close()
        }}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        className="relative w-full [perspective:900px]"
        style={{ height: cardH + lift + 52 }}
      >
        {cards.map((c, i) => {
          const isCover = cover === i
          return (
            <motion.button
              key={c.image + i}
              type="button"
              aria-pressed={isCover}
              aria-label={`${c.title}${isCover ? ', capa do álbum' : ''}`}
              initial={false}
              animate={pose(i)}
              transition={t}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHot(i)}
              onFocus={(e) => {
                setOpen(true)
                if (e.currentTarget.matches(':focus-visible')) setHot(i)
              }}
              onClick={() => {
                // Touch: the first tap only opens the fan.
                if (pointerType.current !== 'mouse' && !open) return setOpen(true)
                setCover(i)
                if (pointerType.current !== 'mouse') setHot(i)
              }}
              className="absolute bottom-6 left-1/2 overflow-hidden rounded-xl bg-muted shadow-lg ring-1 ring-black/10 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{
                width: cardW,
                height: cardH,
                marginLeft: -cardW / 2,
                originX: 0.5,
                originY: origin,
                zIndex: open ? (hot === i ? 50 : i) : isCover ? 50 : i,
              }}
            >
              <img src={c.image} alt="" draggable={false} className="size-full object-cover select-none" />
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-2 pt-6 pb-1.5 text-left text-2xs font-medium text-white">
                {c.title}
              </span>
              {isCover && (
                <span className="absolute top-1.5 left-1.5 rounded-full bg-primary px-1.5 py-0.5 text-3xs font-semibold text-primary-fg shadow-sm">Capa</span>
              )}
            </motion.button>
          )
        })}
      </div>
      {/* The badge shows the cover on screen; screen readers hear the change here. */}
      <p aria-live="polite" className="sr-only">
        Capa do álbum: {cards[cover]?.title}
      </p>
    </div>
  )
}
