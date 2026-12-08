import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { motion, useReducedMotionConfig } from 'motion/react'
import { DataState, type DataStatus } from '../_shared/data-state'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type ChartTone = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5'

const palette: ChartTone[] = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5']

export interface RadarSeries {
  name: string
  /** One value per axis, in the same order as `axes`. */
  values: number[]
  tone?: ChartTone
}

export interface RadarChartProps {
  /** Axis names, clockwise from the top. Works best with 5 to 8. */
  axes: string[]
  /** One or two series read best; more get crowded. */
  series: RadarSeries[]
  /** Accessible title — also the caption of the data table. */
  title: string
  /** Value at the outer ring; defaults to a round number above the data. */
  max?: number
  /** Number of grid rings. */
  levels?: number
  grid?: 'polygon' | 'circle'
  /** Largest width in px; the chart shrinks to fit narrow containers. */
  size?: number
  showPoints?: boolean
  /** Ring values along the top axis. */
  showScale?: boolean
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

/** Smallest round axis maximum at or above the data. */
function niceMax(max: number) {
  if (max <= 0) return 1
  const exp = 10 ** Math.floor(Math.log10(max))
  const f = max / exp
  const step = [1, 1.2, 1.6, 2, 2.4, 3.2, 4, 4.8, 6, 8, 10].find((s) => f <= s + 1e-9) ?? 10
  return Math.round(step * exp * 1e6) / 1e6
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

/** Radar (spider) chart in plain SVG: grid rings, spokes, one polygon per series and an accessible table. */
export function RadarChart({
  axes,
  series,
  title,
  max: maxProp,
  levels = 4,
  grid = 'polygon',
  size = 480,
  showPoints = true,
  showScale = true,
  formatValue = (v) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 }),
  tableToggle = false,
  animate = true,
  status = 'ready',
  onRetry,
  className,
}: RadarChartProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const reduceMotion = usePrefersReducedMotion()
  const [ref, width] = useWidth<HTMLDivElement>()
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const [active, setActive] = useState<number | null>(null)
  const [focusSeries, setFocusSeries] = useState<number | null>(null)
  const [hidden, setHidden] = useState<string[]>([])

  const n = axes.length
  const max = maxProp ?? niceMax(Math.max(0, ...series.flatMap((s) => s.values)))
  const tones = series.map((s, i) => s.tone ?? palette[i % palette.length])
  const shown = series.map((s) => !hidden.includes(s.name))

  // Room for the HTML axis labels around the plot. Labels wrap between words,
  // so the margin only has to fit the longest single word; narrow charts use smaller text.
  const small = width > 0 && width < 380
  const charWidth = small ? 6 : 6.7
  const longestWord = Math.max(4, ...axes.flatMap((a) => a.split(/\s+/).map((w) => w.length)))
  const mx = Math.max(44, Math.min(longestWord * charWidth + 12, width * (small ? 0.3 : 0.26)))
  const my = 38
  const r = Math.max(0, Math.min((width - mx * 2) / 2, (size - my * 2) / 2))
  const w = width
  const h = r * 2 + my * 2
  const c = { x: w / 2, y: my + r }
  const angle = (i: number) => -Math.PI / 2 + (i / Math.max(1, n)) * Math.PI * 2
  const at = (i: number, radius: number) => [c.x + Math.cos(angle(i)) * radius, c.y + Math.sin(angle(i)) * radius] as const
  const shape = (radii: number[]) => radii.map((rad, i) => `${i ? 'L' : 'M'}${at(i, rad).map((v) => v.toFixed(2)).join(',')}`).join('') + 'Z'
  const collapsed = shape(axes.map(() => 0))
  const intro = animate && !reduceMotion
  const current = active !== null && active < n ? active : null

  const valueOf = (s: RadarSeries, i: number) => s.values[i] ?? 0
  const spoken = (i: number) =>
    `${axes[i]}: ${series
      .filter((_, k) => shown[k])
      .map((s) => `${s.name} ${formatValue(valueOf(s, i))}`)
      .join(', ')}`

  /** Pointer anywhere over the plot picks the nearest spoke. */
  const onMove = (e: PointerEvent<SVGRectElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    // The plot is w px wide: dividing by the scale keeps a reduced preview pointing at the right spoke.
    const k = box.width / w || 1
    const dx = (e.clientX - box.left) / k - c.x
    const dy = (e.clientY - box.top) / k - c.y
    if (Math.hypot(dx, dy) < 6) return
    const turn = (Math.atan2(dy, dx) + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2)
    setActive(Math.round(turn / ((Math.PI * 2) / n)) % n)
  }

