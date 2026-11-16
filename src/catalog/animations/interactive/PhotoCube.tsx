import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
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

export interface CubeFace {
  src: string
  alt: string
  title: string
}

const face = (file: string, title: string, alt: string): CubeFace => ({ src: `/kit/assets/fotos/${file}-p.jpg`, title, alt })

/** Front, right, back, left, top and bottom, in that order. */
const defaultFaces: CubeFace[] = [
  face('baloes', 'Balões na Capadócia', 'Balões coloridos sobre os vales da Capadócia'),
  face('lago-montanha', 'Lago e montanha', 'Lago de águas paradas ao pé de uma montanha'),
  face('floresta-luz', 'Raio de sol na floresta', 'Feixe de luz entre os troncos de uma floresta'),
  face('atitlan', 'Lago Atitlán', 'Píer de madeira avançando sobre o Lago Atitlán'),
  face('canyon-estrelas', 'Cânion sob as estrelas', 'Cânion sob um céu cheio de estrelas'),
  face('campo-por-do-sol', 'Campo ao pôr do sol', 'Campo dourado iluminado pelo pôr do sol'),
]

/** Placement of each face around the centre (CSS order: rotate first, then push out). */
const placements = ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)']
/** Outward direction of each face (CSS axes: y down, z toward the viewer). */
const normals = [
  [0, 0, 1],
  [1, 0, 0],
  [0, 0, -1],
  [-1, 0, 0],
  [0, -1, 0],
  [0, 1, 0],
]
/** The cube is always shown a little from above and from the left, so it reads as 3D even when it rests on a face. */
const VIEW_X = -14
const VIEW_Y = 16

type M3 = number[]
const rad = (deg: number) => (deg * Math.PI) / 180
const rotX = (deg: number): M3 => [1, 0, 0, 0, Math.cos(rad(deg)), -Math.sin(rad(deg)), 0, Math.sin(rad(deg)), Math.cos(rad(deg))]
const rotY = (deg: number): M3 => [Math.cos(rad(deg)), 0, Math.sin(rad(deg)), 0, 1, 0, -Math.sin(rad(deg)), 0, Math.cos(rad(deg))]
const mul = (a: M3, b: M3): M3 => a.map((_, k) => a[k - (k % 3)] * b[k % 3] + a[k - (k % 3) + 1] * b[3 + (k % 3)] + a[k - (k % 3) + 2] * b[6 + (k % 3)])
const VIEW = mul(rotX(VIEW_X), rotY(VIEW_Y))

/** Light from above, a little to the left and in front of the cube (unit vector). */
const LIGHT = [-0.3, -0.55, 0.78].map((v, _, l) => v / Math.hypot(...l))

/** Direction of each face on screen for the cube turned by rotateX(a) rotateY(b) inside the fixed view. */
function screenNormals(a: number, b: number) {
  const m = mul(VIEW, mul(rotX(a), rotY(b)))
  return normals.map(([x, y, z]) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z])
}
/** How much each face points at the viewer (1 = straight at you). */
const facing = (a: number, b: number) => screenNormals(a, b).map((n) => n[2])
/** How lit each face is (0 = in shadow, 1 = facing the light). */
const lighting = (a: number, b: number) => screenNormals(a, b).map((n) => Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]))

/** Click (or Enter) visits the faces in this order: the four sides, then top and bottom. */
const tour = [0, 1, 2, 3, 4, 5]
/** Rotation that brings each face to the front (rotateX, rotateY), up to whole turns of rotateY. */
const poses: Array<[number, number]> = [
  [0, 0],
  [0, -90],
  [0, 180],
  [0, 90],
  [-90, 0],
  [90, 0],
]

export interface PhotoCubeProps {
  faces?: CubeFace[]
  /** Edge of the cube, in px. */
  size?: number
  perspective?: number
  /** Keep turning a little after a fast drag. */
  inertia?: boolean
  /** How the cube settles on a face. */
  transition?: Transition
  label?: string
  className?: string
}

const snap = (v: number, to = 90) => Math.round(v / to) * to
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * A cube of photos. Drag it in any direction (it snaps to the nearest face),
 * click or press Enter for the next face, or turn it with the arrow keys.
 */
