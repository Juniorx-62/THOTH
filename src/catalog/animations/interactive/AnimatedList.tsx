import { useId, useState } from 'react'
import { motion, useReducedMotionConfig } from 'motion/react'

export interface AnimatedListProps {
  /** How many items the list has. */
  count?: number
  /** Seconds between one item and the next entering. */
  stagger?: number
  /** Height of the scrolling area, in px. */
  height?: number
  className?: string
}

const NAMES = ['Relatório mensal', 'Proposta comercial', 'Contrato de serviço', 'Plano de lançamento', 'Notas da reunião', 'Briefing de campanha', 'Orçamento 2027', 'Roteiro do vídeo', 'Pauta da semana', 'Checklist de entrega', 'Mapa de metas', 'Retrospectiva']

/**
 * A scrolling list whose rows slide in as they reach the viewport, each a
 * moment after the last, with soft fades at the top and bottom. It is a real
 * listbox: Up and Down move the selection, Home and End jump, and the active
 * row scrolls into view. With reduced motion the rows are simply there.
 */
export function AnimatedList({
  count = 12,
  stagger = 0.05,
  height = 280,
  className = '',
}: AnimatedListProps) {
  const reduce = useReducedMotionConfig() ?? false
  const uid = useId()
  const items = NAMES.slice(0, Math.max(3, Math.min(NAMES.length, count)))
  const [active, setActive] = useState(0)
  const go = (i: number) => {
    const next = Math.max(0, Math.min(items.length - 1, i))
    setActive(next)
    document.getElementById(`${uid}-${next}`)?.scrollIntoView({ block: 'nearest' })
  }
  return (
    <div className={`relative w-[min(360px,100%)] max-w-full ${className}`}>
      <ul
        role="listbox"
        aria-label="Documentos"
        aria-activedescendant={`${uid}-${active}`}
        tabIndex={0}
        onKeyDown={(e) => {
          const map: Record<string, number> = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: items.length - 1 }
          if (e.key in map) {
            e.preventDefault()
            go(map[e.key])
          }
        }}
        className="m-0 flex list-none flex-col gap-2 overflow-y-auto rounded-2xl border border-border bg-surface p-3 outline-offset-2"
        style={{ height }}
      >
        {items.map((name, i) => (
          <motion.li
            key={name}
            id={`${uid}-${i}`}
            role="option"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            initial={reduce ? false : { opacity: 0, scale: 0.92, y: 12 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.3, delay: reduce ? 0 : (i % 6) * stagger }}
            className={`cursor-pointer rounded-xl border px-4 py-3 text-sm font-medium ${i === active ? 'border-primary bg-primary/10 text-fg' : 'border-border bg-surface-elevated text-fg-muted hover:text-fg'}`}
          >
            {name}
          </motion.li>
        ))}
      </ul>
      <span aria-hidden className="pointer-events-none absolute inset-x-px top-px h-8 rounded-t-2xl bg-linear-to-b from-surface to-transparent" />
      <span aria-hidden className="pointer-events-none absolute inset-x-px bottom-px h-8 rounded-b-2xl bg-linear-to-t from-surface to-transparent" />
    </div>
  )
}
