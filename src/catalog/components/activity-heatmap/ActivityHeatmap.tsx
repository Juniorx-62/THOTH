import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotionConfig } from 'motion/react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export interface HeatmapDay {
  /** YYYY-MM-DD */
  date: string
  count: number
}

export type HeatmapTone = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5' | 'fg'

export interface ActivityHeatmapProps {
  days: HeatmapDay[]
  /** Accessible name of the grid: "Contribuições nos últimos 12 meses". */
  label: string
  /** Shown after the total, with its preposition: "nos últimos 12 meses", "em 2025". */
  period: string
  /** What is counted, singular and plural. */
  unit?: { one: string; other: string }
  /** Upper bounds of levels 1, 2 and 3. By default 25 %, 50 % and 75 % of the busiest day. */
  thresholds?: [number, number, number]
  /** 0 = Sunday (calendar in Brazil and GitHub), 1 = Monday. */
  weekStartsOn?: 0 | 1
  /** YYYY-MM-DD of the chosen day; a ring marks it. */
  selectedDate?: string | null
  /** Click, Enter or Space on a day. */
  onSelectDate?: (date: string) => void
  /** Colour of the busiest days; the others mix it with the background. */
  tone?: HeatmapTone
  /** Next to the total, e.g. a period switch. */
  actions?: ReactNode
  locale?: string
  className?: string
}

/* ---------------------------------------------------------------------- */
/* Model                                                                   */
/* ---------------------------------------------------------------------- */

const DAY = 86_400_000
const REVEAL_MS = 420
const toUtc = (iso: string) => Date.parse(`${iso}T00:00:00Z`)
const toIso = (time: number) => new Date(time).toISOString().slice(0, 10)

function buildModel(days: HeatmapDay[], weekStartsOn: number, thresholds: [number, number, number] | undefined, locale: string) {
  const times = days.map((d) => toUtc(d.date)).filter(Number.isFinite)
  const start = times.length ? Math.min(...times) : toUtc('2026-01-01')
  const length = times.length ? Math.round((Math.max(...times) - start) / DAY) + 1 : 0
  const counts = new Array<number>(length).fill(0)
  for (const d of days) {
    const i = Math.round((toUtc(d.date) - start) / DAY)
    if (i >= 0 && i < length) counts[i] += Math.max(0, d.count)
  }
  const max = counts.reduce((m, c) => Math.max(m, c), 0)
  const t = thresholds ?? [Math.max(1, Math.ceil(max * 0.25)), Math.max(2, Math.ceil(max * 0.5)), Math.max(3, Math.ceil(max * 0.75))]
  const levels = counts.map((c) => (c <= 0 ? 0 : c <= t[0] ? 1 : c <= t[1] ? 2 : c <= t[2] ? 3 : 4))
  const lead = (new Date(start).getUTCDay() - weekStartsOn + 7) % 7
  const weeks = Math.ceil((lead + length) / 7)
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
  const months: Array<{ key: string; col: number; label: string }> = []
  for (let i = 0; i < length; i++) {
    const d = new Date(start + i * DAY)
    if (i === 0 || d.getUTCDate() === 1) months.push({ key: `${d.getUTCFullYear()}-${d.getUTCMonth()}`, col: Math.floor((lead + i) / 7), label: tidy(monthFormat.format(d)) })
  }
  // A partial first month too close to the next one would overlap it.
  if (months.length > 1 && months[1].col - months[0].col < 3) months.shift()
  const perLevel = [0, 0, 0, 0, 0]
  for (const l of levels) perLevel[l]++
  return { start, length, lead, weeks, counts, levels, thresholds: t, months, perLevel, total: counts.reduce((a, b) => a + b, 0) }
}

