import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

/*
 * pose:start
 * Everything between the pose markers is pure: no React, no DOM, no clock of its
 * own. Each pose comes from the mood (pose = f(mood)); the mood only advances by
 * `advance(mood, dt)`, and only what follows the pointer is damped. The test in
 * src/catalog/animations/thoth-mascot.test.ts runs this block with node:test.
 */

export const MODULES = 5
/** Radius of the crystals' orbit around the core, in world units. */
export const ORBIT = 100

export type Vec = [number, number, number]
/** A 3 × 3 matrix, row by row. */
export type Mat = number[]

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const smooth = (x: number) => {
  const k = clamp(x)
  return k * k * (3 - 2 * k)
}
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
/** Moves `current` toward `target` at `rate` per second, the same at any frame rate. */
export const approach = (current: number, target: number, dt: number, rate: number) => current + (target - current) * (1 - Math.exp(-rate * dt))

export interface Mood {
  /** Seconds the character has been running (it stops while paused, off screen and in a hidden tab). */
  clock: number
  /** Orbit angle of the crystals, in rad. Integrated, so a new speed never makes it jump. */
  phase: number
  /** Tumble of the crystals, in rad. Integrated for the same reason. */
  spin: number
  /** 0 awake, 1 dozing. Damped: the character falls asleep and wakes up smoothly. */
  sleep: number
  /** Clock value of the last time something touched the character. */
  lastActivity: number
  /** Clock value of the last click or key press. */
  clickAt: number
  /** Where the pointer is, from -1 to 1 across the window, damped. */
  gazeX: number
  gazeY: number
}

export const initialMood = (): Mood => ({ clock: 0, phase: 0, spin: 0, sleep: 0, lastActivity: 0, clickAt: -10, gazeX: 0, gazeY: 0 })

/** The still pose for reduced motion: a three-quarter view with the eyes open. */
export const REST_MOOD: Mood = { clock: 2, phase: 0.9, spin: 1.2, sleep: 0, lastActivity: 2, clickAt: -10, gazeX: 0.9, gazeY: -0.7 }

/** 1 right after a click, fading to 0 in 1.2 s. */
export const burstOf = (since: number) => clamp(1 - since / 1.2)

/** The hop after a click: height in world units and the stretch and squash that go with it. */
export function jump(since: number) {
  if (since < 0 || since > 0.9) return { lift: 0, stretch: 1 }
  if (since < 0.5) {
    const k = Math.sin((since / 0.5) * Math.PI)
    return { lift: k * 36, stretch: 1 + 0.07 * k }
  }
  return { lift: 0, stretch: 1 - 0.09 * Math.sin(((since - 0.5) / 0.4) * Math.PI) }
}

/** 1 with the eyes open, down to 0 in the middle of a blink (every 4.2 s). */
export function blink(clock: number) {
  const c = clock % 4.2
  return c < 0.14 ? Math.abs(c - 0.07) / 0.07 : 1
}

export const GATHER_EVERY = 12

/** How gathered the crystals are, 0 to 1: a pause at the top of the orbit every 12 s, only while awake and calm. */
export function gather(clock: number, since: number, sleep: number) {
  const f = clock % GATHER_EVERY
  const window = smooth((f - 9) / 0.5) * smooth((10.8 - f) / 0.5)
  return window * smooth((since - 1.2) / 0.4) * (1 - smooth(sleep / 0.5))
}

/** Orbit speed in rad/s: slow while dozing, much faster just after a click. */
export const orbitSpeed = (sleep: number, burst: number, speed: number) => 0.5 * speed * (1 - sleep * 0.8) * (1 + 3 * burst)
export const orbitRadius = (sleep: number, burst: number) => ORBIT * (1 - sleep * 0.3) + burst * 22

export interface Drive {
  /** Seconds without activity before the character dozes. */
  sleepAfter: number
  /** Orbit speed, 1 is the default. */
  speed: number
  /** Where the pointer is, from -1 to 1 (0 when it is not followed). */
  look: { x: number; y: number }
}