  const focusAxis = (root: Element | null, i: number) => root?.querySelector<HTMLElement>(`[data-radar-axis="${(i + n) % n}"]`)?.focus()
  const onAxisKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const root = e.currentTarget.closest('figure')
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') focusAxis(root, i + 1)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') focusAxis(root, i - 1)
    else if (e.key === 'Home') focusAxis(root, 0)
    else if (e.key === 'End') focusAxis(root, n - 1)
    else return
    e.preventDefault()
  }

  const toggleSeries = (name: string) =>
    setHidden((list) => (list.includes(name) ? list.filter((x) => x !== name) : list.length < series.length - 1 ? [...list, name] : list))

  if (status !== 'ready') return <DataState status={status} height={Math.min(size, 360)} label={title} onRetry={onRetry} className={className} />

  return (
    <figure className={cx('relative m-0 w-full', className)}>
      <figcaption id={`${uid}-title`} className="sr-only">
        {title}
      </figcaption>
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        {series.length > 1 ? (
          <div role="group" aria-label="Séries: mostrar ou esconder" className="flex flex-wrap gap-1">
            {series.map((s, i) => (
              <button
                key={s.name}
                type="button"
                aria-pressed={shown[i]}
                onClick={() => toggleSeries(s.name)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setFocusSeries(i)}
                onPointerLeave={() => setFocusSeries(null)}
                onFocus={() => setFocusSeries(i)}
                onBlur={() => setFocusSeries(null)}
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs transition-colors outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring',
                  shown[i] ? 'text-fg-muted hover:bg-muted hover:text-fg' : 'text-fg-subtle line-through hover:bg-muted',
                )}
              >
                <span
                  aria-hidden
                  className={cx('size-2.5 rounded-full border-2', !shown[i] && 'bg-transparent!')}
                  style={{ borderColor: `var(--color-${tones[i]})`, background: `var(--color-${tones[i]})` }}
                />
                {s.name}
              </button>
            ))}
          </div>
        ) : (
          series[0] && (
            <span aria-hidden className="inline-flex items-center gap-1.5 px-2 py-1 text-xs text-fg-muted">
              <span className="size-2.5 rounded-full" style={{ background: `var(--color-${tones[0]})` }} />
              {series[0].name}
            </span>
          )
        )}
        {tableToggle && (
          <div role="group" aria-label="Ver como" className="ml-auto flex rounded-md border border-border p-0.5 text-2xs">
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
        )}
      </div>
      {view === 'chart' && (
        <>
          <div ref={ref} className="relative mx-auto w-full" style={{ maxWidth: size, height: width > 0 ? h : size * 0.85 }}>
            {width > 0 && r > 0 && (
              <svg width={w} height={h} aria-hidden className="block overflow-visible">
                {Array.from({ length: levels }, (_, k) => {
                  const rad = (r * (k + 1)) / levels
                  const outer = k === levels - 1
                  return grid === 'circle' ? (
                    <circle key={k} cx={c.x} cy={c.y} r={rad} fill="none" className="stroke-border" strokeDasharray={outer ? undefined : '2 3'} />
                  ) : (
                    <path key={k} d={shape(axes.map(() => rad))} fill="none" className="stroke-border" strokeDasharray={outer ? undefined : '2 3'} />
                  )
                })}
                {axes.map((a, i) => {
                  const [x, y] = at(i, r)
                  return (
                    <line
                      key={a + i}
                      x1={c.x}
                      y1={c.y}
                      x2={x}
                      y2={y}
                      className={current === i ? 'stroke-fg-subtle' : 'stroke-border'}
                      strokeWidth={current === i ? 1.5 : 1}
                    />
                  )
                })}
                {showScale &&
                  Array.from({ length: levels }, (_, k) => (
                    <text
                      key={k}
                      x={c.x + 4}
                      y={c.y - (r * (k + 1)) / levels}
                      dominantBaseline="middle"
                      className="fill-fg-subtle stroke-background font-mono text-3xs"
                      strokeWidth={3}
                      paintOrder="stroke"
                    >
                      {formatValue((max * (k + 1)) / levels)}
                    </text>
                  ))}
                {series.map((s, si) => {
                  const d = shape(axes.map((_, i) => (Math.min(max, Math.max(0, valueOf(s, i))) / max) * r))
                  const dim = focusSeries !== null && focusSeries !== si
                  return (
                    <motion.path
                      key={`${s.name}-${intro ? 'intro' : 'still'}`}
                      initial={intro ? { d: collapsed, opacity: 0 } : false}
                      animate={{ d: shown[si] ? d : collapsed, opacity: shown[si] ? (dim ? 0.25 : 1) : 0 }}
                      transition={{ duration: 0.7, delay: intro ? si * 0.12 : 0, ease: [0.16, 1, 0.3, 1] }}
                      fill={`var(--color-${tones[si]})`}
                      fillOpacity={focusSeries === si ? 0.3 : 0.16}
                      stroke={`var(--color-${tones[si]})`}
                      strokeWidth={2}
                      strokeLinejoin="round"
                    />
                  )
                })}
                {series.map((s, si) =>
                  shown[si]
                    ? axes.map((_, i) => {
                        const on = current === i
                        if (!showPoints && !on) return null
                        const [x, y] = at(i, (Math.min(max, Math.max(0, valueOf(s, i))) / max) * r)
                        return (
                          <circle
                            key={`${s.name}-${i}`}
                            cx={x}
                            cy={y}
                            r={on ? 4.5 : 3}
                            fill={`var(--color-${tones[si]})`}
                            className="stroke-surface transition-[r] duration-150 motion-reduce:transition-none"
                            strokeWidth={1.5}
                            opacity={focusSeries !== null && focusSeries !== si ? 0.3 : 1}
                          />
                        )
                      })
                    : null,
                )}
                <rect
                  width={w}
                  height={h}
                  fill="transparent"
                  onPointerMove={onMove}
                  onPointerDown={onMove}
                  onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
                />
              </svg>
            )}
            {width > 0 &&
              r > 0 &&
              axes.map((a, i) => {
                const [x, y] = at(i, r + 9)
                const cos = Math.cos(angle(i))
                const sin = Math.sin(angle(i))
                const side = cos > 0.25 ? 'right' : cos < -0.25 ? 'left' : 'middle'
                const shift = side === 'right' ? '0%' : side === 'left' ? '-100%' : '-50%'
                const lift = side === 'middle' ? (sin < 0 ? '-100%' : '0%') : '-50%'
                return (
                  <button
                    key={a + i}
                    type="button"
                    data-radar-axis={i}
                    aria-label={spoken(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                    onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
                    onClick={() => setActive(i)}
                    onKeyDown={(e) => onAxisKey(e, i)}
                    className={cx(
                      'absolute rounded px-0.5 py-0.5 leading-tight text-balance break-words transition-colors outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring',
                      small ? 'text-3xs' : 'text-2xs',
                      side === 'right' ? 'text-left' : side === 'left' ? 'text-right' : 'text-center',
                      current === i ? 'font-medium text-fg' : 'text-fg-muted hover:text-fg',
                    )}
                    style={{ left: x, top: y, transform: `translate(${shift}, ${lift})`, maxWidth: side === 'middle' ? mx * 2 : mx - 4 }}
                  >
                    {a}
                  </button>
                )
              })}
          </div>
          {/* Readout: the values on the spoke under the pointer or with focus. */}
          <div aria-hidden className="mt-2 flex min-h-9 flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs">
            {current === null ? (
              <span className="text-fg-subtle">Passe o mouse ou toque em um eixo para ver os valores.</span>
            ) : (
              <>
                <span className="font-medium text-fg">{axes[current]}</span>
                {series.map((s, si) =>
                  shown[si] ? (
                    <span key={s.name} className="inline-flex items-center gap-1.5 text-fg-muted">
                      <span className="size-2 rounded-full" style={{ background: `var(--color-${tones[si]})` }} />
                      {s.name}
                      <span className="font-mono text-fg tabular-nums">{formatValue(valueOf(s, current))}</span>
                    </span>
                  ) : null,
                )}
              </>
            )}
          </div>
        </>
      )}
      {/* sr-only on a <table> does not clip its height; wrap it so the hidden data table cannot add scroll height. */}
      <div className={view === 'table' ? 'max-h-80 overflow-auto' : 'sr-only'}>
        <table className={view === 'table' ? 'w-full text-left text-xs tabular-nums [&_td]:border-t [&_td]:border-border [&_td]:px-2 [&_td]:py-1.5 [&_th]:px-2 [&_th]:py-1.5 [&_th]:font-medium [&_thead_th]:text-fg-subtle [&_tbody_th]:font-normal [&_tbody_th]:text-fg-muted [&_tbody_th]:border-t [&_tbody_th]:border-border' : undefined}>
          <caption className={view === 'table' ? 'sr-only' : undefined}>
            {title} (escala de 0 a {formatValue(max)})
          </caption>
          <thead>
            <tr>
              <th scope="col">Eixo</th>
              {series.map((s) => (
                <th key={s.name} scope="col">
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {axes.map((a, i) => (
              <tr key={a + i}>
                <th scope="row">{a}</th>
                {series.map((s) => (
                  <td key={s.name}>{formatValue(valueOf(s, i))}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
