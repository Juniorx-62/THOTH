import { useEffect, useId, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { DataState, type DataStatus } from '../_shared/data-state'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface BarDatum {
  label: string
  value: number
}

export type ChartTone = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5'

export interface BarChartProps {
  data: BarDatum[]
  /** Accessible title — also used for the hidden data table. */
  title: string
  orientation?: 'vertical' | 'horizontal'
  tone?: ChartTone
  height?: number
  showGrid?: boolean
  showValues?: boolean
  animate?: boolean
  formatValue?: (v: number) => string
  /** Target value drawn as a dashed line; bars that reach it are marked in the table and readout. */
  goal?: number
  goalLabel?: string
  /** Add a Chart / Table switch; the table is the same data, readable and copyable. */
  tableToggle?: boolean
  /** Estado dos dados: `loading`, `empty` e `error` trocam o gráfico por um aviso do mesmo tamanho. */
  status?: DataStatus
  /** No estado `error`, mostra o botão "Tentar de novo". */
  onRetry?: () => void
  className?: string
}

/**
 * Smallest round axis maximum at or above the data. The steps keep the four
 * quarter ticks round too (246 → 320: 80, 160, 240), instead of jumping to
 * the next 1-2-5 step and leaving half the chart empty (246 → 500).
 */
function niceMax(max: number) {
  if (max <= 0) return 1
  const exp = 10 ** Math.floor(Math.log10(max))
  const f = max / exp
  const step = [1, 1.2, 1.6, 2, 2.4, 3.2, 4, 4.8, 6, 8, 10].find((s) => f <= s + 1e-9) ?? 10
  return Math.round(step * exp * 1e6) / 1e6
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

/** Dependency-free SVG bar chart with hover readout and an accessible table. */
export function BarChart({
  data,
  title,
  orientation = 'vertical',
  tone = 'chart-1',
  height = 240,
  showGrid = true,
  showValues = false,
  animate = true,
  formatValue = (v) => v.toLocaleString('pt-BR'),
  goal,
  goalLabel = 'Meta',
  tableToggle = false,
  status = 'ready',
  onRetry,
  className,
}: BarChartProps) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const titleId = useId()
  const max = niceMax(Math.max(0, goal ?? 0, ...data.map((d) => d.value)))
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max)
  const color = `var(--color-${tone})`
  const vertical = orientation === 'vertical'

  const pad = vertical ? { top: 12, right: 8, bottom: 28, left: 40 } : { top: 4, right: 40, bottom: 20, left: 84 }
  const w = Math.max(0, width - pad.left - pad.right)
  const h = Math.max(0, height - pad.top - pad.bottom)
  const band = (vertical ? w : h) / Math.max(1, data.length)
  const barSize = Math.max(2, band * 0.62)

  if (status !== 'ready') return <DataState status={status} height={height} label={title} onRetry={onRetry} className={className} />

  return (
    <figure ref={ref} className={cx('relative m-0 w-full', className)} aria-labelledby={titleId}>
      <figcaption id={titleId} className="sr-only">
        {title}
      </figcaption>
      {(tableToggle || goal !== undefined) && (
        <div className="mb-3 flex flex-wrap items-center gap-4">
          {goal !== undefined && (
            <span aria-hidden className="inline-flex items-center gap-1.5 text-xs text-fg-muted">
              <span className="w-3 border-t-2 border-dashed border-fg" />
              {goalLabel}: {formatValue(goal)}
            </span>
          )}
          {tableToggle && (
            <div role="group" aria-label="Ver como" className="ml-auto flex rounded-md border border-border p-0.5 text-2xs">
              {(['chart', 'table'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={cx('inline-flex h-6 items-center rounded px-2 pointer-coarse:h-9 pointer-coarse:px-3', view === v ? 'bg-muted text-fg' : 'text-fg-muted hover:text-fg')}
                >
                  {v === 'chart' ? 'Gráfico' : 'Tabela'}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {width > 0 && view === 'chart' && (
        <svg width={width} height={height} role="img" aria-labelledby={titleId} className="block overflow-visible">
          <g transform={`translate(${pad.left},${pad.top})`}>
            {ticks.map((t) => {
              const pos = vertical ? h - (t / max) * h : (t / max) * w
              return (
                <g key={t}>
                  {showGrid &&
                    (vertical ? (
                      <line x1={0} x2={w} y1={pos} y2={pos} className="stroke-border" strokeDasharray={t === 0 ? undefined : '2 3'} />
                    ) : (
                      <line y1={0} y2={h} x1={pos} x2={pos} className="stroke-border" strokeDasharray={t === 0 ? undefined : '2 3'} />
                    ))}
                  <text
                    x={vertical ? -8 : pos}
                    y={vertical ? pos : h + 14}
                    textAnchor={vertical ? 'end' : 'middle'}
                    dominantBaseline={vertical ? 'middle' : 'auto'}
                    className="fill-fg-subtle font-mono text-3xs"
                  >
                    {formatValue(t)}
                  </text>
                </g>
              )
            })}
            {data.map((d, i) => {
              const size = (d.value / max) * (vertical ? h : w)
              const offset = i * band + (band - barSize) / 2
              const dim = hover !== null && hover !== i
              return (
                <g key={d.label} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
                  <rect
                    x={vertical ? i * band : 0}
                    y={vertical ? 0 : i * band}
                    width={vertical ? band : w}
                    height={vertical ? h : band}
                    fill="transparent"
                  />
                  <motion.rect
                    rx={3}
                    fill={color}
                    initial={animate ? (vertical ? { height: 0, y: h } : { width: 0 }) : false}
                    animate={vertical ? { height: size, y: h - size, opacity: dim ? 0.4 : 1 } : { width: size, opacity: dim ? 0.4 : 1 }}
                    transition={{ duration: 0.6, delay: animate ? i * 0.04 : 0, ease: [0.16, 1, 0.3, 1] }}
                    x={vertical ? offset : 0}
                    y={vertical ? undefined : offset}
                    width={vertical ? barSize : undefined}
                    height={vertical ? undefined : barSize}
                  />
                  <text
                    x={vertical ? i * band + band / 2 : -8}
                    y={vertical ? h + 16 : i * band + band / 2}
                    textAnchor={vertical ? 'middle' : 'end'}
                    dominantBaseline={vertical ? 'auto' : 'middle'}
                    className={cx('text-2xs', hover === i ? 'fill-fg' : 'fill-fg-muted')}
                  >
                    {d.label}
                  </text>
                </g>
              )
            })}
            {goal !== undefined &&
              (() => {
                const pos = vertical ? h - (goal / max) * h : (goal / max) * w
                return vertical ? (
                  <line x1={0} x2={w} y1={pos} y2={pos} className="pointer-events-none stroke-fg" strokeWidth={1.5} strokeDasharray="5 4" />
                ) : (
                  <line y1={0} y2={h} x1={pos} x2={pos} className="pointer-events-none stroke-fg" strokeWidth={1.5} strokeDasharray="5 4" />
                )
              })()}
            {(showValues || hover !== null) &&
              data.map((d, i) => {
                if (!showValues && hover !== i) return null
                const size = (d.value / max) * (vertical ? h : w)
                const offset = i * band + (band - barSize) / 2
                return (
                  <text
                    key={`v-${i}`}
                    x={vertical ? offset + barSize / 2 : size + 6}
                    y={vertical ? h - size - 6 : offset + barSize / 2}
                    textAnchor={vertical ? 'middle' : 'start'}
                    dominantBaseline={vertical ? 'auto' : 'middle'}
                    className="pointer-events-none fill-fg font-mono text-3xs font-medium [paint-order:stroke] stroke-background stroke-[3px]"
                  >
                    {formatValue(d.value)}
                  </text>
                )
              })}
          </g>
        </svg>
      )}
      {/* sr-only on a <table> does not clip its height; wrap it so the hidden data table cannot add scroll height. */}
      <div className={view === 'table' ? 'max-h-80 overflow-auto' : 'sr-only'}>
        <table className={view === 'table' ? 'w-full text-left text-xs tabular-nums [&_td]:border-t [&_td]:border-border [&_td]:px-2 [&_td]:py-1.5 [&_th]:px-2 [&_th]:py-1.5 [&_th]:font-medium [&_thead_th]:text-fg-subtle [&_tbody_th]:font-normal [&_tbody_th]:text-fg-muted [&_tbody_th]:border-t [&_tbody_th]:border-border' : undefined}>
          <caption className={view === 'table' ? 'sr-only' : undefined}>{title}</caption>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Valor</th>
              {goal !== undefined && <th scope="col">{goalLabel}</th>}
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.label}>
                <th scope="row">{d.label}</th>
                <td>{formatValue(d.value)}</td>
                {goal !== undefined && <td>{d.value >= goal ? 'Atingiu' : `${goal - d.value === 1 ? 'Falta' : 'Faltam'} ${formatValue(goal - d.value)}`}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