/** Moves the mood forward by `dt` seconds (changes `m` and returns it). */
export function advance(m: Mood, dt: number, drive: Drive): Mood {
  m.clock += dt
  m.sleep = approach(m.sleep, m.clock - m.lastActivity > drive.sleepAfter ? 1 : 0, dt, 1.8)
  const since = m.clock - m.clickAt
  const burst = burstOf(since)
  m.phase += dt * orbitSpeed(m.sleep, burst, drive.speed)
  const together = gather(m.clock, since, m.sleep)
  m.spin += dt * 0.6 * drive.speed * (1 - together) * (1 - 0.8 * m.sleep) * (1 + 2 * burst)
  m.gazeX = approach(m.gazeX, drive.look.x * (1 - m.sleep), dt, 6)
  m.gazeY = approach(m.gazeY, drive.look.y * (1 - m.sleep), dt, 6)
  return m
}

/** The pointer, a key or the focus touched the character: it stays awake. */
export const markActivity = (m: Mood) => {
  m.lastActivity = m.clock
}
/** A click or a key press: it hops, and everything wakes up. */
export const markClick = (m: Mood) => {
  m.lastActivity = m.clock
  m.clickAt = m.clock
}

export interface ModulePose {
  x: number
  y: number
  z: number
  rx: number
  ry: number
  rz: number
}

export interface Pose {
  /** Height of the hop plus the breathing, in world units (up is positive). */
  lift: number
  /** Vertical stretch of the core; the width gives back what the height takes. */
  stretch: number
  /** The whole body turns a little toward the pointer, the core turns more: the layers slide over each other. */
  rootRx: number
  rootRy: number
  coreRx: number
  coreRy: number
  coreRz: number
  /** How open the eyes are: 0.08 shut, 1 open, up to 1.25 wide. */
  eyes: number
  /** Size of the shadow on the ground, 1 at rest and smaller in the air. */
  shadow: number
  /** The mood this pose came from, for the code that decides what to show. */
  sleep: number
  modules: ModulePose[]
}

export function pose(m: Mood): Pose {
  const since = m.clock - m.clickAt
  const burst = burstOf(since)
  const hop = jump(since)
  const breath = Math.sin(m.clock * 1.6)
  // Looking right turns the face right (rotateY +), looking down tips it down (rotateX -), dozing drops the chin.
  const lookY = m.gazeX * 0.55 + 0.05 * Math.sin(m.clock * 0.8)
  const lookX = -m.gazeY * 0.4 + 0.035 * Math.sin(m.clock * 0.6 + 1) - m.sleep * 0.28
  const lift = hop.lift + breath * 5 * (1 - m.sleep) - m.sleep * 10

  const together = gather(m.clock, since, m.sleep)
  const radius = orbitRadius(m.sleep, burst)
  // The orbit is a ring tilted toward the viewer and rolled a little, so the crystals pass in front of and behind the core.
  const tilt = 0.5 * (1 - m.sleep * 0.5)
  const roll = -0.22
  const modules: ModulePose[] = []
  for (let i = 0; i < MODULES; i++) {
    const a = (i / MODULES) * Math.PI * 2 + 0.3 + m.phase
    const ringX = Math.cos(a) * radius
    const ringY = Math.sin(a) * radius * Math.cos(tilt)
    const ox = ringX * Math.cos(roll) - ringY * Math.sin(roll)
    const oy = ringX * Math.sin(roll) + ringY * Math.cos(roll)
    const oz = Math.sin(a) * radius * Math.sin(tilt) + Math.sin(a * 2 + i) * 8 * (1 - m.sleep)
    // Gathered: in a row along the top of the orbit.
    const k = Math.PI / 2 + (i - (MODULES - 1) / 2) * 0.4
    modules.push({
      x: lerp(ox, Math.cos(k) * ORBIT, together),
      y: lerp(oy, -Math.sin(k) * ORBIT, together),
      z: lerp(oz, 14, together),
      rx: i * 0.3 + m.spin * 0.7,
      ry: i * 0.54 + m.spin,
      rz: i * 0.19,
    })
  }

  return {
    lift,
    stretch: hop.stretch * (1 + breath * 0.015),
    rootRx: lookX * 0.3,
    rootRy: lookY * 0.3,
    coreRx: lookX * 0.7,
    coreRy: lookY * 0.7,
    coreRz: Math.sin(m.clock * 25) * 0.08 * burst,
    eyes: Math.max(0.08, Math.min(blink(m.clock), 1 - m.sleep * 0.92)) * (1 + 0.25 * burst),
    shadow: 1 - 0.35 * clamp(hop.lift / 36),
    sleep: m.sleep,
    modules,
  }
}

