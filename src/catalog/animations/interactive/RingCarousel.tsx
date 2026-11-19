import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotionConfig,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
  type Transition,
} from 'motion/react'

export interface RingPhoto {
  src: string
  alt: string
  title: string
}

const photo = (file: string, title: string, alt: string): RingPhoto => ({ src: `/kit/assets/fotos/${file}-p.jpg`, title, alt })

export const defaultPhotos: RingPhoto[] = [
  photo('baloes', 'Balões na Capadócia', 'Balões coloridos sobre os vales da Capadócia ao amanhecer'),
  photo('atitlan', 'Lago Atitlán', 'Píer de madeira avançando sobre o Lago Atitlán'),
  photo('montanhas-neve', 'Montanhas com neve', 'Montanhas com neve acima de um vale verde'),
  photo('casa-lago', 'Casa no lago', 'Casa de madeira à beira de um lago calmo'),
  photo('floresta-luz', 'Raio de sol na floresta', 'Feixe de luz entre os troncos de uma floresta'),
  photo('canyon-estrelas', 'Cânion sob as estrelas', 'Cânion sob um céu cheio de estrelas'),
  photo('lago-barcos', 'Barcos no lago', 'Barcos de madeira atracados num lago de montanha'),
  photo('campo-por-do-sol', 'Campo ao pôr do sol', 'Campo dourado iluminado pelo pôr do sol'),
  photo('yosemite', 'Vale de Yosemite', 'Rio cortando o Vale de Yosemite entre paredões de pedra'),
  photo('montanha-neblina', 'Montanha com neblina', 'Montanha escura coberta de neblina'),
  photo('arvore-lago', 'Árvore no lago', 'Árvore solitária dentro de um lago'),
  photo('colinas-verdes', 'Colinas verdes', 'Colinas verdes cobertas de floresta'),
]

export interface RingCarouselProps {
  photos?: RingPhoto[]
  /** How many of the photos go on the ring (the first ones). */
  count?: number
  /** Distance of the viewer, in px: smaller means stronger depth. */
  perspective?: number
  /** Tilt of the ring, in degrees: negative looks from above. */
  tilt?: number
  /** Keep spinning a little after a fast drag. */
  inertia?: boolean
  /** How the ring settles on a photo. */
  transition?: Transition
  label?: string
  className?: string
}

const GAP = 10

/** Ring radius and panel width that fit `width`, for `n` panels. */
function ringGeometry(width: number, n: number, perspective: number) {
  const t = Math.tan(Math.PI / n)
  // Half the projected width: the side panels sit at z = -R (pushed back, so smaller).
  const half = (r: number) => (r * perspective) / (perspective + r) + r * t * 0.5
  let lo = 20
  let hi = 2000
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (half(mid) < width / 2 - 4) lo = mid
    else hi = mid
  }
  let radius = lo
  let panel = 2 * radius * t - GAP
  if (panel > 168) {
    panel = 168
    radius = (panel + GAP) / (2 * t)
  }
  return { radius, panel, height: (panel * 2) / 3 }
}

/** Velocity (units per second) from the last pointer samples. */
function velocityOf(samples: Array<{ t: number; v: number }>) {
  const last = samples[samples.length - 1]
  const first = samples.find((s) => last.t - s.t < 100) ?? samples[0]
  const dt = (last.t - first.t) / 1000
  return dt > 0 ? (last.v - first.v) / dt : 0
}

/**
 * Photos on a 3D ring. Drag sideways to spin it (with inertia), click a photo
 * to bring it to the front, or use the buttons and the arrow keys. Follows the
 * carousel pattern: only the photo in front is exposed to screen readers.
 */
