import { useEffect, useId, useMemo, useRef, useState, type PointerEvent } from 'react'
import { motion } from 'motion/react'
import { DataState, type DataStatus } from '../_shared/data-state'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface LineSeries {
  name: string
  values: number[]
  tone?: 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5'
}

export interface LineChartProps {
  labels: string[]
  series: LineSeries[]
  title: string
  height?: number
  /** Fill under each line. */
  area?: boolean
  /** Monotone cubic smoothing. */
  smooth?: boolean
  showPoints?: boolean
  showLegend?: boolean
  formatValue?: (v: number) => string
  /** The same measure for the previous period, drawn as a dashed line; the tooltip shows the change. */
  compare?: { name?: string; values: number[] }
  /** Add a Chart / Table switch; the table is the same data, readable and copyable. */
  tableToggle?: boolean
  /** Estado dos dados: `loading`, `empty` e `error` trocam o gráfico por um aviso do mesmo tamanho. */
  status?: DataStatus
  /** No estado `error`, mostra o botão "Tentar de novo". */
  onRetry?: () => void
  className?: string
}

type Pt = [number, number]

/** Monotone cubic interpolation (Fritsch–Carlson) — never overshoots the data. */
function monotonePath(pts: Pt[]): string {
  if (pts.length < 3) return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join('')
  const n = pts.length
  const dx: number[] = []
  const m: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0]
    m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]
  }
  const t: number[] = [m[0]]
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2
  t[n - 1] = m[n - 2]
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = t[i + 1] = 0
      continue
    }
    const a = t[i] / m[i]
    const b = t[i + 1] / m[i]
    const s = a * a + b * b
    if (s > 9) {
      const k = 3 / Math.sqrt(s)
      t[i] = k * a * m[i]
      t[i + 1] = k * b * m[i]
    }
  }
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d += `C${pts[i][0] + h},${pts[i][1] + t[i] * h} ${pts[i + 1][0] - h},${pts[i + 1][1] - t[i + 1] * h} ${pts[i + 1][0]},${pts[i + 1][1]}`
  }
  return d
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