/* Light and shade: each face of a slab gets a dark overlay, as strong as the face turns away from the light. */

const matMul = (a: Mat, b: Mat): Mat => {
  const out: number[] = []
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) out.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j])
  return out
}
// The same turns as CSS rotateX, rotateY and rotateZ (y points down, z toward the viewer).
export const rotX = (a: number): Mat => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)]
export const rotY = (a: number): Mat => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)]
export const rotZ = (a: number): Mat => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1]
/** CSS `rotateX(x) rotateY(y) rotateZ(z)`. */
export const euler = (x: number, y: number, z: number) => matMul(matMul(rotX(x), rotY(y)), rotZ(z))
/** The orientation of the body: CSS `rotateX(rx) rotateY(ry)`. */
export const bodyTurn = (rx: number, ry: number) => matMul(rotX(rx), rotY(ry))
export const compose = matMul
const apply = (m: Mat, v: Vec): Vec => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]

/** Outward normals of a slab's faces: front, back, right, left, top, bottom. */
export const SLAB_NORMALS: Vec[] = [
  [0, 0, 1],
  [0, 0, -1],
  [1, 0, 0],
  [-1, 0, 0],
  [0, -1, 0],
  [0, 1, 0],
]
// The light comes from the upper left, in front.
const LIGHT: Vec = (() => {
  const v: Vec = [-0.45, -0.6, 0.66]
  const n = Math.hypot(v[0], v[1], v[2])
  return [v[0] / n, v[1] / n, v[2] / n]
})()

/** Opacity of the dark overlay for a face whose normal is `n` in the world: 0 when it faces the light, up to 0.62. */
export function shadeOf(n: Vec) {
  const lit = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2])
  return +((1 - (0.3 + 0.7 * lit)) * 0.62).toFixed(3)
}

/** The overlay of the six faces of a slab that is turned 45° (a diamond from the front) and then by `orientation`. */
export function slabShades(orientation: Mat) {
  const m = matMul(orientation, rotZ(Math.PI / 4))
  return SLAB_NORMALS.map((n) => shadeOf(apply(m, n)))
}
/* pose:end */

/** The crescent of the THOTH mark (brand/geometry.ts), on a 28 × 28 grid. */
const CRESCENT = 'M11.92 1.67A12.5 12.5 0 1 0 26.33 16.08A10.2 10.2 0 0 1 11.92 1.67Z'

/** The world is 320 × 320 units; the stage scales it to its own width. */
const WORLD = 320
const SCALE = 8
const CORE = { x: 24, y: -26, side: 64, depth: 34 }
const CRYSTAL = { side: 16, depth: 9 }
const LAYERS = 9
const LAYER_GAP = 2
const MODULE_COLORS = ['var(--color-primary)', 'var(--color-accent)', 'var(--color-primary)', 'var(--color-accent)', 'var(--color-primary)']

const fix = (n: number) => n.toFixed(4)
const rootCss = (p: Pose) => `translate3d(0, ${fix(-p.lift)}px, 0) rotateX(${fix(p.rootRx)}rad) rotateY(${fix(p.rootRy)}rad)`
const coreCss = (p: Pose) =>
  `translate3d(${CORE.x}px, ${CORE.y}px, 0) rotateX(${fix(p.coreRx)}rad) rotateY(${fix(p.coreRy)}rad) rotateZ(${fix(p.coreRz)}rad) scale3d(${fix(1 / Math.sqrt(p.stretch))}, ${fix(p.stretch)}, ${fix(1 / Math.sqrt(p.stretch))})`
const moduleCss = (m: ModulePose) =>
  `translate3d(${fix(CORE.x + m.x)}px, ${fix(CORE.y + m.y)}px, ${fix(m.z)}px) rotateX(${fix(m.rx)}rad) rotateY(${fix(m.ry)}rad) rotateZ(${fix(m.rz)}rad)`
const shadowCss = (p: Pose) => `translate3d(-8px, 150px, -70px) scale(${fix(p.shadow)})`

