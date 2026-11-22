import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface FlyingPostersProps {
  /** How fast the posters fly toward you. */
  speed?: number
  /** Number of posters in the tunnel. */
  count?: number
  /** Holds the flight. */
  paused?: boolean
  className?: string
}

const POSTERS = [
  { title: 'Verão 2027', src: '/fotos/colecoes/verao-2027.webp' },
  { title: 'Linha praia', src: '/fotos/colecoes/linha-praia.webp' },
  { title: 'Fitness', src: '/fotos/colecoes/fitness.webp' },
  { title: 'Acessórios', src: '/fotos/colecoes/acessorios.webp' },
  { title: 'Básicos', src: '/fotos/colecoes/basicos.webp' },
  { title: 'Calçados', src: '/fotos/colecoes/calcados.webp' },
  { title: 'Infantil', src: '/fotos/colecoes/infantil.webp' },
  { title: 'Liquidação', src: '/fotos/colecoes/liquidacao.webp' },
  { title: 'Padaria', src: '/fotos/lugares/padaria-paes.webp' },
  { title: 'Lençóis', src: '/fotos/viagens/lencois-maranhenses-p.webp' },
]

/**
 * Posters that fly toward you through a tunnel, each at its own spot around
 * the middle, fading in far away and out as they pass; the pointer swings the
 * view a little, as if you were turning your head. Each poster is a CSS 3D
 * element whose depth is updated on every frame. The scene is decoration
 * (hidden from screen readers); the loop rests off screen, and with reduced
 * motion the posters hang still in the tunnel.
 */
export function FlyingPosters({
  speed = 1,
  count = 8,
  paused = false,
  className = '',
}: FlyingPostersProps) {
  const reduce = useReducedMotionConfig() ?? false
  const scene = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const live = useRef({ speed, paused, mx: 0, my: 0, tx: 0, ty: 0 })
  live.current.speed = speed
  live.current.paused = paused
  const posters = Array.from({ length: Math.max(3, Math.min(10, count)) }, (_, i) => {
    const a = i * 2.399963
    return { i, x: Math.cos(a) * (130 + (i % 3) * 40), y: Math.sin(a) * (80 + (i % 2) * 30), phase: i / Math.max(3, Math.min(10, count)), poster: POSTERS[i % POSTERS.length] }
  })

  useEffect(() => {
    const root = scene.current
    const el = world.current
    if (!root || !el) return
    const items = [...el.querySelectorAll<HTMLElement>('[data-poster]')]
    let frame = 0
    let visible = true
    let t = 0
    let last = 0
    const draw = () => {
      const s = live.current
      s.mx += (s.tx - s.mx) * 0.08
      s.my += (s.ty - s.my) * 0.08
      el.style.transform = `rotateY(${s.mx * 14}deg) rotateX(${-s.my * 10}deg)`
      items.forEach((it, i) => {
        const ph = (t * 0.12 + posters[i].phase) % 1
        const z = -1800 + ph * 2000
        it.style.transform = `translate3d(${posters[i].x}px, ${posters[i].y}px, ${z}px)`
        it.style.opacity = String(Math.min(1, ph * 6) * Math.min(1, (1 - ph) * 8))
      })
    }
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      if (!live.current.paused) t += dt * live.current.speed
      draw()
      frame = !live.current.paused && !reduce && visible && !document.hidden ? requestAnimationFrame(tick) : 0
      if (!frame) last = 0
    }
    const wake = () => {
      if (!frame && !live.current.paused && !reduce) frame = requestAnimationFrame(tick)
    }
    if (reduce) t = 0.3
    draw()
    wake()
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake()
    })
    io.observe(root)
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [paused, reduce, posters.length])

  return (
    <div
      ref={scene}
      aria-hidden
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        live.current.tx = ((e.clientX - r.left) / r.width - 0.5) * 2
        live.current.ty = ((e.clientY - r.top) / r.height - 0.5) * 2
      }}
      onPointerLeave={() => {
        live.current.tx = 0
        live.current.ty = 0
      }}
      className={`relative h-72 w-[min(560px,100%)] max-w-full overflow-hidden rounded-2xl border border-border bg-surface ${className}`}
      style={{ perspective: 700 }}
    >
      <div ref={world} className="absolute top-1/2 left-1/2 size-0" style={{ transformStyle: 'preserve-3d' }}>
        {posters.map((p) => (
          <div key={p.i} data-poster className="absolute -top-20 -left-14 h-40 w-28 overflow-hidden rounded-lg border border-white/20 shadow-lg">
            <img src={p.poster.src} alt="" draggable={false} className="size-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-2 text-xs font-semibold text-white">{p.poster.title}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
