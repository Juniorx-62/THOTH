import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface OrbitImage {
  src: string
  alt: string
}

export interface OrbitImagesProps {
  images?: OrbitImage[]
  /** Seconds for one full orbit. */
  lap?: number
  /** Flattens the orbit into an ellipse: 1 is a circle. */
  squash?: number
  /** Size of each photo, in px. */
  size?: number
  /** Content in the middle of the orbit. */
  children?: ReactNode
  /** Holds the orbit. */
  paused?: boolean
  className?: string
}

/**
 * Photos that orbit around a centre on an ellipse, the ones in front larger
 * and on top, the ones behind smaller and dimmer. A frame loop writes their
 * transforms. It rests off screen, while paused and with reduced motion
 * (the photos then stay spread around the ring).
 */
export function OrbitImages({
  images = [
    { src: '/fotos/pessoas/ana.webp', alt: 'Ana' },
    { src: '/fotos/pessoas/rafael.webp', alt: 'Rafael' },
    { src: '/fotos/pessoas/eduarda.webp', alt: 'Juliana' },
    { src: '/fotos/pessoas/bruno.webp', alt: 'Bruno' },
    { src: '/fotos/pessoas/camila.webp', alt: 'Camila' },
    { src: '/fotos/pessoas/diego.webp', alt: 'Diego' },
  ],
  lap = 18,
  squash = 0.45,
  size = 56,
  children,
  paused = false,
  className = '',
}: OrbitImagesProps) {
  const reduce = useReducedMotionConfig() ?? false
  const box = useRef<HTMLDivElement>(null)
  const items = useRef<Array<HTMLImageElement | null>>([])
  const angle = useRef(0)

  useEffect(() => {
    const el = box.current
    if (!el) return
    let frame = 0
    let last = 0
    let visible = true
    const place = () => {
      const R = el.clientWidth / 2 - size / 2
      items.current.forEach((img, i) => {
        if (!img) return
        const a = angle.current + (i / images.length) * Math.PI * 2
        const depth = (Math.sin(a) + 1) / 2
        const k = 0.7 + depth * 0.4
        img.style.transform = `translate(${(Math.cos(a) * R).toFixed(1)}px, ${(Math.sin(a) * R * squash).toFixed(1)}px) scale(${k.toFixed(3)})`
        img.style.zIndex = String(Math.round(depth * 10))
        img.style.opacity = (0.55 + depth * 0.45).toFixed(2)
      })
    }
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      angle.current += (dt * Math.PI * 2) / Math.max(1, lap)
      place()
      frame = visible && !document.hidden ? requestAnimationFrame(tick) : 0
      if (!frame) last = 0
    }
    place()
    if (paused || reduce) return
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    wake()
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake()
    })
    io.observe(el)
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [lap, squash, size, paused, reduce, images.length])

  return (
    <div ref={box} className={`relative grid aspect-[2/1] w-[min(520px,100%)] max-w-full place-items-center ${className}`}>
      <div className="relative z-[5]">{children ?? <p className="text-lg font-semibold text-fg">Nossa equipe</p>}</div>
      {images.map((img, i) => (
        <img
          key={img.src}
          ref={(el) => {
            items.current[i] = el
          }}
          src={img.src}
          alt={img.alt}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          className="absolute top-1/2 left-1/2 rounded-full border-2 border-surface object-cover shadow-md"
          style={{ width: size, height: size, marginTop: -size / 2, marginLeft: -size / 2 }}
        />
      ))}
    </div>
  )
}