/** The six faces of a slab: size, and where each one sits and turns. */
const faces = (w: number, h: number, d: number) => [
  { size: [w, h], at: `translateZ(${d / 2}px)` },
  { size: [w, h], at: `rotateY(180deg) translateZ(${d / 2}px)` },
  { size: [d, h], at: `rotateY(90deg) translateZ(${w / 2}px)` },
  { size: [d, h], at: `rotateY(-90deg) translateZ(${w / 2}px)` },
  { size: [w, d], at: `rotateX(90deg) translateZ(${h / 2}px)` },
  { size: [w, d], at: `rotateX(-90deg) translateZ(${h / 2}px)` },
]

const flat = { position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, transformStyle: 'preserve-3d' } as const

export interface ThothMascotProps {
  /** Width of the character, in px (it shrinks to fit a narrow column). */
  size?: number
  /** The face and the eyes turn toward the pointer, anywhere in the window. */
  follow?: boolean
  /** Seconds without any movement before it dozes off. */
  sleepAfter?: number
  /** Orbit speed: 1 is the default. */
  speed?: number
  /** Holds the pose where it is. */
  paused?: boolean
  /** What screen readers announce for the picture. */
  label?: string
  /** What screen readers announce for the button over it. */
  actionLabel?: string
  className?: string
}

/**
 * The THOTH mark as a character: the diamond is a slab with eyes that turns
 * toward the pointer, the crescent sits behind it as a stack of layers and five
 * small crystals orbit around. Every face has a tone that follows the light.
 * Click, Enter or Space and it hops, opens its eyes wide and speeds up the
 * orbit; every 12 s the crystals gather at the top; left alone it dozes, with
 * its eyes shut and the orbit small and slow. One frame loop writes transforms
 * and opacities; it rests off screen, in a hidden tab and while paused. With
 * reduced motion it keeps a still three-quarter pose.
 */
