import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface GridMotionProps {
  /** How far the rows slide with the pointer, in px. */
  travel?: number
  /** How quickly the rows catch up with the pointer, 0.02 to 0.3. */
  follow?: number
  className?: string
}

const TILES = [
  { src: '/fotos/premium/aurora-montanhas.webp', label: 'Aurora' },
  { src: '/fotos/premium/costa-turquesa.webp', label: 'Costa' },
  { src: '/fotos/premium/retrato-clara.webp', label: 'Clara' },
  { src: '/fotos/premium/cidade-neon.webp', label: 'Neon' },
  { src: '/fotos/premium/relogio-escuro.webp', label: 'Tempo' },
  { src: '/fotos/premium/lago-dolomitas.webp', label: 'Dolomitas' },
  { src: '/fotos/premium/fone-amarelo.webp', label: 'Som' },
  { src: '/fotos/premium/claraboia-oval.webp', label: 'Claraboia' },
  { src: '/fotos/premium/retrato-rafael.webp', label: 'Rafael' },
  { src: '/fotos/premium/toquio-neon.webp', label: 'Tóquio' },
  { src: '/fotos/premium/lago-alpino.webp', label: 'Alpes' },
  { src: '/fotos/premium/recife-aereo.webp', label: 'Recife' },
  { src: '/fotos/premium/retrato-ana.webp', label: 'Ana' },
  { src: '/fotos/premium/fone-escuro.webp', label: 'Estúdio' },
]
/** Tiles that are type, not a photo: they break the rhythm of the wall. */
const WORDS = ['Projetos', '2026', 'Ao vivo', 'Autoral', 'Novo', 'Estúdio']
const ROWS = 5
const PER_ROW = 7

/**
 * A tilted wall of photo tiles whose rows slide sideways in opposite
 * directions as the pointer moves, each row following it with a different lag
 * so the wall ripples. Photos carry a caption and a few tiles are plain type
 * in the theme's colours. The slide is written straight to each row's
 * transform on every frame while the pointer is over the wall, and stops when
 * it settles. The tiles are decoration, hidden from screen readers; without a
 * mouse, or with reduced motion, the wall stays still.
 */
export function GridMotion({
  travel = 110,
  follow = 0.08,
  className = '',
}: GridMotionProps) {
  const reduce = useReducedMotionConfig() ?? false
  const wall = useRef<HTMLDivElement>(null)
  const live = useRef({ target: 0, current: Array.from({ length: ROWS }, () => 0), travel, follow, wake: () => {} })
  live.current.travel = travel
  live.current.follow = follow

  useEffect(() => {
    const el = wall.current
    if (!el || reduce) return
    const rows = [...el.querySelectorAll<HTMLElement>('[data-row]')]
    let frame = 0
    const tick = () => {
      const s = live.current
      let busy = false
      rows.forEach((row, i) => {
        const dir = i % 2 ? -1 : 1
        const goal = s.target * s.travel * dir
        s.current[i] += (goal - s.current[i]) * s.follow * (1 - i * 0.1)
        if (Math.abs(goal - s.current[i]) > 0.2) busy = true
        row.style.transform = `translateX(${s.current[i]}px)`
      })
      frame = busy ? requestAnimationFrame(tick) : 0
    }
    live.current.wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    return () => cancelAnimationFrame(frame)
  }, [reduce])

  return (
    <div
      ref={wall}
      aria-hidden
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        live.current.target = (e.clientX - r.left) / r.width - 0.5
        live.current.wake()
      }}
      onPointerLeave={() => {
        live.current.target = 0
        live.current.wake()
      }}
      className={`relative h-[26rem] w-[min(760px,100%)] max-w-full overflow-hidden rounded-2xl bg-surface select-none ${className}`}
    >
      <div className="absolute inset-[-35%] flex -rotate-12 flex-col justify-center gap-4">
        {Array.from({ length: ROWS }, (_, r) => {
          const row = Array.from({ length: PER_ROW }, (_, i) => {
            const n = r * PER_ROW + i
            return (n * 5) % 7 === 3 ? { word: WORDS[n % WORDS.length] } : TILES[(n * 3 + r) % TILES.length]
          })
          return (
            <div key={r} data-row className="flex gap-4 will-change-transform" style={{ marginLeft: -((r * 83) % 260) - 120 }}>
              {row.concat(row).map((t, i) =>
                'word' in t ? (
                  <span
                    key={i}
                    className="grid h-32 w-52 shrink-0 place-items-center rounded-2xl border border-border-strong text-xl font-semibold tracking-tight text-fg"
                    style={{ background: `color-mix(in oklab, var(--color-chart-${((r + i) % 5) + 1}) 26%, var(--color-surface-elevated))` }}
                  >
                    {t.word}
                  </span>
                ) : (
                  <span key={i} className="relative h-32 w-52 shrink-0 overflow-hidden rounded-2xl shadow-lg ring-1 ring-fg/10">
                    <img src={t.src} alt="" draggable={false} loading="lazy" className="size-full object-cover" />
                    <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-3 text-sm font-semibold text-white">{t.label}</span>
                  </span>
                ),
              )}
            </div>
          )
        })}
      </div>
      {/* A soft edge, so the wall fades into whatever surrounds it. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,var(--color-surface)_100%)]" />
    </div>
  )
}