/** "jan." → "Jan", "seg." → "Seg". */
const tidy = (s: string) => {
  const t = s.replace(/\.$/, '')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/* ---------------------------------------------------------------------- */
/* Motion helpers                                                          */
/* ---------------------------------------------------------------------- */

const EASE_ENTER = [0.16, 1, 0.3, 1] as const
const EASE_STANDARD = [0.22, 1, 0.36, 1] as const
const SNAPPY = { type: 'spring', visualDuration: 0.26, bounce: 0.12 } as const
const MORPH = { type: 'spring', visualDuration: 0.42, bounce: 0.16 } as const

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

/** The total, digit by digit: each digit that changes rolls up (or down, when the number falls). */
function RollingNumber({ value, locale, still }: { value: number; locale: string; still: boolean }) {
  const [state, setState] = useState({ value, direction: 1 })
  if (state.value !== value) setState({ value, direction: value > state.value ? 1 : -1 })
  const chars = [...new Intl.NumberFormat(locale).format(value)]
  return (
    <span aria-hidden className="inline-flex">
      {chars.map((ch, i) => {
        const place = chars.length - i
        return (
          <span key={place} className="relative inline-flex overflow-clip [overflow-clip-margin:0.15em]">
            <AnimatePresence mode="popLayout" initial={false} custom={state.direction}>
              <motion.span
                key={ch}
                custom={state.direction}
                variants={{
                  from: (d: number) => (still ? { opacity: 0 } : { opacity: 0, y: `${0.3 * d}em`, filter: 'blur(4px)' }),
                  to: { opacity: 1, y: '0em', filter: 'blur(0px)' },
                  gone: (d: number) => (still ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: `${-0.3 * d}em`, filter: 'blur(2px)', transition: { duration: 0.14, ease: EASE_STANDARD } }),
                }}
                initial="from"
                animate="to"
                exit="gone"
                transition={still ? { duration: 0.15 } : { duration: 0.22, ease: EASE_ENTER, delay: Math.min(place * 0.018, 0.09) }}
                className="inline-block"
              >
                {ch}
              </motion.span>
            </AnimatePresence>
          </span>
        )
      })}
    </span>
  )
}