export function LineChart({
  labels,
  series,
  title,
  height = 240,
  area = true,
  smooth = true,
  showPoints = false,
  showLegend = true,
  formatValue = (v) => v.toLocaleString('pt-BR'),
  compare,
  tableToggle = false,
  status = 'ready',
  onRetry,
  className,
}: LineChartProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const compareName = compare?.name ?? 'Período anterior'
  const [hover, setHover] = useState<number | null>(null)
  const id = useId()
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])

  const pad = { top: 12, right: 12, bottom: 26, left: 40 }
  const w = Math.max(0, width - pad.left - pad.right)
  const h = Math.max(0, height - pad.top - pad.bottom)
  const max = niceMax(Math.max(0, ...series.flatMap((s) => s.values), ...(compare?.values ?? [])))
  const x = (i: number) => (labels.length <= 1 ? w / 2 : (i / (labels.length - 1)) * w)
  const y = (v: number) => h - (v / max) * h

  const paths = useMemo(
    () =>
      series.map((s) => {
        const pts: Pt[] = s.values.map((v, i) => [x(i), y(v)])
        const line = smooth ? monotonePath(pts) : pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join('')
        return { line, area: `${line}L${x(s.values.length - 1)},${h}L0,${h}Z` }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, w, h, smooth, max],
  )
  const comparePath = useMemo(() => {
    if (!compare) return ''
    const pts: Pt[] = compare.values.map((v, i) => [x(i), y(v)])
    return smooth ? monotonePath(pts) : pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compare, w, h, smooth, max])
  const change = (now: number, before: number | undefined) => {
    if (!before) return null
    const pct = ((now - before) / before) * 100
    return `${pct >= 0 ? '+' : '−'}${Math.abs(pct).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`
  }
  const legend = (showLegend && series.length > 1) || !!compare

  const onMove = (e: PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const rel = (e.clientX - rect.left) / Math.max(1, rect.width)
    setHover(Math.round(rel * (labels.length - 1)))
  }

  const labelStep = Math.ceil(labels.length / Math.max(1, Math.floor(w / 56)))

  if (status !== 'ready') return <DataState status={status} height={height} label={title} onRetry={onRetry} className={className} />

  return (
    <figure ref={ref} className={cx('relative m-0 w-full', className)}>
      <figcaption id={id} className="sr-only">
        {title}
      </figcaption>
      {(legend || tableToggle) && (
        <div className="mb-3 flex flex-wrap items-center gap-4">
          {legend &&
            series.map((s) => (
              <span key={s.name} aria-hidden className="inline-flex items-center gap-1.5 text-xs text-fg-muted">
                <span className="size-2 rounded-full" style={{ background: `var(--color-${s.tone ?? 'chart-1'})` }} />
                {s.name}
              </span>
            ))}
          {compare && (
            <span aria-hidden className="inline-flex items-center gap-1.5 text-xs text-fg-muted">
              <span className="w-3 border-t-2 border-dashed border-fg-subtle" />
              {compareName}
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
        <svg width={width} height={height} role="img" aria-labelledby={id} className="block overflow-visible">
          <defs>
            {series.map((s, i) => (
              <linearGradient key={s.name} id={`${id}-g${i}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={`var(--color-${s.tone ?? 'chart-1'})`} stopOpacity={0.22} />
                <stop offset="100%" stopColor={`var(--color-${s.tone ?? 'chart-1'})`} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <g transform={`translate(${pad.left},${pad.top})`}>
            {[0, 0.5, 1].map((t) => (
              <g key={t}>
                <line x1={0} x2={w} y1={y(t * max)} y2={y(t * max)} className="stroke-border" strokeDasharray={t ? '2 3' : undefined} />
                <text x={-8} y={y(t * max)} textAnchor="end" dominantBaseline="middle" className="fill-fg-subtle font-mono text-3xs">
                  {formatValue(t * max)}
                </text>
              </g>
            ))}
            {labels.map((l, i) =>
              i % labelStep === 0 ? (
                <text key={l + i} x={x(i)} y={h + 17} textAnchor="middle" className="fill-fg-subtle text-3xs">
                  {l}
                </text>
              ) : null,
            )}
            {compare && (
              <motion.path
                d={comparePath}
                fill="none"
                className="stroke-fg-subtle"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.8 }}
                transition={{ duration: 0.5 }}
              />
            )}
            {series.map((s, i) => {
              const c = `var(--color-${s.tone ?? 'chart-1'})`
              return (
                <g key={s.name}>
                  {area && (
                    <motion.path
                      d={paths[i].area}
                      fill={`url(#${id}-g${i})`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.6, delay: 0.3 }}
                    />
                  )}
                  <motion.path
                    d={paths[i].line}
                    fill="none"
                    stroke={c}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  />
                  {(showPoints || hover !== null) &&
                    s.values.map((v, j) =>
                      showPoints || hover === j ? (
                        <circle key={j} cx={x(j)} cy={y(v)} r={hover === j ? 4 : 2.5} fill={c} className="stroke-surface" strokeWidth={2} />
                      ) : null,
                    )}
                </g>
              )
            })}
            {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={0} y2={h} className="stroke-border-strong" />}
            <rect width={w} height={h} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
          </g>
        </svg>
      )}
      {hover !== null && width > 0 && view === 'chart' && (
        <div
          className="surface-overlay pointer-events-none absolute z-10 min-w-32 rounded-lg px-3 py-2 text-xs"
          style={{
            left: Math.min(pad.left + x(hover) + 12, width - 150),
            top: (legend || tableToggle ? 28 : 0) + 8,
          }}
        >
          <div className="mb-1 font-medium text-fg">{labels[hover]}</div>
          {series.map((s) => (
            <div key={s.name} className="flex items-center justify-between gap-4 text-fg-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full" style={{ background: `var(--color-${s.tone ?? 'chart-1'})` }} />
                {s.name}
              </span>
              <span className="font-mono text-fg tabular-nums">{formatValue(s.values[hover] ?? 0)}</span>
            </div>
          ))}
          {compare && (
            <div className="mt-1 flex items-center justify-between gap-4 border-t border-border pt-1 text-fg-muted">
              <span>{compareName}</span>
              <span className="font-mono tabular-nums">
                {formatValue(compare.values[hover] ?? 0)}
                {change(series[0]?.values[hover] ?? 0, compare.values[hover]) && (
                  <span className="ml-1.5 text-fg">{change(series[0]?.values[hover] ?? 0, compare.values[hover])}</span>
                )}
              </span>
            </div>
          )}
        </div>
      )}
      {/* sr-only on a <table> does not clip its height; wrap it so the hidden data table cannot add scroll height. */}
      <div className={view === 'table' ? 'max-h-80 overflow-auto' : 'sr-only'}>
        <table className={view === 'table' ? 'w-full text-left text-xs tabular-nums [&_td]:border-t [&_td]:border-border [&_td]:px-2 [&_td]:py-1.5 [&_th]:px-2 [&_th]:py-1.5 [&_th]:font-medium [&_thead_th]:text-fg-subtle [&_tbody_th]:font-normal [&_tbody_th]:text-fg-muted [&_tbody_th]:border-t [&_tbody_th]:border-border' : undefined}>
          <caption className={view === 'table' ? 'sr-only' : undefined}>{title}</caption>
          <thead>
            <tr>
              <th scope="col">Rótulo</th>
              {series.map((s) => (
                <th key={s.name} scope="col">
                  {s.name}
                </th>
              ))}
              {compare && <th scope="col">{compareName}</th>}
            </tr>
          </thead>
          <tbody>
            {labels.map((l, i) => (
              <tr key={l + i}>
                <th scope="row">{l}</th>
                {series.map((s) => (
                  <td key={s.name}>{formatValue(s.values[i] ?? 0)}</td>
                ))}
                {compare && <td>{formatValue(compare.values[i] ?? 0)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
