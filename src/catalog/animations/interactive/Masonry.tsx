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
  { title: 'Verão 2027', h: 150, src: '/fotos/colecoes/verao-2027.webp' },
  { title: 'Fitness', h: 110, src: '/fotos/colecoes/fitness.webp' },
  { title: 'Café coado', h: 190, src: '/fotos/cafe/cafe-coado.webp' },
  { title: 'Linha praia', h: 130, src: '/fotos/colecoes/linha-praia.webp' },
  { title: 'Fernando de Noronha', h: 170, src: '/fotos/viagens/fernando-de-noronha.webp' },
  { title: 'Acessórios', h: 120, src: '/fotos/colecoes/acessorios.webp' },
  { title: 'Padaria', h: 160, src: '/fotos/lugares/padaria-paes.webp' },
  { title: 'Básicos', h: 140, src: '/fotos/colecoes/basicos.webp' },
  { title: 'Calçados', h: 100, src: '/fotos/colecoes/calcados.webp' },
]

/**
 * A masonry grid: tiles of different heights packed into columns with no
 * holes, each rising in a moment after the last and lifting on hover. The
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
          whileHover={reduce ? undefined : { y: -4, scale: 1.02 }}
          transition={{ duration: 0.4, delay: reduce ? 0 : i * stagger }}
          className="relative mb-3 flex break-inside-avoid items-end overflow-hidden rounded-xl border border-border p-3"
          style={{ height: t.h, marginBottom: gap }}
        >
          <img src={t.src} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
          <span className="relative -m-3 mt-auto w-[calc(100%+1.5rem)] bg-linear-to-t from-black/70 to-transparent p-3 text-sm font-semibold text-white">{t.title}</span>
        </motion.li>
      ))}
    </ul>
  )
}