/** A line that rises in when its text changes. */
function RiseText({ text, still, children }: { text: string; still: boolean; children?: ReactNode }) {
  return (
    <span aria-hidden className="relative inline-flex">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          initial={still ? { opacity: 0 } : { opacity: 0, y: '0.3em', filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: '0em', filter: 'blur(0px)' }}
          exit={still ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: '-0.3em', filter: 'blur(2px)', transition: { duration: 0.14, ease: EASE_STANDARD } }}
          transition={{ duration: still ? 0.15 : 0.22, ease: EASE_ENTER }}
          className="inline-block"
        >
          {children ?? text}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/* ---------------------------------------------------------------------- */
/* Styles that depend on data attributes (level, reveal, highlight)        */
/* ---------------------------------------------------------------------- */

const SPRING_EASE =
  'linear(0,.0258,.09,.1763,.2732,.3724,.4683,.5573,.6376,.7082,.7689,.8202,.8628,.8976,.9256,.9476,.9648,.9778,.9875,.9945,.9994,1.0026,1.0047,1.0058,1.0062,1.0062,1.0059,1.0055,1.0049,1.0043,1.0036,1.0031,1.0025,1.002,1.0016,1.0013,1)'
const STD = 'cubic-bezier(.22,1,.36,1)'
const R = '[data-activity-heatmap]'
const CSS = `
${R}{--level-0:color-mix(in oklch,var(--color-fg) 6.5%,var(--heatmap-surface,var(--color-surface)));--level-1:color-mix(in oklch,var(--heat) 26%,var(--level-0));--level-2:color-mix(in oklch,var(--heat) 50%,var(--level-0));--level-3:color-mix(in oklch,var(--heat) 76%,var(--level-0));--level-4:var(--heat);--spring-ease:${SPRING_EASE};--spring:.58s}
${R} [data-canvas]{--gap:3px;--label:30px;--cell:clamp(9px,calc((100cqi - var(--label) - var(--gap) * 53) / 53),15px);--step:calc(var(--cell) + var(--gap))}
${R} [data-month]{transform:translate(calc(var(--col) * var(--step)));transition:transform var(--spring) var(--spring-ease)}
${R} [data-cell]{--delay:var(--wave);display:block;width:var(--cell);height:var(--cell);flex:none;border-radius:calc(var(--cell) * .28);background:var(--level-0);outline:1.5px solid transparent;outline-offset:1px;-webkit-tap-highlight-color:transparent;transition:background-color .32s ${STD} var(--delay),transform var(--spring) var(--spring-ease) var(--delay),opacity .16s ${STD}}
${R} [data-grid][data-direction=back] [data-cell]{--delay:var(--wave-back)}
${R} [data-cell][data-level="1"]{background:var(--level-1)}
${R} [data-cell][data-level="2"]{background:var(--level-2)}
${R} [data-cell][data-level="3"]{background:var(--level-3)}
${R} [data-cell][data-level="4"]{background:var(--level-4)}
${R} [data-cell][data-empty]{transform:scale(0)}
${R} [data-grid][data-reveal=hidden] [data-cell]{opacity:0;transform:scale(.5);transition:none}
${R} [data-grid][data-reveal=hidden] [data-cell][data-empty]{transform:scale(0)}
${R} [data-grid][data-reveal=revealing] [data-cell]{transition:background-color .32s ${STD} var(--delay),transform var(--spring) var(--spring-ease) var(--delay),opacity .36s cubic-bezier(.16,1,.3,1) var(--delay)}
${R} [data-grid][data-highlight] [data-cell]:not([data-empty]){opacity:.2}
${[0, 1, 2, 3, 4].map((l) => `${R} [data-grid][data-highlight="${l}"] [data-cell][data-level="${l}"]`).join(',')}{opacity:1}
@media (hover:hover) and (pointer:fine){${R} [data-cell]:not([data-empty]):hover{outline-color:color-mix(in oklch,var(--color-fg) 45%,transparent)}}
${R} [data-cell]:focus-visible{outline:2px solid var(--color-ring);outline-offset:2px}
${R} [data-cell][aria-selected=true]:focus-visible{outline-color:transparent}
${R} [data-ring]{transform:translate(calc(var(--col) * var(--step)),calc(var(--row) * var(--step)));width:calc(var(--cell) + 6px);height:calc(var(--cell) + 6px);border-radius:calc(var(--cell) * .28 + 3px);transition:transform var(--spring) var(--spring-ease),opacity .16s ${STD}}
${R} [data-swatch]::before{content:"";width:11px;height:11px;border-radius:3px;background:var(--level-0)}
${[1, 2, 3, 4].map((l) => `${R} [data-swatch="${l}"]::before{background:var(--level-${l})}`).join('')}
@container (max-width:440px){${R} [data-caption-long]{display:none}${R} [data-caption-short]{display:inline}}
@media (prefers-reduced-motion:reduce){${R} [data-cell],${R} [data-grid][data-reveal=revealing] [data-cell]{transition:background-color .15s linear,opacity .15s linear}${R} [data-grid][data-reveal=hidden] [data-cell]{transform:none}${R} [data-cell][data-empty]{opacity:0;transform:none}${R} [data-month],${R} [data-ring]{transition:opacity .15s linear}}
`

/* ---------------------------------------------------------------------- */
/* ActivityHeatmap                                                         */
/* ---------------------------------------------------------------------- */

interface TipContent {
  key: string
  primary: string
  secondary: string
  value: number
  anchor: HTMLElement
}

/**
 * Calendar heatmap, like a GitHub contribution graph: one square per day,
 * darker for busier days. Hovering or focusing a day shows a label that
 * glides between squares; the arrows walk the days; the legend highlights
 * a level; on first view the squares appear in a wave.
 */
export function ActivityHeatmap({
  days,
  label,
  period,
  unit = { one: 'contribuição', other: 'contribuições' },
  thresholds,
  weekStartsOn = 0,
  selectedDate = null,
  onSelectDate,
  tone = 'chart-4',
  actions,
  locale = 'pt-BR',
  className,
}: ActivityHeatmapProps) {
  const still = usePrefersReducedMotion()
  const id = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const plotRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLSpanElement>(null)

  const model = useMemo(() => buildModel(days, weekStartsOn, thresholds, locale), [days, weekStartsOn, thresholds, locale])
  const fmt = useMemo(
    () => ({
      long: new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
      short: new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }),
      number: new Intl.NumberFormat(locale),
    }),
    [locale],
  )
  const noun = (n: number) => (n === 1 ? unit.one : unit.other)
  const amount = (n: number) => (n ? `${fmt.number.format(n)} ${noun(n)}` : `Nenhuma ${unit.one}`)

  // New data later or earlier in time: the colour change ripples in that direction.
  const [range, setRange] = useState({ start: model.start, direction: 1 })
  if (range.start !== model.start) setRange({ start: model.start, direction: model.start > range.start ? 1 : -1 })

  // First view: the squares appear in a wave, once.
  const [reveal, setReveal] = useState<'hidden' | 'revealing' | 'done'>('hidden')
  useEffect(() => {
    if (reveal !== 'hidden') return
    const el = plotRef.current
    if (!el) return
    if (still || typeof IntersectionObserver === 'undefined') {
      setReveal('done')
      return
    }
    const io = new IntersectionObserver(([e]) => e.isIntersecting && requestAnimationFrame(() => setReveal('revealing')), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [reveal, still])
  useEffect(() => {
    if (reveal !== 'revealing') return
    const t = setTimeout(() => setReveal('done'), REVEAL_MS + 700)
    return () => clearTimeout(t)
  }, [reveal])

  const selected = selectedDate ? Math.round((toUtc(selectedDate) - model.start) / DAY) : -1
  const hasSelected = selected >= 0 && selected < model.length
  const [focusIndex, setFocusIndex] = useState<number | null>(null)
  const tabStop = focusIndex !== null && focusIndex < model.length ? focusIndex : hasSelected ? selected : model.length - 1

  // Legend: a level highlighted by pointer/focus (preview) or pinned by a click.
  const [preview, setPreview] = useState<number | null>(null)
  const [pinned, setPinned] = useState<number | null>(null)
  const [legendFocus, setLegendFocus] = useState(0)
  const previewTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const previewLevel = (level: number | null) => {
    clearTimeout(previewTimer.current)
    if (level !== null) setPreview(level)
    else previewTimer.current = setTimeout(() => setPreview(null), 90)
  }
  const highlight = preview ?? pinned
  useEffect(() => () => clearTimeout(previewTimer.current), [])

  const [t1, t2, t3] = model.thresholds
  const levelText = [
    `nenhuma ${unit.one}`,
    t1 === 1 ? `1 ${unit.one}` : `de 1 a ${t1} ${unit.other}`,
    `de ${t1 + 1} a ${t2} ${unit.other}`,
    `de ${t2 + 1} a ${t3} ${unit.other}`,
    `${t3 + 1} ou mais ${unit.other}`,
  ]
  const levelShort = [`nenhuma ${unit.one}`, t1 === 1 ? `1 ${unit.one}` : `1–${t1} ${unit.other}`, `${t1 + 1}–${t2} ${unit.other}`, `${t2 + 1}–${t3} ${unit.other}`, `${t3 + 1}+ ${unit.other}`]
  const dayCount = highlight === null ? '' : `${fmt.number.format(model.perLevel[highlight])} ${model.perLevel[highlight] === 1 ? 'dia' : 'dias'}`
  const caption = highlight === null ? '' : `${dayCount} com ${levelShort[highlight]}`

  /* ------------------------------ tooltip ------------------------------- */

  const [tip, setTip] = useState<TipContent | null>(null)
  const [tipShown, setTipShown] = useState(false)
  const [tipDirection, setTipDirection] = useState<number | 'instant'>('instant')
  const shownBefore = useRef(false)
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const width = useMotionValue<number | 'auto'>('auto')

  const contentFor = (index: number, anchor: HTMLElement): TipContent => {
    const count = model.counts[index]
    const date = new Date(model.start + index * DAY)
    return { key: `day-${toIso(date.getTime())}`, primary: amount(count), secondary: fmt.short.format(date), value: count, anchor }
  }
  const showTip = (content: TipContent) => {
    clearTimeout(hideTimer.current)
    setTipDirection(tip && shownBefore.current ? Math.sign(content.value - tip.value) : 'instant')
    setTip(content)
    setTipShown(true)
  }
  const hideSoon = (ms = 110) => {
    clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => setTipShown(false), ms)
  }
  useEffect(() => () => clearTimeout(hideTimer.current), [])

  // Place the label above its square: glide when it was already showing, jump otherwise.
  useIsoLayoutEffect(() => {
    const root = rootRef.current
    const measure = measureRef.current
    if (!tip || !root || !measure) return
    const place = (glide: boolean) => {
      const box = root.getBoundingClientRect()
      const cell = tip.anchor.getBoundingClientRect()
      const w = Math.ceil(measure.getBoundingClientRect().width)
      const half = w / 2 + 13
      const nx = Math.min(Math.max(cell.left - box.left + cell.width / 2, half + 2), box.width - half - 2)
      const ny = cell.top - box.top
      if (glide) {
        animate(x, nx, SNAPPY)
        animate(y, ny, SNAPPY)
        animate(width, w, MORPH)
      } else {
        x.jump(nx)
        y.jump(ny)
        width.jump(w)
      }
    }
    place(tipShown && shownBefore.current && !still)
    shownBefore.current = tipShown
    if (!tipShown) return
    const scroller = scrollRef.current
    const follow = () => place(false)
    scroller?.addEventListener('scroll', follow, { passive: true })
    return () => scroller?.removeEventListener('scroll', follow)
  }, [tip, tipShown, still])

  /* ------------------------------ grid events --------------------------- */

  const cellOf = (target: EventTarget | null) => {
    const cell = (target as HTMLElement | null)?.closest?.('[data-index]') as HTMLElement | null
    return cell && gridRef.current?.contains(cell) ? { cell, index: Number(cell.dataset.index) } : null
  }
  const focusDay = (index: number) => gridRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)?.focus()

  const onPointerOver = (e: PointerEvent<HTMLDivElement>) => {
    const hit = cellOf(e.target)
    if (hit) showTip(contentFor(hit.index, hit.cell))
  }
  const onPointerLeave = (e: PointerEvent<HTMLDivElement>) => {
    const hit = cellOf(document.activeElement)
    if (hit?.cell.matches(':focus-visible')) showTip(contentFor(hit.index, hit.cell))
    else hideSoon(e.pointerType === 'touch' ? 2400 : 110)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const hit = cellOf(e.target)
    if (!hit) return
    const moves: Record<string, number> = { ArrowUp: hit.index - 1, ArrowDown: hit.index + 1, ArrowLeft: hit.index - 7, ArrowRight: hit.index + 7, Home: 0, End: model.length - 1 }
    if (e.key in moves) {
      e.preventDefault()
      focusDay(Math.min(Math.max(moves[e.key], 0), model.length - 1))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelectDate?.(toIso(model.start + hit.index * DAY))
    } else if (e.key === 'Escape' && tipShown) {
      e.preventDefault()
      setTipShown(false)
    }
  }

  const onLegendKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') return previewLevel(null)
    const moves: Record<string, number> = { ArrowLeft: legendFocus - 1, ArrowRight: legendFocus + 1, Home: 0, End: 4 }
    if (!(e.key in moves)) return
    e.preventDefault()
    const next = Math.min(Math.max(moves[e.key], 0), 4)
    rootRef.current?.querySelector<HTMLElement>(`[data-swatch="${next}"]`)?.focus()
  }

  /* ------------------------------ rendering ----------------------------- */

  const ringShown = hasSelected && reveal !== 'hidden'
  const ringRef = useRef<HTMLSpanElement>(null)
  const ringWasShown = useRef(ringShown)
  // The ring fades in where the day is, instead of sliding in from the corner.
  useIsoLayoutEffect(() => {
    const ring = ringRef.current
    if (ring && ringShown && !ringWasShown.current) {
      ring.style.transitionProperty = 'opacity'
      void ring.offsetWidth
      ring.style.transitionProperty = ''
    }
    ringWasShown.current = ringShown
  }, [ringShown])

  const steps = Math.max(1, model.weeks - 1 + 6)
  const stepMs = Math.min(12, REVEAL_MS / steps)
  const rows = useMemo(
    () =>
      Array.from({ length: 7 }, (_, row) => (
        <div key={row} role="row" className="flex gap-(--gap)">
          {Array.from({ length: model.weeks }, (_, col) => {
            const index = col * 7 + row - model.lead
            const wave = { '--wave': `${Math.round((col + row) * stepMs)}ms`, '--wave-back': `${Math.round((steps - col - row) * stepMs)}ms` } as CSSProperties
            if (index < 0 || index >= model.length) return <span key={col} data-cell="" data-empty="" style={wave} aria-hidden />
            const count = model.counts[index]
            const date = new Date(model.start + index * DAY)
            return (
              <span
                key={col}
                role="gridcell"
                data-cell=""
                data-index={index}
                data-level={model.levels[index]}
                tabIndex={index === tabStop ? 0 : -1}
                aria-selected={onSelectDate ? index === selected : undefined}
                aria-label={`${amount(count)}, ${fmt.long.format(date)}`}
                onClick={() => onSelectDate?.(toIso(date.getTime()))}
                style={wave}
                className={cx(onSelectDate && 'cursor-pointer')}
              />
            )
          })}
        </div>
      )),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [model, stepMs, steps, tabStop, selected, fmt, onSelectDate, unit.one, unit.other],
  )
  const weekdayLabels = useMemo(
    () => Array.from({ length: 7 }, (_, row) => ((row + weekStartsOn) % 7) % 2 === 1 ? tidy(fmt.weekday.format(new Date((3 + ((row + weekStartsOn) % 7)) * DAY))) : ''),
    [fmt, weekStartsOn],
  )
  const ringCol = hasSelected ? Math.floor((selected + model.lead) / 7) : 0
  const ringRow = hasSelected ? (selected + model.lead) % 7 : 0
  const summary = `${fmt.number.format(model.total)} ${noun(model.total)} ${period}`

  return (
    <div
      ref={rootRef}
      data-activity-heatmap=""
      className={cx('@container relative grid min-w-0 gap-4 text-fg', className)}
      style={{ '--heat': tone === 'fg' ? 'var(--color-fg)' : `var(--color-${tone})` } as CSSProperties}
    >
      <style>{CSS}</style>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <p className="m-0 flex min-w-0 flex-wrap items-baseline gap-x-[0.3em] text-sm text-fg-muted tabular-nums">
          <span className="font-medium whitespace-nowrap text-fg">
            <RollingNumber value={model.total} locale={locale} still={still} /> {noun(model.total)}
          </span>{' '}
          <span className="whitespace-nowrap">
            <RiseText text={period} still={still} />
          </span>
          <span className="sr-only" role="status">
            {summary}
          </span>
        </p>
        {actions && <div className="flex flex-none items-center">{actions}</div>}
      </div>

      {/* Scrolls sideways on narrow screens, starting at the most recent weeks; the weekday names stay put. */}
      <div ref={scrollRef} className="-m-1.5 overflow-x-auto overflow-y-hidden overscroll-x-contain p-1.5 [direction:rtl] [scrollbar-color:var(--color-border-strong)_transparent] [scrollbar-width:thin]">
        <div data-canvas="" className="grid w-max [direction:ltr] grid-cols-[var(--label)_auto] grid-rows-[auto_auto] gap-x-(--gap) gap-y-2">
          <div aria-hidden className="relative col-start-2 row-start-1 h-4 text-xs leading-4 text-fg-subtle">
            {model.months.map((m) => (
              <span key={m.key} data-month="" className="absolute top-0 left-0 whitespace-nowrap" style={{ '--col': m.col } as CSSProperties}>
                {m.label}
              </span>
            ))}
          </div>
          <div
            aria-hidden
            className="sticky -left-1.5 z-1 col-start-1 row-span-2 row-start-1 -ml-1.5 grid grid-rows-[repeat(7,var(--cell))] content-end gap-y-(--gap) bg-[var(--heatmap-surface,var(--color-surface))] pr-(--gap) pl-1.5 text-xs text-fg-subtle"
            style={{ marginRight: 'calc(var(--gap) * -1)' }}
          >
            {weekdayLabels.map((w, i) => (
              <span key={i} className="flex h-(--cell) items-center leading-none whitespace-nowrap">
                {w}
              </span>
            ))}
          </div>
          <div ref={plotRef} className="relative col-start-2 row-start-2">
            <div
              ref={gridRef}
              role="grid"
              aria-label={label}
              aria-readonly="true"
              aria-describedby={`${id}-legend`}
              data-grid=""
              data-reveal={reveal}
              data-direction={range.direction < 0 ? 'back' : undefined}
              data-highlight={highlight ?? undefined}
              onPointerOver={onPointerOver}
              onPointerLeave={onPointerLeave}
              onFocus={(e) => {
                const hit = cellOf(e.target)
                if (!hit) return
                setFocusIndex(hit.index)
                showTip(contentFor(hit.index, hit.cell))
              }}
              onBlur={(e) => {
                if (!gridRef.current?.contains(e.relatedTarget as Node | null)) hideSoon(0)
              }}
              onKeyDown={onKeyDown}
              className="grid gap-(--gap) outline-none"
            >
              {rows}
            </div>
            <span
              ref={ringRef}
              data-ring=""
              aria-hidden
              className="pointer-events-none absolute -top-0.75 -left-0.75 border-[1.5px] border-fg"
              style={{ '--col': ringCol, '--row': ringRow, opacity: ringShown ? 1 : 0 } as CSSProperties}
            />
          </div>
        </div>
      </div>

      <div className="flex min-w-0 items-center justify-between gap-3 text-xs text-fg-subtle">
        <span id={`${id}-legend`} className="sr-only">
          Quadrados mais escuros indicam mais {unit.other}. Níveis: {levelText.join(', ')}.
        </span>
        <span className="relative min-w-0 truncate text-fg-muted tabular-nums" aria-live="polite">
          <RiseText text={caption} still={still}>
            {caption && (
              <>
                <span data-caption-long="">{caption}</span>
                <span data-caption-short="" className="hidden">
                  {dayCount}
                </span>
              </>
            )}
          </RiseText>
          <span className="sr-only">{caption}</span>
        </span>
        <span className="flex flex-none items-center gap-2">
          <span aria-hidden className="leading-none">
            Menos
          </span>
          <div role="group" aria-label="Destacar dias por nível" onKeyDown={onLegendKey} className="flex">
            {[0, 1, 2, 3, 4].map((level) => (
              <button
                key={level}
                type="button"
                data-swatch={level}
                tabIndex={level === legendFocus ? 0 : -1}
                aria-pressed={pinned === level}
                aria-label={`Destacar os dias com ${levelText[level]}`}
                onClick={() => setPinned((p) => (p === level ? null : level))}
                onPointerEnter={() => previewLevel(level)}
                onPointerLeave={() => previewLevel(null)}
                onFocus={() => {
                  setLegendFocus(level)
                  previewLevel(level)
                }}
                onBlur={() => previewLevel(null)}
                className="relative grid h-5 w-3.75 cursor-pointer place-items-center rounded-sm outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring aria-pressed:shadow-[inset_0_0_0_1.5px_var(--color-fg)]"
              />
            ))}
          </div>
          <span aria-hidden className="leading-none">
            Mais
          </span>
        </span>
      </div>

      {/* The day label: glides between squares and stretches to its text. */}
      <motion.div aria-hidden className="pointer-events-none absolute top-0 left-0 z-5 size-0" style={{ x, y }}>
        <motion.div
          className="absolute bottom-2 left-0 block rounded-md border border-fg/90 bg-fg px-3 pt-1.75 pb-2 text-background shadow-lg"
          style={{ x: '-50%', transformOrigin: '50% 100%' }}
          initial={false}
          animate={tipShown && tip ? { opacity: 1, scale: 1 } : { opacity: 0, scale: still ? 1 : 0.96 }}
          transition={still ? { duration: tipShown ? 0.15 : 0.1 } : tipShown ? { ...SNAPPY, opacity: { duration: 0.16, ease: EASE_ENTER } } : { duration: 0.12, ease: EASE_STANDARD }}
        >
          <motion.span className="relative block overflow-clip [overflow-clip-margin:8px]" style={{ width }}>
            <span ref={measureRef} className="invisible absolute top-0 left-0 grid w-max">
              <span className="text-sm font-medium whitespace-nowrap tabular-nums">{tip?.primary}</span>
              <span className="text-xs whitespace-nowrap">{tip?.secondary}</span>
            </span>
            <AnimatePresence mode="popLayout" initial={false} custom={tipDirection}>
              {tip && (
                <motion.span
                  key={tip.key}
                  custom={tipDirection}
                  variants={{
                    from: (d: number | 'instant') => (d === 'instant' ? { opacity: 1, y: '0em', filter: 'blur(0px)' } : still ? { opacity: 0 } : { opacity: 0, y: `${0.3 * (d || 1)}em`, filter: `blur(${d ? 4 : 2}px)` }),
                    to: { opacity: 1, y: '0em', filter: 'blur(0px)' },
                    gone: (d: number | 'instant') => (d === 'instant' || still ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: `${-0.3 * (d || 1)}em`, filter: 'blur(2px)', transition: { duration: 0.12, ease: EASE_STANDARD } }),
                  }}
                  initial="from"
                  animate="to"
                  exit="gone"
                  transition={{ duration: still ? 0.15 : 0.22, ease: EASE_ENTER }}
                  className="grid w-max"
                >
                  <span className="text-sm font-medium whitespace-nowrap tabular-nums">{tip.primary}</span>
                  <span className="text-xs whitespace-nowrap text-background/70">{tip.secondary}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.span>
        </motion.div>
      </motion.div>
    </div>
  )
}