export function ThothMascot({
  size = 240,
  follow = true,
  sleepAfter = 15,
  speed = 1,
  paused = false,
  label = 'Mascote do THOTH: um losango lavanda com olhos, dentro de um crescente, com cristais pequenos girando em volta.',
  actionLabel = 'Fazer o mascote pular',
  className = '',
}: ThothMascotProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [asleep, setAsleep] = useState(false)

  const stage = useRef<HTMLDivElement>(null)
  const parts = useRef({
    world: null as HTMLDivElement | null,
    root: null as HTMLDivElement | null,
    core: null as HTMLDivElement | null,
    eyes: null as HTMLDivElement | null,
    glint: null as HTMLDivElement | null,
    shadow: null as HTMLDivElement | null,
    crystals: [] as Array<HTMLDivElement | null>,
    /** The dark overlays: group 0 is the core, 1 to 5 are the crystals. */
    shades: [] as Array<Array<HTMLElement | null>>,
    lastShade: [] as number[][],
  })
  const settings = useRef({ follow, sleepAfter, speed, paused, reduce })
  settings.current = { follow, sleepAfter, speed, paused, reduce }
  const live = useRef({
    mood: initialMood(),
    pointer: null as null | { x: number; y: number },
    frame: 0,
    last: 0,
    visible: true,
    asleep: false,
    flash: false,
    flashTimer: 0,
  })

  const paint = () => {
    const el = parts.current
    if (!el.root || !el.core || !el.eyes || !el.glint || !el.shadow) return
    const s = live.current
    const p = pose(settings.current.reduce ? REST_MOOD : s.mood)
    const eyes = p.eyes * (settings.current.reduce && s.flash ? 1.25 : 1)
    el.root.style.transform = rootCss(p)
    el.core.style.transform = coreCss(p)
    el.eyes.style.transform = `scaleY(${fix(eyes)})`
    el.glint.style.opacity = eyes > 0.5 ? '1' : '0'
    el.shadow.style.transform = shadowCss(p)
    el.shadow.style.opacity = fix(0.16 * p.shadow)
    const body = bodyTurn(p.rootRx, p.rootRy)
    const shade = (group: number, values: number[]) => {
      const nodes = el.shades[group]
      const last = (el.lastShade[group] ??= [])
      if (!nodes) return
      values.forEach((v, f) => {
        // Skip changes nobody can see, so a still face costs no style write.
        if (nodes[f] && Math.abs((last[f] ?? -1) - v) > 0.004) {
          nodes[f].style.opacity = String(v)
          last[f] = v
        }
      })
    }
    shade(0, slabShades(compose(body, euler(p.coreRx, p.coreRy, p.coreRz))))
    p.modules.forEach((m, i) => {
      const node = el.crystals[i]
      if (node) node.style.transform = moduleCss(m)
      shade(i + 1, slabShades(compose(body, euler(m.rx, m.ry, m.rz))))
    })
  }

  const running = () => {
    const s = live.current
    const c = settings.current
    return s.visible && !document.hidden && !c.paused && !c.reduce
  }

  const tick = (now: number) => {
    const s = live.current
    const c = settings.current
    const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 1 / 60
    s.last = now
    const look = { x: 0, y: 0 }
    if (c.follow && s.pointer && stage.current) {
      // The pointer's place across the whole window, measured from the centre of the character.
      const r = stage.current.getBoundingClientRect()
      look.x = clamp((s.pointer.x - (r.left + r.width / 2)) / (window.innerWidth / 2), -1, 1)
      look.y = clamp((s.pointer.y - (r.top + r.height / 2)) / (window.innerHeight / 2), -1, 1)
    }
    advance(s.mood, dt, { sleepAfter: c.sleepAfter, speed: c.speed, look })
    // Tell screen readers only when it falls asleep or wakes up (with some margin so it never flickers).
    if (!s.asleep && s.mood.sleep > 0.7) {
      s.asleep = true
      setAsleep(true)
    } else if (s.asleep && s.mood.sleep < 0.4) {
      s.asleep = false
      setAsleep(false)
    }
    paint()
    if (running()) s.frame = requestAnimationFrame(tick)
    else {
      s.frame = 0
      s.last = 0
    }
  }
  const kick = () => {
    const s = live.current
    if (!s.frame && running()) s.frame = requestAnimationFrame(tick)
  }

  // Put every part where it belongs after each render (a new size, the label changing).
  useLayoutEffect(paint)

  useEffect(() => {
    const el = stage.current
    const s = live.current
    if (!el) return
    const watchSize = new ResizeObserver(([entry]) => {
      const world = parts.current.world
      if (world && entry) world.style.transform = `scale(${fix(entry.contentRect.width / WORLD)})`
    })
    watchSize.observe(el)
    const watchView = new IntersectionObserver(([entry]) => {
      s.visible = !!entry?.isIntersecting
      if (s.visible) kick()
    })
    watchView.observe(el)
    const onVisibility = () => !document.hidden && kick()
    document.addEventListener('visibilitychange', onVisibility)
    const onMove = (e: PointerEvent) => {
      if (!settings.current.follow) return
      s.pointer = { x: e.clientX, y: e.clientY }
      markActivity(s.mood)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      watchSize.disconnect()
      watchView.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(s.frame)
      clearTimeout(s.flashTimer)
      s.frame = 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Paused or reduced motion changed: stop or start the loop, and show the right pose.
  useEffect(() => {
    paint()
    kick()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, reduce])

  const poke = () => {
    const s = live.current
    markClick(s.mood)
    if (settings.current.reduce) {
      // Reduced motion: no hop, only the eyes open wide for a moment.
      s.flash = true
      paint()
      clearTimeout(s.flashTimer)
      s.flashTimer = window.setTimeout(() => {
        s.flash = false
        paint()
      }, 1200)
    } else kick()
  }

  const rest = pose(REST_MOOD)
  const shadeGroup = (group: number) => (face: number) => (node: HTMLElement | null) => {
    ;(parts.current.shades[group] ??= [])[face] = node
  }
  const restShades = [
    slabShades(compose(bodyTurn(rest.rootRx, rest.rootRy), euler(rest.coreRx, rest.coreRy, rest.coreRz))),
    ...rest.modules.map((m) => slabShades(compose(bodyTurn(rest.rootRx, rest.rootRy), euler(m.rx, m.ry, m.rz)))),
  ]

  /** A slab (a diamond seen from the front, with depth) built from six faces. */
  const slab = (group: number, w: number, d: number, color: string) => (
    <div style={{ ...flat, transform: 'rotateZ(45deg)' }}>
      {faces(w, w, d).map((f, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: f.size[0],
            height: f.size[1],
            marginLeft: -f.size[0] / 2,
            marginTop: -f.size[1] / 2,
            transform: f.at,
            backfaceVisibility: 'hidden',
            background: color,
            borderRadius: i < 2 ? Math.max(2, w / 20) : 0,
          }}
        >
          <i
            ref={shadeGroup(group)(i)}
            style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', background: 'var(--color-primary-fg)', opacity: restShades[group][i] }}
          />
        </div>
      ))}
    </div>
  )

  const labelText = `${label}${asleep ? ' Ele está cochilando.' : ''}`

  return (
    <div ref={stage} className={`relative max-w-full select-none ${className}`} style={{ width: size, aspectRatio: '1 / 1' }}>
      <div role="img" aria-label={labelText} className="absolute inset-0">
        <div
          ref={(n) => {
            parts.current.world = n
          }}
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: WORLD,
            height: WORLD,
            margin: -WORLD / 2,
            perspective: 900,
            transformStyle: 'preserve-3d',
            transform: `scale(${fix(size / WORLD)})`,
          }}
        >
          {/* A pool of light or shadow on the ground. */}
          <div
            ref={(n) => {
              parts.current.shadow = n
            }}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 150,
              height: 26,
              margin: '-13px 0 0 -75px',
              borderRadius: '50%',
              background: 'radial-gradient(closest-side, var(--color-fg), transparent)',
              opacity: 0.16,
              transform: shadowCss(rest),
            }}
          />
          <div
            ref={(n) => {
              parts.current.root = n
            }}
            style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: rootCss(rest) }}
          >
            {/* The crescent: layers a little apart, so it has a thickness when the body turns. */}
            <div style={{ ...flat, transform: `translate3d(${CORE.x - 5.6 * SCALE}px, ${CORE.y + 5.6 * SCALE}px, -8px)` }}>
              {Array.from({ length: LAYERS }, (_, i) => (
                <svg
                  key={i}
                  viewBox="0 0 28 28"
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: -14 * SCALE,
                    top: -14 * SCALE,
                    width: 28 * SCALE,
                    height: 28 * SCALE,
                    transform: `translateZ(${-i * LAYER_GAP}px)`,
                    overflow: 'visible',
                  }}
                >
                  <path d={CRESCENT} fill={`color-mix(in oklab, var(--color-fg) ${100 - i * 11}%, var(--color-border-strong))`} />
                </svg>
              ))}
            </div>

            {/* The core: the diamond of the mark, with its eyes on the front. */}
            <div
              ref={(n) => {
                parts.current.core = n
              }}
              style={{ ...flat, willChange: 'transform', transform: coreCss(rest) }}
            >
              {slab(0, CORE.side, CORE.depth, 'var(--color-accent)')}
              <div style={{ ...flat, transform: `translate3d(0, -3px, ${CORE.depth / 2 + 0.6}px)` }}>
                <div
                  ref={(n) => {
                    parts.current.eyes = n
                  }}
                  style={{ ...flat, transform: `scaleY(${fix(rest.eyes)})` }}
                >
                  {[-12, 12].map((x) => (
                    <i key={x} style={{ position: 'absolute', left: x - 4.5, top: -9.5, width: 9, height: 19, borderRadius: 5, background: 'var(--color-primary-fg)' }} />
                  ))}
                  <div
                    ref={(n) => {
                      parts.current.glint = n
                    }}
                    style={{ ...flat }}
                  >
                    {[-12, 12].map((x) => (
                      <i key={x} style={{ position: 'absolute', left: x - 0.5, top: -7, width: 4, height: 4, borderRadius: '50%', background: 'var(--color-primary)' }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Five small crystals around the core: lemon and lavender. */}
            {rest.modules.map((m, i) => (
              <div
                key={i}
                ref={(n) => {
                  parts.current.crystals[i] = n
                }}
                style={{ ...flat, willChange: 'transform', transform: moduleCss(m) }}
              >
                {slab(i + 1, CRYSTAL.side, CRYSTAL.depth, MODULE_COLORS[i])}
              </div>
            ))}
          </div>
        </div>
      </div>
      <button
        type="button"
        aria-label={actionLabel}
        onPointerDown={(e) => {
          if (e.button === 0) poke()
        }}
        // A click made with the keyboard has no pointer: Enter and Space arrive here.
        onClick={(e) => {
          if (e.detail === 0) poke()
        }}
        onPointerMove={() => markActivity(live.current.mood)}
        onFocus={() => markActivity(live.current.mood)}
        className="absolute inset-0 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      />
    </div>
  )
}
