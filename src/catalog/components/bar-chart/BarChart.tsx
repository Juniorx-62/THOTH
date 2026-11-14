import { useEffect, useId, useRef, useState } from 'react'
import { motion } from 'motion/react'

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
  className?: string
}

function niceMax(max: number) {
  if (max <= 0) return 1
  const exp = 10 ** Math.floor(Math.log10(max))
  const f = max / exp
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * exp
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
  formatValue = (v) => v.toLocaleString('en-US'),
  className,
}: BarChartProps) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const titleId = useId()
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)))
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max)
  const color = `var(--color-${tone})`
  const vertical = orientation === 'vertical'

  const pad = vertical ? { top: 12, right: 8, bottom: 28, left: 40 } : { top: 4, right: 40, bottom: 20, left: 84 }
  const w = Math.max(0, width - pad.left - pad.right)
  const h = Math.max(0, height - pad.top - pad.bottom)
  const band = (vertical ? w : h) / Math.max(1, data.length)
  const barSize = Math.max(2, band * 0.62)

  return (
    <figure ref={ref} className={cx('relative m-0 w-full', className)} aria-labelledby={titleId}>
      <figcaption id={titleId} className="sr-only">
        {title}
      </figcaption>
      {width > 0 && (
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
                  {(showValues || hover === i) && (
                    <text
                      x={vertical ? offset + barSize / 2 : size + 6}
                      y={vertical ? h - size - 6 : offset + barSize / 2}
                      textAnchor={vertical ? 'middle' : 'start'}
                      dominantBaseline={vertical ? 'auto' : 'middle'}
                      className="fill-fg font-mono text-3xs font-medium"
                    >
                      {formatValue(d.value)}
                    </text>
                  )}
                </g>
              )
            })}
          </g>
        </svg>
      )}
      {/* sr-only on a <table> does not clip its height; wrap it so the hidden data table cannot add scroll height. */}
      <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <tbody>
            {data.map((d) => (
              <tr key={d.label}>
                <th scope="row">{d.label}</th>
                <td>{formatValue(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