export function RingCarousel({
  photos: allPhotos = defaultPhotos,
  count = 8,
  perspective = 900,
  tilt = -8,
  inertia = true,
  transition = { type: 'spring', duration: 0.7, bounce: 0.2 },
  label = 'Fotos de viagem',
  className = '',
}: RingCarouselProps) {
  const photos = allPhotos.slice(0, count)
  const n = photos.length
  const step = 360 / n
  const reduce = useReducedMotionConfig() ?? false
  const root = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(420)
  const [active, setActive] = useState(0)
  const rotation = useMotionValue(0)
  /** Where the ring is heading: always a multiple of `step`. */
  const target = useRef(0)
  const motionRef = useRef<AnimationPlaybackControls | null>(null)
  const drag = useRef<{ id: number; x: number; start: number; moved: boolean; index: number | null; samples: Array<{ t: number; v: number }> } | null>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // A different number of photos starts over from the first one.
  useEffect(() => {
    motionRef.current?.stop()
    target.current = 0
    rotation.set(0)
  }, [n, rotation])

  useMotionValueEvent(rotation, 'change', (r) => {
    const i = ((Math.round(-r / step) % n) + n) % n
    setActive((prev) => (prev === i ? prev : i))
  })

  const { radius, panel, height } = ringGeometry(width, n, perspective)
  const lift = Math.abs(Math.sin((tilt * Math.PI) / 180)) * radius
  const stageHeight = Math.round(height + 2 * lift + 12)

  /** Spin to `to` degrees. Drag releases pass the pointer speed so the spring carries it on. */
  const settle = (to: number, velocity = 0, fromDrag = false) => {
    target.current = to
    motionRef.current?.stop()
    if (reduce) {
      rotation.set(to)
      return
    }
    motionRef.current = animate(rotation, to, { ...transition, ...(fromDrag ? { delay: 0, velocity } : {}) })
  }
  /** The equivalent of `angle` closest to where the ring is now (never the long way round). */
  const nearest = (angle: number) => angle + 360 * Math.round((rotation.get() - angle) / 360)
  const go = (delta: number) => settle(target.current - delta * step)

  const scale = () => {
    const el = root.current
    return el ? el.getBoundingClientRect().width / el.offsetWidth || 1 : 1
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    motionRef.current?.stop()
    e.currentTarget.setPointerCapture(e.pointerId)
    const hit = (e.target as HTMLElement).closest<HTMLElement>('[data-index]')
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      start: rotation.get(),
      moved: false,
      index: hit ? Number(hit.dataset.index) : null,
      samples: [{ t: e.timeStamp, v: rotation.get() }],
    }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = (e.clientX - d.x) / scale()
    if (!d.moved && Math.abs(dx) < 4) return
    d.moved = true
    // One panel width of pointer travel turns the ring by one photo.
    const r = d.start + (dx * step) / (panel + GAP)
    rotation.set(r)
    d.samples.push({ t: e.timeStamp, v: r })
    if (d.samples.length > 8) d.samples.shift()
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    if (!d.moved) {
      // A click: bring the clicked photo to the front (or settle where it is).
      settle(d.index === null ? target.current : nearest(-d.index * step))
      return
    }
    const v = inertia && !reduce ? velocityOf(d.samples) : 0
    const projected = rotation.get() + v * 0.22
    settle(Math.round(projected / step) * step, v, true)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, () => void> = {
      ArrowRight: () => go(1),
      ArrowLeft: () => go(-1),
      Home: () => settle(nearest(0)),
      End: () => settle(nearest(-(n - 1) * step)),
    }
    if (!moves[e.key]) return
    e.preventDefault()
    moves[e.key]()
  }

  const shown = Math.min(active, n - 1)
  const current = photos[shown]
  return (
    <div ref={root} className={`flex w-[min(420px,90vw)] max-w-full flex-col items-center gap-3 ${className}`}>
      <div
        role="group"
        aria-roledescription="carrossel"
        aria-label={`${label}. Use as setas para girar.`}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className="relative w-full cursor-grab touch-pan-y rounded-xl outline-none select-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
        style={{ height: stageHeight, perspective }}
      >
        <motion.div className="absolute inset-0" style={{ z: -radius, rotateX: tilt, rotateY: rotation, transformStyle: 'preserve-3d' }}>
          {photos.map((p, i) => (
            <Panel key={p.src + i} photo={p} index={i} total={n} angle={i * step} radius={radius} width={panel} height={height} rotation={rotation} hidden={i !== shown} />
          ))}
        </motion.div>
      </div>
      <div className="flex w-full items-center justify-center gap-3">
        <RingButton label="Foto anterior" onClick={() => go(-1)} flip />
        <p aria-live="polite" className="max-w-52 min-w-0 flex-1 truncate text-center text-sm text-fg-muted">
          <span className="font-medium text-fg">{current?.title}</span>
          <span className="ml-2 font-mono text-2xs text-fg-subtle tabular-nums">
            {shown + 1}/{n}
          </span>
        </p>
        <RingButton label="Próxima foto" onClick={() => go(1)} />
      </div>
    </div>
  )
}

function Panel({
  photo,
  index,
  total,
  angle,
  radius,
  width,
  height,
  rotation,
  hidden,
}: {
  photo: RingPhoto
  index: number
  total: number
  angle: number
  radius: number
  width: number
  height: number
  rotation: MotionValue<number>
  hidden: boolean
}) {
  // Panels dim as they turn away; the ones at the back show through, almost dark, so the ring reads as a ring.
  const shade = useTransform(rotation, (r) => (1 - Math.cos(((angle + r) * Math.PI) / 180)) * 0.42)
  return (
    <div
      data-index={index}
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} de ${total}`}
      aria-hidden={hidden}
      className="absolute top-1/2 left-1/2 overflow-hidden rounded-xl bg-muted shadow-lg ring-1 ring-white/10"
      style={{ width, height, margin: `${-height / 2}px 0 0 ${-width / 2}px`, transform: `rotateY(${angle}deg) translateZ(${radius}px)` }}
    >
      <img src={photo.src} alt={photo.alt} draggable={false} loading="lazy" className="size-full object-cover" />
      <motion.span aria-hidden className="absolute inset-0 bg-black" style={{ opacity: shade }} />
    </div>
  )
}

function RingButton({ label, onClick, flip }: { label: string; onClick: () => void; flip?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-8 shrink-0 place-items-center rounded-full border border-border-strong bg-surface-elevated text-fg-muted shadow-xs transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <svg viewBox="0 0 16 16" aria-hidden className={`size-4 ${flip ? 'rotate-180' : ''}`}>
        <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
