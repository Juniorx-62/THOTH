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
  { title: 'Manhã na serra', h: 150, tone: 1 },
  { title: 'Estúdio aberto', h: 110, tone: 2 },
  { title: 'Feira de design', h: 190, tone: 3 },
  { title: 'Rua das flores', h: 130, tone: 4 },
  { title: 'Detalhe em cerâmica', h: 170, tone: 5 },
  { title: 'Oficina de luz', h: 120, tone: 2 },
  { title: 'Entrega de sábado', h: 160, tone: 1 },
  { title: 'Mesa de cores', h: 140, tone: 3 },
  { title: 'Ateliê coletivo', h: 100, tone: 4 },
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
          style={{
            height: t.h,
            marginBottom: gap,
            background: `linear-gradient(160deg, color-mix(in oklab, var(--color-chart-${t.tone}) 60%, var(--color-surface-elevated)), var(--color-surface-elevated))`,
          }}
        >
          <span className="text-sm font-semibold text-fg">{t.title}</span>
        </motion.li>
      ))}
    </ul>
  )
}
