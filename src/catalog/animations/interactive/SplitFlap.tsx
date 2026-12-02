import { useEffect, useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface SplitFlapProps {
  /** Shows the live time of the time zone below, with seconds, instead of the phrases. */
  clock?: boolean
  /** Time zone of the clock (Brasília is America/Sao_Paulo). */
  timeZone?: string
  /** Phrases the board flips through, like a departure board (when the clock is off). */
  words?: string[]
  /** How long each phrase stays, in ms. */
  hold?: number
  /** Time per intermediate letter, in ms. */
  speed?: number
  /** Number of tiles for the phrases: keeps the board width steady. */
  tiles?: number
  /** Holds the board where it is. */
  paused?: boolean
  className?: string
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

/** One tile of the board: the upper half folds down and the lower half of the new character lands. */
function Flap({ value, half, animate }: { value: string; half: number; animate: boolean }) {
  const [st, setSt] = useState({ cur: value, prev: value, n: 0 })
  // A new character: the old one stays under the flap until the new one lands on it.
  if (st.cur !== value) setSt({ cur: value, prev: animate ? st.cur : value, n: animate ? st.n + 1 : st.n })
  const glyph = (side: 'top' | 'bottom', ch: string) => (
    <span className="absolute inset-x-0 grid h-[200%] place-items-center" style={side === 'top' ? { top: 0 } : { bottom: 0 }}>
      {ch}
    </span>
  )
  const face = 'absolute inset-x-0 h-1/2 overflow-hidden bg-surface-elevated'
  return (
    <span aria-hidden className="relative block h-14 w-10 rounded-md font-mono text-3xl font-semibold text-fg shadow-md ring-1 ring-border-strong [perspective:320px]">
      <span className={`${face} top-0 rounded-t-md`}>{glyph('top', st.cur)}</span>
      <span className={`${face} bottom-0 rounded-b-md`}>{glyph('bottom', st.prev)}</span>
      {st.n > 0 && (
        <>
          <span
            key={`t${st.n}`}
            className={`${face} top-0 origin-bottom rounded-t-md [backface-visibility:hidden]`}
            style={{ animation: `split-flap-top ${half}ms cubic-bezier(0.5, 0, 0.9, 0.6) both` }}
          >
            {glyph('top', st.prev)}
            <span className="absolute inset-0 bg-linear-to-b from-transparent to-black/25" />
          </span>
          <span
            key={`b${st.n}`}
            className={`${face} bottom-0 origin-top rounded-b-md [backface-visibility:hidden]`}
            style={{ animation: `split-flap-bottom ${half}ms cubic-bezier(0.1, 0.5, 0.4, 1) ${half}ms both` }}
          >
            {glyph('bottom', st.cur)}
          </span>
        </>
      )}
      <span className="absolute inset-x-0 top-1/2 h-px bg-background/70" />
      <span className="absolute top-1/2 -left-px h-2 w-px -translate-y-1/2 bg-background" />
      <span className="absolute top-1/2 -right-px h-2 w-px -translate-y-1/2 bg-background" />
    </span>
  )
}

/** Hours, minutes and seconds in a time zone, and a line with the date. */
function readClock(timeZone: string) {
  const now = new Date()
  const parts = new Intl.DateTimeFormat('pt-BR', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const pick = (type: string) => parts.find((p) => p.type === type)?.value ?? '00'
  const date = new Intl.DateTimeFormat('pt-BR', { timeZone, weekday: 'long', day: 'numeric', month: 'long' }).format(now)
  return { h: pick('hour'), m: pick('minute'), s: pick('second'), date }
}

/**
 * A split-flap board in the style of a station: every tile is a pair of flaps,
 * the upper half folding down while the lower half of the next character
 * lands, drawn with CSS 3D on transform only. With `clock` it shows the live
 * time in Brasília with seconds, and only the digits that change flip, each
 * second on the second. Without it, tiles run through letters until they land
 * on the next phrase, one after another from the left. Screen readers get the
 * time once a minute (or the phrase), never every second. The clock pauses
 * while off screen; with reduced motion the characters change without flips.
 */
export function SplitFlap({
  clock = true,
  timeZone = 'America/Sao_Paulo',
  words = ['RECIFE 14:20', 'GRAMADO 15:05', 'BONITO 16:40'],
  hold = 2600,
  speed = 50,
  tiles = 13,
  paused = false,
  className = '',
}: SplitFlapProps) {
  const reduce = useReducedMotionConfig() ?? false
  const root = useRef<HTMLDivElement>(null)
  const pad = (s: string) => s.toUpperCase().slice(0, tiles).padEnd(tiles, ' ')

  /* ------------------------------------------------------------- the clock */
  const [now, setNow] = useState<ReturnType<typeof readClock> | null>(null)
  // The first reading puts the digits in place without flipping; changes after it flip.
  const [live, setLive] = useState(false)
  useEffect(() => {
    if (!clock) return
    // Parada (cartão em repouso, movimento reduzido): mostra a hora uma vez, sem relógio correndo.
    if (paused) {
      setNow(readClock(timeZone))
      return
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    let visible = true
    const tick = () => {
      if (visible) setNow(readClock(timeZone))
      // Wake up on the next second boundary, so the seconds flip when the second changes.
      timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 5)
    }
    tick()
    const frame = requestAnimationFrame(() => setLive(true))
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) setNow(readClock(timeZone))
    })
    if (root.current) io.observe(root.current)
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      io.disconnect()
    }
  }, [clock, paused, timeZone])

  /* ------------------------------------------------------------ the phrases */
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(() => pad(words[0] ?? ''))
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // Flip towards the target phrase, one step per tick.
  useEffect(() => {
    if (clock) return
    const target = pad(words[index % Math.max(1, words.length)] ?? '')
    if (reduce) return setShown(target)
    let step = 0
    const tick = () => {
      step++
      let done = true
      setShown((cur) =>
        [...cur]
          .map((ch, i) => {
            if (ch === target[i]) return ch
            // Tile i starts after i steps and lands after a few letters.
            if (step < i + 4) {
              done = false
              return step < i ? ch : GLYPHS[(step * 7 + i * 3) % GLYPHS.length]
            }
            return target[i]
          })
          .join(''),
      )
      if (!done) timer.current = setTimeout(tick, speed)
    }
    tick()
    return () => clearTimeout(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clock, index, reduce, speed, tiles, words.join('|')])

  useEffect(() => {
    if (clock || paused || words.length < 2) return
    const t = setInterval(() => setIndex((i) => (i + 1) % words.length), hold)
    return () => clearInterval(t)
  }, [clock, paused, hold, words.length])

  const animate = !reduce
  const label = clock ? `Horário de Brasília: ${now?.h ?? '--'}:${now?.m ?? '--'}` : words[index % Math.max(1, words.length)]
  // The clock's flips are slow enough to follow; the phrases' are quick, since many tiles run at once.
  const half = clock ? 230 : Math.max(40, speed * 0.9)

  return (
    <div ref={root} className={`flex max-w-full flex-col items-center gap-4 ${className}`}>
      {/* Once a minute for screen readers, not every second. */}
      <p className="sr-only">{label}</p>
      {clock ? (
        <>
          <div aria-hidden className="flex items-center gap-1.5 sm:gap-2">
            {(
              [
                [now?.h ?? '00', 'h'],
                [now?.m ?? '00', 'm'],
                [now?.s ?? '00', 's'],
              ] as const
            ).map(([digits, key], g) => (
              <div key={key} className="flex items-center gap-1.5 sm:gap-2">
                {g > 0 && (
                  <span className="flex flex-col gap-2.5 px-0.5">
                    <span className="size-1.5 rounded-full bg-fg-subtle" />
                    <span className="size-1.5 rounded-full bg-fg-subtle" />
                  </span>
                )}
                <div className="flex gap-1">
                  {[...digits].map((d, i) => (
                    <Flap key={i} value={now ? d : ' '} half={half} animate={animate && live} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p aria-hidden className="m-0 text-center font-mono text-xs tracking-wide text-fg-subtle">
            <span className="uppercase">Horário de Brasília</span> · <span className="first-letter:uppercase">{now?.date ?? ' '}</span>
          </p>
        </>
      ) : (
        <div aria-hidden className="flex flex-wrap justify-center gap-1">
          {[...shown].map((ch, i) => (
            <Flap key={i} value={ch} half={half} animate={animate} />
          ))}
        </div>
      )}
      <style>{'@keyframes split-flap-top { from { transform: rotateX(0); } to { transform: rotateX(-90deg); } } @keyframes split-flap-bottom { from { transform: rotateX(90deg); } to { transform: rotateX(0); } }'}</style>
    </div>
  )
}
