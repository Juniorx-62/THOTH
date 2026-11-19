import { useEffect, useRef, useState } from 'react'
import { animate, cubicBezier, motion, useInView, useMotionValue, useReducedMotionConfig, useTransform, type AnimationPlaybackControls, type MotionValue } from 'motion/react'

export interface NumberRollProps {
  value?: number
  /** 'currency' writes reais (R$ 12.847,90); 'number' a whole number (12.848). */
  format?: 'currency' | 'number'
  /** Seconds each digit takes to land. */
  duration?: number
  /** Seconds before the first digit moves. */
  delay?: number
  /** Seconds between one digit and the next. */
  stagger?: number
  /** Cubic-bezier points of each digit's spin, or 'linear'. */
  ease?: [number, number, number, number] | 'linear'
  /** Line under the number; empty hides it. */
  label?: string
  /** Holds the digits where they are (they start on the first moment they are not paused). */
  paused?: boolean
  className?: string
}

const formats = {
  currency: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }),
  number: new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }),
}

/** The number as it is shown: R$ 12.847,90 or 12.848. */
export const formatNumber = (value: number, format: 'currency' | 'number') => formats[format].format(value)
export const digitCount = (text: string) => (text.match(/\d/g) ?? []).length

/** Each strip holds 0–9 twice, so every digit spins one full turn before landing. */
const STRIP = Array.from({ length: 20 }, (_, n) => n % 10)

/**
 * Each digit spins like a mechanical counter until it lands on the value, in
 * Brazilian format, one digit after the other, when the number comes into
 * view. Tabular figures keep the number from shaking. One progress value
 * (0 → 1) drives the whole run, and each digit maps its own slice of it.
 * Rendered on the server, paused before it starts, and with reduced motion,
 * the final number shows.
 */
export function NumberRoll({
  value = 12847.9,
  format = 'currency',
  duration = 1.2,
  delay = 0,
  stagger = 0.07,
  ease = [0.16, 1, 0.3, 1],
  label = 'Faturamento de novembro',
  paused = false,
  className = '',
}: NumberRollProps) {
  const text = formatNumber(value, format)
  const total = Math.max(0.001, delay + duration + stagger * Math.max(0, digitCount(text) - 1))
  const curve = ease === 'linear' ? (v: number) => v : cubicBezier(...ease)
  const reduce = useReducedMotionConfig() ?? false
  const root = useRef<HTMLDivElement>(null)
  const inView = useInView(root, { once: true })
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  /** Progress of the whole run: 1 is the final number (what the server renders). */
  const t = useMotionValue(1)
  const [started, setStarted] = useState(false)
  const run = useRef<AnimationPlaybackControls | null>(null)
  const settings = JSON.stringify([text, duration, delay, stagger, ease])

  useEffect(() => {
    if (!paused && inView && !reduce) setStarted(true)
  }, [paused, inView, reduce])

  // Waiting to start, the digits sit at 0; paused before the start (or reduced motion), the final number.
  useEffect(() => {
    if (!started) t.set(paused || reduce ? 1 : 0)
  }, [started, paused, reduce, t])

  // New settings while paused show the final number again; while playing, the run starts over.
  const lastSettings = useRef(settings)
  useEffect(() => {
    if (settings !== lastSettings.current && pausedRef.current) setStarted(false)
    lastSettings.current = settings
  }, [settings])

  useEffect(() => {
    if (!started || reduce) return
    const controls = animate(t, [0, 1], { duration: total, ease: 'linear' })
    run.current = controls
    if (pausedRef.current) controls.pause()
    return () => {
      controls.stop()
      run.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, reduce, settings])

  useEffect(() => {
    if (paused) run.current?.pause()
    else run.current?.play()
  }, [paused])

  let digit = -1
  return (
    <div ref={root} className={`flex flex-col items-center gap-2 ${className}`}>
      <span className="text-4xl leading-[1.1] font-semibold tracking-tight text-fg tabular-nums">
        <span className="sr-only">{text}</span>
        <span aria-hidden className="inline-flex items-start">
          {Array.from(text).map((ch, i) => {
            // Keys count from the right, so units stay units when the number grows.
            if (!/\d/.test(ch)) {
              return (
                <span key={`${text.length - i}-${ch}`} className="inline-block h-[1.1em] whitespace-pre">
                  {ch}
                </span>
              )
            }
            digit += 1
            const from = (delay + digit * stagger) / total
            return <Digit key={text.length - i} value={Number(ch)} start={from} end={from + duration / total} t={t} curve={curve} />
          })}
        </span>
      </span>
      {label && <span className="inscription text-fg-subtle">{label}</span>}
    </div>
  )
}

function Digit({ value, start, end, t, curve }: { value: number; start: number; end: number; t: MotionValue<number>; curve: (v: number) => number }) {
  const y = useTransform(t, (v) => {
    const local = Math.min(1, Math.max(0, (v - start) / (end - start || 1)))
    return `${(-curve(local) * (10 + value) * 5).toFixed(3)}%` // 20 digits on the strip: 5% each
  })
  return (
    // The mask fades the window's edges: digits roll in and out like on a drum.
    <span className="relative inline-block h-[1.1em] overflow-hidden [mask-image:linear-gradient(transparent,#000_15%,#000_85%,transparent)]">
      <span className="invisible">0</span>
      <motion.span className="absolute inset-x-0 top-0 flex flex-col items-center" style={{ y }}>
        {STRIP.map((n, k) => (
          <span key={k} className="block h-[1.1em]">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  )
}
