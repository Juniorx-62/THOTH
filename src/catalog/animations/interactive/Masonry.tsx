import { motion, useReducedMotionConfig } from 'motion/react'

export interface MasonryProps {
  /** Number of columns. */
  columns?: number
  /** Gap between tiles, in px. */
  gap?: number
  /** Seconds between one tile and the next entering. */
  stagger?: number
  className?: string
}

const TILES = [
  { title: 'Aurora boreal', h: 150, src: '/fotos/premium/aurora-montanhas.webp' },
  { title: 'Relógio Aurora', h: 110, src: '/fotos/premium/relogio-escuro.webp' },
  { title: 'Dolomitas', h: 190, src: '/fotos/premium/lago-dolomitas.webp' },
  { title: 'Costa turquesa', h: 130, src: '/fotos/premium/costa-turquesa.webp' },
  { title: 'Claraboia oval', h: 170, src: '/fotos/premium/claraboia-oval.webp' },
  { title: 'Fone Aurora', h: 120, src: '/fotos/premium/fone-escuro.webp' },
  { title: 'Cidade neon', h: 160, src: '/fotos/premium/cidade-neon.webp' },
  { title: 'Lago alpino', h: 140, src: '/fotos/premium/lago-alpino.webp' },
  { title: 'Recife aéreo', h: 100, src: '/fotos/premium/recife-aereo.webp' },
]

/**
 * A masonry grid: tiles of different heights packed into columns with no
 * holes, each rising in a moment after the last and lifting on hover, the photo zooming inside its frame (a CSS transition on the image, so the browser redraws it sharp; scaling the whole tile blurred it). The
 * packing is plain CSS columns, so it needs no measuring and keeps reading
 * order down each column. With reduced motion the tiles are simply there.
 */
export function Masonry({
  columns = 3,
  gap = 12,
  stagger = 0.06,
  className = '',
}: MasonryProps) {
  const reduce = useReducedMotionConfig() ?? false
  return (
    <ul
      className={`m-0 w-[min(560px,100%)] max-w-full list-none rounded-2xl border border-border bg-surface p-3 ${className}`}
      style={{ columnCount: columns, columnGap: gap }}
    >
      {TILES.map((t, i) => (
        <motion.li
          key={t.title}
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={reduce ? undefined : { y: -4 }}
          transition={{ duration: 0.4, delay: reduce ? 0 : i * stagger }}
          className="group relative mb-3 flex break-inside-avoid items-end overflow-hidden rounded-xl border border-border p-3"
          style={{ height: t.h, marginBottom: gap }}
        >
          <img src={t.src} alt="" loading="lazy" decoding="async" draggable={false} className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
          <span className="relative -m-3 mt-auto w-[calc(100%+1.5rem)] bg-linear-to-t from-black/70 to-transparent p-3 text-sm font-semibold text-white">{t.title}</span>
        </motion.li>
      ))}
    </ul>
  )
}
