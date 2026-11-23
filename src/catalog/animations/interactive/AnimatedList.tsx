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

const DOCS = [
  { name: 'Relatório mensal', kind: 'PDF', by: 'Ana Duarte', when: 'há 2 h', size: '1,2 MB', tone: 1 },
  { name: 'Proposta comercial', kind: 'DOC', by: 'Rafael Lima', when: 'há 3 h', size: '340 KB', tone: 2 },
  { name: 'Contrato de serviço', kind: 'PDF', by: 'Beatriz Alves', when: 'ontem', size: '218 KB', tone: 1 },
  { name: 'Plano de lançamento', kind: 'XLS', by: 'Diego Prado', when: 'ontem', size: '96 KB', tone: 4 },
  { name: 'Notas da reunião', kind: 'DOC', by: 'Camila Rocha', when: 'ter', size: '42 KB', tone: 2 },
  { name: 'Briefing de campanha', kind: 'PDF', by: 'Lucas Matos', when: 'ter', size: '2,4 MB', tone: 1 },
  { name: 'Orçamento 2027', kind: 'XLS', by: 'Carla Nunes', when: 'seg', size: '180 KB', tone: 4 },
  { name: 'Roteiro do vídeo', kind: 'DOC', by: 'Marcos Reis', when: 'seg', size: '58 KB', tone: 2 },
  { name: 'Pauta da semana', kind: 'DOC', by: 'Ana Duarte', when: 'dom', size: '22 KB', tone: 2 },
  { name: 'Checklist de entrega', kind: 'XLS', by: 'Rafael Lima', when: 'dom', size: '34 KB', tone: 4 },
  { name: 'Mapa de metas', kind: 'PDF', by: 'Beatriz Alves', when: 'sáb', size: '860 KB', tone: 1 },
  { name: 'Retrospectiva', kind: 'PDF', by: 'Diego Prado', when: 'sáb', size: '1,8 MB', tone: 1 },
]

/**
 * A scrolling list of documents whose rows slide in as they reach the
 * viewport, each a moment after the last, with soft fades at the top and
 * bottom. Each row has its file type, name, who changed it and when. It is a
 * real listbox: Up and Down move the selection, Home and End jump, and the
 * active row scrolls into view. With reduced motion the rows are simply there.
 */
export function AnimatedList({
  count = 12,
  stagger = 0.05,
  height = 300,
  className = '',
}: AnimatedListProps) {
  const reduce = useReducedMotionConfig() ?? false
  const uid = useId()
  const items = DOCS.slice(0, Math.max(3, Math.min(DOCS.length, count)))
  const [active, setActive] = useState(0)
  const go = (i: number) => {
    const next = Math.max(0, Math.min(items.length - 1, i))
    setActive(next)
    document.getElementById(`${uid}-${next}`)?.scrollIntoView({ block: 'nearest' })
  }
  return (
    <div className={`relative w-[min(440px,100%)] max-w-full ${className}`}>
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
        {items.map((d, i) => (
          <motion.li
            key={d.name}
            id={`${uid}-${i}`}
            role="option"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            initial={reduce ? false : { opacity: 0, scale: 0.94, y: 14 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 0.35, delay: reduce ? 0 : (i % 6) * stagger, ease: [0.16, 1, 0.3, 1] }}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 ${i === active ? 'border-primary bg-primary/10' : 'border-border bg-surface-elevated hover:border-border-strong'}`}
          >
            <span
              aria-hidden
              className="grid size-10 shrink-0 place-items-center rounded-lg text-2xs font-bold tracking-wide text-white"
              style={{ background: `linear-gradient(150deg, var(--color-chart-${d.tone}), color-mix(in oklab, var(--color-chart-${d.tone}) 60%, black))` }}
            >
              {d.kind}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium text-fg">{d.name}</span>
              <span className="truncate text-xs text-fg-subtle">
                {d.by} · {d.when}
              </span>
            </span>
            <span className="shrink-0 font-mono text-2xs text-fg-subtle">{d.size}</span>
          </motion.li>
        ))}
      </ul>
      <span aria-hidden className="pointer-events-none absolute inset-x-px top-px h-8 rounded-t-2xl bg-linear-to-b from-surface to-transparent" />
      <span aria-hidden className="pointer-events-none absolute inset-x-px bottom-px h-8 rounded-b-2xl bg-linear-to-t from-surface to-transparent" />
    </div>
  )
}