export function PhotoCube({
  faces = defaultFaces,
  size = 120,
  perspective = 700,
  inertia = true,
  transition = { type: 'spring', duration: 0.65, bounce: 0.25 },
  label = 'Cubo de fotos',
  className = '',
}: PhotoCubeProps) {
  const reduce = useReducedMotionConfig() ?? false
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const [front, setFront] = useState(0)
  const target = useRef({ x: 0, y: 0 })
  const running = useRef<AnimationPlaybackControls[]>([])
  const drag = useRef<{ id: number; x: number; y: number; ax: number; ay: number; moved: boolean; samples: Array<{ t: number; x: number; y: number }> } | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  const update = () => {
    const f = facing(rx.get(), ry.get())
    const best = f.indexOf(Math.max(...f))
    setFront((prev) => (prev === best ? prev : best))
  }
  useMotionValueEvent(rx, 'change', update)
  useMotionValueEvent(ry, 'change', update)

  const stop = () => {
    running.current.forEach((a) => a.stop())
    running.current = []
  }
  const turnTo = (x: number, y: number, velocity = { x: 0, y: 0 }, fromDrag = false) => {
    target.current = { x, y }
    stop()
    if (reduce) {
      rx.set(x)
      ry.set(y)
      return
    }
    const t = fromDrag ? { ...transition, delay: 0 } : transition
    running.current = [animate(rx, x, { ...t, velocity: velocity.x }), animate(ry, y, { ...t, velocity: velocity.y })]
  }
  /** Rotate to face `i`, taking the short way round on rotateY. */
  const show = (i: number) => {
    const [x, y] = poses[i]
    const from = target.current.y
    turnTo(x, y + 360 * Math.round((from - y) / 360))
  }
  const next = () => show(tour[(tour.indexOf(front) + 1) % tour.length])

  const scale = () => {
    const el = stageRef.current
    return el ? el.getBoundingClientRect().width / el.offsetWidth || 1 : 1
  }
  // Dragging across one cube width turns it a quarter.
  const degPerPx = 90 / (size * 1.1)

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    stop()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, ax: rx.get(), ay: ry.get(), moved: false, samples: [{ t: e.timeStamp, x: rx.get(), y: ry.get() }] }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const s = scale()
    const dx = (e.clientX - d.x) / s
    const dy = (e.clientY - d.y) / s
    if (!d.moved && Math.hypot(dx, dy) < 4) return
    d.moved = true
    const x = clamp(d.ax - dy * degPerPx, -90, 90)
    const y = d.ay + dx * degPerPx
    rx.set(x)
    ry.set(y)
    d.samples.push({ t: e.timeStamp, x, y })
    if (d.samples.length > 8) d.samples.shift()
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    if (!d.moved) {
      if (e.type === 'pointerup') next()
      else turnTo(target.current.x, target.current.y)
      return
    }
    // Speed of the last 100 ms, projected forward, then snapped to a face.
    const last = d.samples[d.samples.length - 1]
    const first = d.samples.find((p) => last.t - p.t < 100) ?? d.samples[0]
    const dt = (last.t - first.t) / 1000
    const v = inertia && !reduce && dt > 0 ? { x: (last.x - first.x) / dt, y: (last.y - first.y) / dt } : { x: 0, y: 0 }
    turnTo(clamp(snap(rx.get() + v.x * 0.15), -90, 90), snap(ry.get() + v.y * 0.15), v, true)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const { x, y } = target.current
    const moves: Record<string, () => void> = {
      ArrowRight: () => turnTo(x, y - 90),
      ArrowLeft: () => turnTo(x, y + 90),
      ArrowUp: () => turnTo(Math.min(90, x + 90), y),
      ArrowDown: () => turnTo(Math.max(-90, x - 90), y),
      Enter: next,
      ' ': next,
    }
    if (!moves[e.key]) return
    e.preventDefault()
    if (!e.repeat || e.key.startsWith('Arrow')) moves[e.key]()
  }

  const stage = Math.round(size * 1.7)
  const current = faces[front]
  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <div
        ref={stageRef}
        role="button"
        tabIndex={0}
        aria-roledescription="cubo"
        aria-label={`${label}: mostrar a próxima face. As setas também giram o cubo.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className="grid cursor-grab touch-none place-items-center rounded-2xl outline-none select-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
        style={{ width: stage, height: stage, perspective }}
      >
        {/* Fixed viewing angle (pushed back half a cube so it turns around its centre), then the cube's own turn. */}
        <div style={{ transform: `translateZ(${-size / 2}px) rotateX(${VIEW_X}deg) rotateY(${VIEW_Y}deg)`, transformStyle: 'preserve-3d' }}>
          <motion.div className="relative" style={{ width: size, height: size, rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}>
            {faces.slice(0, 6).map((f, i) => (
              <Face key={f.src + i} face={f} index={i} size={size} rx={rx} ry={ry} />
            ))}
          </motion.div>
        </div>
      </div>
      <p aria-live="polite" className="text-center text-sm text-fg-muted">
        <span className="font-medium text-fg">{current?.title}</span>
        <span className="ml-2 font-mono text-2xs text-fg-subtle tabular-nums">face {front + 1} de 6</span>
      </p>
    </div>
  )
}

function Face({ face, index, size, rx, ry }: { face: CubeFace; index: number; size: number; rx: MotionValue<number>; ry: MotionValue<number> }) {
  // Faces darken as they turn away from the light (above, in front and to the left).
  const shade = useTransform([rx, ry], ([a, b]: number[]) => (1 - lighting(a, b)[index]) * 0.55)
  return (
    <div
      className="absolute inset-0 overflow-hidden rounded-xs bg-muted ring-1 ring-white/15 [backface-visibility:hidden]"
      style={{ transform: `${placements[index]} translateZ(${size / 2}px)` }}
    >
      <img src={face.src} alt={face.alt} draggable={false} loading="lazy" className="size-full object-cover" />
      <span aria-hidden className="absolute inset-0 bg-linear-to-br from-white/15 to-transparent" />
      <motion.span aria-hidden className="absolute inset-0 bg-black" style={{ opacity: shade }} />
    </div>
  )
}
