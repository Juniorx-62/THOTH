import { useEffect, useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

const PHOTOS = [
  '/fotos/premium/aurora-montanhas.webp',
  '/fotos/premium/costa-turquesa.webp',
  '/fotos/premium/lago-dolomitas.webp',
  '/fotos/premium/cidade-neon.webp',
  '/fotos/premium/relogio-escuro.webp',
  '/fotos/premium/claraboia-oval.webp',
  '/fotos/premium/recife-aereo.webp',
  '/fotos/premium/fone-amarelo.webp',
  '/fotos/premium/toquio-neon.webp',
  '/fotos/premium/lago-alpino.webp',
  '/fotos/premium/retrato-ana.webp',
  '/fotos/premium/retrato-rafael.webp',
  '/fotos/premium/fone-escuro.webp',
  '/fotos/premium/retrato-clara.webp',
]

export interface DomeGalleryProps {
  /** Number of tiles on the dome. */
  count?: number
  /** Radius of the dome, in px. */
  radius?: number
  /** Spins the dome slowly when nobody is dragging it. */
  autoRotate?: boolean
  className?: string
}

/**
 * Photos spread over a sphere (Fibonacci layout) that you can drag to spin,
 * like a ball of photos. Each tile is placed with CSS 3D
 * (rotateY, rotateX and translateZ), so there is no 3D library; the sphere
 * keeps turning a little after you let go and, if asked, drifts on its own.
 * Tiles facing away fade out. Decoration with a drag gesture: with reduced
 * motion the dome only turns while dragged.
 */
export function DomeGallery({
  count = 48,
  radius = 210,
  autoRotate = true,
  className = '',
}: DomeGalleryProps) {
  const reduce = useReducedMotionConfig() ?? false
  const sphere = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)
  const live = useRef({ rx: -12, ry: 0, vx: 0, vy: 0, last: null as null | { x: number; y: number }, auto: autoRotate, frame: 0 })
  live.current.auto = autoRotate

  useEffect(() => {
    let onScreen = true
    const tick = () => {
      const s = live.current
      if (!s.last) {
        s.ry += s.vy + (s.auto && !reduce ? 0.15 : 0)
        s.rx += s.vx
        s.vx *= 0.95
        s.vy *= 0.95
      }
      if (sphere.current) sphere.current.style.transform = `translateZ(${-radius}px) rotateX(${s.rx}deg) rotateY(${s.ry}deg)`
      s.frame = document.hidden || !onScreen ? 0 : requestAnimationFrame(tick)
    }
    live.current.frame = requestAnimationFrame(tick)
    const wake = () => {
      if (!live.current.frame && onScreen && !document.hidden) live.current.frame = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      if (onScreen) wake()
    })
    if (sphere.current?.parentElement) io.observe(sphere.current.parentElement)
    document.addEventListener('visibilitychange', wake)
    return () => {
      cancelAnimationFrame(live.current.frame)
      io.disconnect()
      document.removeEventListener('visibilitychange', wake)
    }
  }, [radius, reduce])

  const tiles = Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / Math.max(1, count - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const theta = i * 2.399963
    // Direction on the sphere → the rotations that bring a flat tile there.
    const ry = (Math.atan2(Math.cos(theta) * r, Math.sin(theta) * r) * 180) / Math.PI
    const rx = (-Math.asin(y) * 180) / Math.PI
    // Rounded: the server and the browser can differ in the last digits of the trig, which would mismatch on hydration.
    return { i, ry: Math.round(ry * 100) / 100, rx: Math.round(rx * 100) / 100 }
  })

  return (
    <div
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        live.current.last = { x: e.clientX, y: e.clientY }
        setDragging(true)
      }}
      onPointerMove={(e) => {
        const s = live.current
        if (!s.last) return
        s.vy = (e.clientX - s.last.x) * 0.35
        s.vx = -(e.clientY - s.last.y) * 0.35
        s.ry += s.vy
        s.rx = Math.max(-80, Math.min(80, s.rx + s.vx))
        s.last = { x: e.clientX, y: e.clientY }
      }}
      onPointerUp={() => {
        live.current.last = null
        setDragging(false)
      }}
      onPointerCancel={() => {
        live.current.last = null
        setDragging(false)
      }}
      role="img"
      aria-label="Globo giratório de fotos; arraste para girar"
      className={`relative h-[26rem] w-[min(640px,100%)] max-w-full touch-none overflow-hidden rounded-2xl bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--color-primary)_14%,transparent),transparent_85%)] select-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'} ${className}`}
      style={{ perspective: 900 }}
    >
      <div ref={sphere} className="absolute top-1/2 left-1/2 size-0" style={{ transformStyle: 'preserve-3d' }}>
        {tiles.map((t) => (
          <img
            key={t.i}
            src={PHOTOS[t.i % PHOTOS.length]}
            alt=""
            draggable={false}
            className="absolute -top-10 -left-7 block h-20 w-14 max-w-none rounded-lg object-cover shadow-lg ring-1 ring-white/25"
            style={{ transform: `rotateY(${t.ry}deg) rotateX(${t.rx}deg) translateZ(${radius}px)`, backfaceVisibility: 'hidden' }}
          />
        ))}
      </div>
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side,transparent_62%,var(--color-background)_100%)]" />
    </div>
  )
}
