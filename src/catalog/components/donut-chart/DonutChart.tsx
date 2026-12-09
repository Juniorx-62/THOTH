import { useEffect, useId, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { motion, useReducedMotionConfig } from 'motion/react'
import { DataState, type DataStatus } from '../_shared/data-state'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type ChartTone = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5'

const palette: ChartTone[] = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5']

export interface DonutDatum {
  label: string
  value: number
  /** Colour token; defaults to the chart palette, in order. */
  tone?: ChartTone
}

export interface DonutChartProps {
  data: DonutDatum[]
  /** Accessible title — also the caption of the data table. */
  title: string
  /** Donut (a ring with the total in the middle) or pie (a full disc). */
  variant?: 'donut' | 'pie'
  /** Largest diameter in px; the chart shrinks to fit narrow containers. */
  size?: number
  /** Ring thickness as a share of the radius (donut only), from 0.15 to 0.6. */
  thickness?: number
  /** Space between segments, in px. */
  gap?: number
  /** Text above the total in the middle of the donut. */
  totalLabel?: string
  legend?: 'right' | 'bottom' | 'none'
  showPercent?: boolean
  formatValue?: (v: number) => string
  /** Add a Chart / Table switch; the table is the same data, readable and copyable. */
  tableToggle?: boolean
  animate?: boolean
  /** Estado dos dados: `loading`, `empty` e `error` trocam o gráfico por um aviso do mesmo tamanho. */
  status?: DataStatus
  /** No estado `error`, mostra o botão "Tentar de novo". */
  onRetry?: () => void
  className?: string
}

/**
 * Reduced motion from the OS or from a surrounding <MotionConfig reducedMotion="always">.
 * The OS setting is read after mount, so the server HTML and the first render match.
 */
function usePrefersReducedMotion() {
  const config = useReducedMotionConfig()
  const [os, setOs] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setOs(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return os || Boolean(config)
}

const fmtPercent = (p: number) => `${p.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

/** Percentages with one decimal that always add up to exactly 100 (largest remainder). */
function percentages(values: number[]) {
  const total = values.reduce((s, v) => s + Math.max(0, v), 0)
  if (total <= 0) return values.map(() => 0)
  const raw = values.map((v) => (Math.max(0, v) / total) * 1000)
  const out = raw.map(Math.floor)
  let rest = 1000 - out.reduce((s, v) => s + v, 0)
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0])
  for (const [, i] of order) {
    if (rest <= 0) break
    if (raw[i] > 0) {
      out[i]++
      rest--
    }
  }
  return out.map((v) => v / 10)
}

/**
 * Path of one segment between angles a0 and a1 (radians, clockwise from
 * 3 o'clock). The gap is a constant width in px: each straight edge is moved
 * sideways by half of it, as if the pieces were cut with a thick knife.
 */
function segmentPath(c: number, r0: number, r1: number, a0: number, a1: number, gap: number) {
  const sweep = a1 - a0
  if (sweep <= 0) return ''
  const full = sweep >= Math.PI * 2 - 1e-6
  const half = full ? 0 : gap / 2
  const pt = (r: number, a: number) => `${(c + r * Math.cos(a)).toFixed(2)},${(c + r * Math.sin(a)).toFixed(2)}`
  const po = Math.min(Math.asin(Math.min(1, half / r1)), sweep / 2 - 1e-4)
  const o0 = a0 + po
  const o1 = a1 - po
  // Two half arcs, so a 100% segment (start = end) still draws a full circle.
  let d = `M${pt(r1, o0)}A${r1},${r1} 0 0 1 ${pt(r1, (o0 + o1) / 2)}A${r1},${r1} 0 0 1 ${pt(r1, o1)}`
  const apex = half > 0 ? half / Math.sin(sweep / 2) : 0
  if (r0 > 0 && apex < r0) {
    const pi = Math.asin(Math.min(1, half / r0))
    const i0 = a0 + pi
    const i1 = a1 - pi
    d += `L${pt(r0, i1)}A${r0},${r0} 0 0 0 ${pt(r0, (i0 + i1) / 2)}A${r0},${r0} 0 0 0 ${pt(r0, i0)}`
  } else {
    // Pie, or a sliver thinner than the gap: the cut edges meet at one point.
    d += `L${pt(Math.min(apex, r1 * 0.9), (a0 + a1) / 2)}`
  }
  return `${d}Z`
}

/** Donut or pie chart in plain SVG, with a legend, a total and an accessible table. */
export function DonutChart({
  data,
  title,
  variant = 'donut',
  size = 240,
  thickness = 0.34,
  gap = 2,
  totalLabel = 'Total',
  legend = 'right',
  showPercent = true,
  formatValue = (v) => v.toLocaleString('pt-BR'),
  tableToggle = false,
  animate = true,
  status = 'ready',
  onRetry,
  className,
}: DonutChartProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const reduceMotion = usePrefersReducedMotion()
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const [active, setActive] = useState<number | null>(null)

  const total = data.reduce((s, d) => s + Math.max(0, d.value), 0)
  const pct = percentages(data.map((d) => d.value))
  const tones = data.map((d, i) => d.tone ?? palette[i % palette.length])

  // Geometry in viewBox units; the SVG itself scales with the box.
  const pad = 8
  const c = size / 2
  const r1 = c - pad
  const r0 = variant === 'pie' ? 0 : r1 * (1 - Math.min(0.6, Math.max(0.15, thickness)))
  let angle = -Math.PI / 2
  const segments = data.map((d, i) => {
    const sweep = total > 0 ? (Math.max(0, d.value) / total) * Math.PI * 2 : 0
    const a0 = angle
    angle += sweep
    const mid = a0 + sweep / 2
    return { i, a0, a1: angle, mid, path: segmentPath(c, r0, r1, a0, angle, data.length > 1 ? gap : 0) }
  })
  const current = active !== null && data[active] ? active : null
  const intro = animate && !reduceMotion

  const focusItem = (root: Element | null, i: number) =>
    root?.querySelector<HTMLElement | SVGElement>(`[data-donut-item="${(i + data.length) % data.length}"]`)?.focus()
  const onItemKey = (e: KeyboardEvent<Element>, i: number) => {
    const root = e.currentTarget.closest('figure')
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') focusItem(root, i + 1)
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') focusItem(root, i - 1)
    else if (e.key === 'Home') focusItem(root, 0)
    else if (e.key === 'End') focusItem(root, data.length - 1)
    else return
    e.preventDefault()
  }
  /** Spoken description of one item, used when the item itself takes focus. */
  const spoken = (i: number) => `${data[i].label}: ${formatValue(data[i].value)}, ${fmtPercent(pct[i])}`
  const itemEvents = (i: number) => ({
    onPointerEnter: (e: PointerEvent<Element>) => {
      if (e.pointerType === 'mouse') setActive(i)
    },
    onPointerLeave: (e: PointerEvent<Element>) => {
      if (e.pointerType === 'mouse') setActive(null)
    },
    // Touch and pen: a tap shows the value until the next tap.
    onPointerUp: (e: PointerEvent<Element>) => {
      if (e.pointerType !== 'mouse') setActive((a) => (a === i ? null : i))
    },
    onFocus: () => setActive(i),
    onBlur: () => setActive(null),
  })
  const legendFocusable = legend !== 'none'
  /** Pie readout: anchored inside the slice and pushed toward the centre, so it never leaves the disc. */
  const pieTip = (i: number) => {
    const { mid } = segments[i]
    const x = c + Math.cos(mid) * r1 * 0.55
    const y = c + Math.sin(mid) * r1 * 0.55
    const shift = Math.cos(mid) > 0.3 ? '-100%' : Math.cos(mid) < -0.3 ? '0%' : '-50%'
    return { left: `${(x / size) * 100}%`, top: `${(y / size) * 100}%`, transform: `translate(${shift}, -50%)` }
  }

  if (status !== 'ready') return <DataState status={status} height={size} label={title} onRetry={onRetry} className={className} />

  return (
    <figure className={cx('@container relative m-0 w-full', className)}>
      <figcaption id={`${uid}-title`} className="sr-only">
        {title}
      </figcaption>
      {tableToggle && (
        <div className="mb-3 flex justify-end">
          <div role="group" aria-label="Ver como" className="flex rounded-md border border-border p-0.5 text-2xs">
            {(['chart', 'table'] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={cx('inline-flex h-6 items-center rounded px-2', view === v ? 'bg-muted text-fg' : 'text-fg-muted hover:text-fg')}
              >
                {v === 'chart' ? 'Gráfico' : 'Tabela'}
              </button>
            ))}
          </div>
        </div>
      )}
      {view === 'chart' && (
        <div className={cx('flex flex-col items-center gap-6', legend === 'right' && '@xl:flex-row @xl:items-center @xl:gap-8')}>
          <div className="@container relative aspect-square w-full shrink-0" style={{ maxWidth: size }}>
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="block size-full overflow-visible"
              role={legendFocusable ? 'img' : 'group'}
              aria-labelledby={`${uid}-title`}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') setActive(null)
              }}
            >
              <defs>
                <mask id={`${uid}-reveal`} maskUnits="userSpaceOnUse" x={0} y={0} width={size} height={size}>
                  {/* A thick stroke that sweeps clockwise from 12 o'clock uncovers the segments. */}
                  <motion.circle
                    key={intro ? 'intro' : 'still'}
                    cx={c}
                    cy={c}
                    r={c / 2}
                    fill="none"
                    stroke="white"
                    strokeWidth={c + 2}
                    transform={`rotate(-90 ${c} ${c})`}
                    initial={intro ? { pathLength: 0 } : false}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  />
                </mask>
              </defs>
              <g mask={`url(#${uid}-reveal)`}>
                {total <= 0 && <circle cx={c} cy={c} r={(r0 + r1) / 2} fill="none" className="stroke-muted" strokeWidth={Math.max(1, r1 - r0)} />}
                {segments.map((s) => {
                  const on = current === s.i
                  const dim = current !== null && !on
                  const push = on ? 5 : 0
                  return (
                    <path
                      key={data[s.i].label}
                      d={s.path}
                      fill={`var(--color-${tones[s.i]})`}
                      aria-hidden
                      className="pointer-events-none transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none"
                      style={{
                        opacity: dim ? 0.35 : 1,
                        transform: `translate(${(Math.cos(s.mid) * push).toFixed(2)}px, ${(Math.sin(s.mid) * push).toFixed(2)}px)`,
                      }}
                    />
                  )
                })}
              </g>
              {/* The pointer targets stay put while the highlighted slice moves out: with the slice itself as the
                  target, a pointer near its edge fell off it as it moved, and the highlight flickered between two slices. */}
              {segments.map((s) => (
                <path
                  key={data[s.i].label}
                  d={s.path}
                  fill="transparent"
                  data-donut-item={legendFocusable ? undefined : s.i}
                  tabIndex={legendFocusable ? undefined : 0}
                  role={legendFocusable ? undefined : 'img'}
                  aria-label={legendFocusable ? undefined : spoken(s.i)}
                  onKeyDown={legendFocusable ? undefined : (e) => onItemKey(e, s.i)}
                  {...itemEvents(s.i)}
                  className="cursor-pointer outline-none"
                />
              ))}
              {/* Focus ring for keyboard users when the segments themselves take focus. */}
              {!legendFocusable && current !== null && (
                <path
                  d={segmentPath(c, Math.max(0, r0 - 3), r1 + 3, segments[current].a0, segments[current].a1, 0)}
                  fill="none"
                  className="pointer-events-none stroke-ring"
                  strokeWidth={2}
                  style={{
                    transform: `translate(${(Math.cos(segments[current].mid) * 5).toFixed(2)}px, ${(Math.sin(segments[current].mid) * 5).toFixed(2)}px)`,
                  }}
                />
              )}
            </svg>
            {variant === 'donut' && (
              <div
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center"
                style={{ width: `${((r0 * 2 * 0.78) / size) * 100}%` }}
              >
                <span className="max-w-full truncate text-[length:clamp(0.625rem,5cqw,0.8125rem)] text-fg-muted">
                  {current !== null ? data[current].label : totalLabel}
                </span>
                <span className="max-w-full truncate text-[length:clamp(0.875rem,10cqw,1.75rem)] leading-tight font-semibold tracking-tight text-fg tabular-nums">
                  {formatValue(current !== null ? data[current].value : total)}
                </span>
                {/* Always rendered, so the readout keeps its height when it changes. */}
                <span className="text-[length:clamp(0.625rem,5cqw,0.8125rem)] text-fg-subtle tabular-nums">
                  {current !== null ? fmtPercent(pct[current]) : total > 0 ? ' ' : 'Sem dados'}
                </span>
              </div>
            )}
            {variant === 'pie' && current !== null && (
              <div
                aria-hidden
                className="surface-overlay pointer-events-none absolute z-10 w-max max-w-40 rounded-lg px-2.5 py-1.5 text-xs"
                style={pieTip(current)}
              >
                <div className="flex items-center gap-1.5 font-medium text-fg">
                  <span className="size-2 shrink-0 rounded-full" style={{ background: `var(--color-${tones[current]})` }} />
                  <span className="truncate">{data[current].label}</span>
                </div>
                <div className="font-mono text-fg-muted tabular-nums">
                  {formatValue(data[current].value)} · {fmtPercent(pct[current])}
                </div>
              </div>
            )}
          </div>
          {legend !== 'none' && (
            <ul aria-label="Legenda" className={cx('flex w-full min-w-0 flex-col gap-0.5', legend === 'right' ? '@xl:flex-1' : 'max-w-md')}>
              {data.map((d, i) => (
                <li
                  key={d.label}
                  data-donut-item={i}
                  tabIndex={0}
                  aria-label={spoken(i)}
                  onKeyDown={(e) => onItemKey(e, i)}
                  {...itemEvents(i)}
                  className={cx(
                    'flex cursor-default items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-opacity outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring',
                    current === i && 'bg-muted',
                    current !== null && current !== i && 'opacity-60',
                  )}
                >
                  <span aria-hidden className="size-2.5 shrink-0 rounded-sm" style={{ background: `var(--color-${tones[i]})` }} />
                  <span className="min-w-0 flex-1 truncate text-fg-muted">{d.label}</span>
                  <span className="font-mono text-xs text-fg tabular-nums">{formatValue(d.value)}</span>
                  {showPercent && <span className="w-12 text-right font-mono text-xs text-fg-subtle tabular-nums">{fmtPercent(pct[i])}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {/* sr-only on a <table> does not clip its height; wrap it so the hidden data table cannot add scroll height. */}
      <div className={view === 'table' ? 'max-h-80 overflow-auto' : 'sr-only'}>
        <table className={view === 'table' ? 'w-full text-left text-xs tabular-nums [&_td]:border-t [&_td]:border-border [&_td]:px-2 [&_td]:py-1.5 [&_th]:px-2 [&_th]:py-1.5 [&_th]:font-medium [&_thead_th]:text-fg-subtle [&_tbody_th]:font-normal [&_tbody_th]:text-fg-muted [&_tbody_th]:border-t [&_tbody_th]:border-border [&_tfoot_th]:border-t [&_tfoot_th]:border-border-strong [&_tfoot_td]:border-border-strong [&_tfoot_td]:font-medium [&_tfoot_td]:text-fg' : undefined}>
          <caption className={view === 'table' ? 'sr-only' : undefined}>{title}</caption>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Valor</th>
              <th scope="col">Percentual</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={d.label}>
                <th scope="row">{d.label}</th>
                <td>{formatValue(d.value)}</td>
                <td>{fmtPercent(pct[i])}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">{totalLabel}</th>
              <td>{formatValue(total)}</td>
              <td>{total > 0 ? '100%' : '0%'}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </figure>
  )
}
