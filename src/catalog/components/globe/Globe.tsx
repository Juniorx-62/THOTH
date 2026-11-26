import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useReducedMotionConfig } from 'motion/react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface GlobeMarker {
  id: string
  lat: number
  lon: number
  label?: string
}

export interface GlobeArc {
  /** Marker ids. */
  from: string
  to: string
}

export type GlobeTone = 'primary' | 'accent' | 'success' | 'info' | 'warning'

export interface GlobeProps {
  markers?: GlobeMarker[]
  /** Curves between two markers, with a light that travels along them. */
  arcs?: GlobeArc[]
  /** Degrees per second while nobody is dragging. 0 stops it. */
  autoRotate?: number
  /** The point that starts facing you. */
  initialView?: { lat: number; lon: number }
  /** Dots spread over the whole sphere; only those over land are drawn. */
  density?: number
  /** Parallels and meridians every 30°. */
  graticule?: boolean
  showLabels?: boolean
  tone?: GlobeTone
  /** Accessible name: what the globe shows. */
  label?: string
  className?: string
}

/* ---------------------------------------------------------------------- */
/* Land: Natural Earth (public domain), 1° grid, run lengths per row.       */
/* Rows go from 90°N to 90°S, columns from 180°W; runs alternate sea/land.  */
/* Regenerate from world-atlas land-110m.json if you need another detail.   */
/* ---------------------------------------------------------------------- */

const LAND =
  '_0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0fc_0_0_0i._0v21lfp_0_0_0d._0qp4D29_0_0_03._0l76d3Pz213m4F6_0j._0ml8Lu824_057_0h._0435513341d2Rw7_0i5_0c.Z341g16a9Ox441_0h2_0c.W48273252a9N_0n4wb_05._71353221615mD_0e6ron8z._032m611pB_0d3ro_07.U8924415232213mz_0c3ow1544d3B.T6191335124931mx_0b4d48Ma6z.0185G41e53133g11hx_0b4c4121R31221dt.jaBb743ket21L7A61_0nk.ho4f3e3414545ad21rGfr4361_0v282.1cR6371362567goIme23a251_0G.4c_0d164229alLr322p2_0G.513612_0g9c9iMk263s1_0I.0174_0i11b632adh9qa3a5_0_0e.61813_0a244318ebj7qa3b2_0_0f2.829_07522197eaOb2_0_0v1.f_0a824173h7Nc3_0_0u111.e_09g6n6Mc4_0_0a23297.fh2Qg8o3Md4_0_07799.i822aJh932_06d721_0W2453h.n3gJfa14W293267_0Si3i.m213iFgfU4c115511_0Rh6h.k2qIbfU3b3145_0Si7h.h2tK8iS4a2137_0Qj7i.f1xN2nM323a1631_0Sj5j.L13L3nL3337_0_0811d4k.QK3nL2362_0_0b11d2m.QM1m11P53_0_0b11e1m.Q11_0331P24_0_0e12A.R21V324211Q_0_0g22A.VS1366M_0_0j21B.U11V9111O_0_0g31B.UX1121Wx133c3_0m42A.U_Ye1g322b5_0lH.UU22_d3e993_0n61B.US-339342cc83_0l64z.UR-c834ae65_0f94A.UR-ba43945485_0dO.UO_02a725315212l3_0517b2C.UO_0298261333n4_033123c2C.VM_039l33m5_0173c1D.VL_048e2624n4_02124393D.WK_0716ab162122_0m5375D.XJ_0713dp_0l7248D.YH_07hq_0l614312H.-D_08jo_0n94K._B_08o62c_0n92M._21x_08q47314_0o81N._0112w_08t1_0CX._0212h4262_08G1f2_09W._0311gd2_07J1d3_08W._0231ee3_04K3d4_05X._0413cf211_01M2e7_Y._0512cg1_02O2d117YZ._0513a_0kO2e33aQ21W._0a9_0jQ3k9N31X._0b8e113_Q3lal1n51X._0c8i2YS2kbh5g12_06._0b973a2XR3jee6e_0a.o1O954e3SR4hfc9c32_06._0d925e611OS3ggbac31_07._0gd_09T3diabdd2W._0ib_08U4ak9cec2W._0o9_04V39m6ibb2W._0p9_03W26p6ibb2W._0r6_04X14s5ibd2U._0u4_03Yw5i227f1T._0v2b1UX62p4j136d121S._0v3741523KX16p4i153c1Y._0x221341aL_02p311h161c161S._0x42iL_r121h2n111S._0A12jK_u2h1m113R._0EjLYv2i2e261T._0DpHa5IP3d3Z._0EpI1dGM232b5Z._0EqZBO222a4_._0CsZAQ22277-._0CtXAS31159a1P._0BuXyU4692441P._0BvWxW459e1L._0AASxX3672393K._0AA11RvY54723b124E._0BFOt-482311141312aB._0AHNs_013g1d9z._0AKLr_022g1b1382112s._0AKLr_043p13a71o._0BJMq_056p9b1l._0CIMq_0c122111131d332w._0CHNr_0g141m2b2i._0DGNr_0L1t._0EEPq_0t191B._0EDPs81_0i651B._0FBQs81_0h662A._0FBPt72_0d21763z._0GAPs73_0bc63z.0_0IyPs46_0be35l1b1._0KwPq65_0ai15w11._0LuQo85_0aoy._0LuRm95_09qx._0LuRm95_06vf1f._0LtTl85_04yg1e._0LsUm75_03Au._0LpXl94_03Bt._0Ko-k93_03Ds._0Kn_ic1_05Dr._0Km_01i_0hEr._0Km_01i_0iDr._0Km_02g_0kDq._0Kl_04e_0lCr._0Jm_04e_0lCr._0Jl_06c_0nBr._0Kj_07b_0oa8is._0Jj_089_0p9b21dt._0Je13_0a2_0w3g11et._0Ig_0_0_06cn16._0Ig_0_0_08ao15._0Hh_0_0_08ap14._0Ie_0_0_0d112s32._0Ib_0_0_0L33._0Hc_0_0_0M23._0H9_0_0_0l3o2114._0Hb_0_0_0j3n36._0I8_0_0_0m1n37._0H9_0_0_0I39._0G8_0_0_0J49._0G8_0_0_0K2a._0G9_0_0_0V._0F9_0_0_0W._0F8_0_0b1_0L._0G6_0_0_0Y._0G683_0_0_0N._0H4_0_0_0Z._0H6_0_0_0X._0J6_0_0_0V._0M1_0_0_0X._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0W2_0_0_0M._0T1_0_0_0Q._0R1_0_0_091I._0O3_0Q6I464f6I._0N3_0Ocm_01y._0N3_0Jqa_08u._0J225_0w62u7_0im._0J316_0542a2I5_0pj._0G716O22_0c4_0A9._0O6M_0_0W9.R222i53a435cJ_0_0Xb.Ia132711aCL_0_0Ue.y_0iK_0_0Vg.y_0dG_0_0_03g.m_0kH_0_0_07g.g34_0gt58_0_0_0ed.i3a_09q8d_0_0_02j.x_0b7668g_0_0_01k.p_0ro_0_0_0dj.r_0v4_0_0_0ug.q_0_0_0_0_08b.0_0_0_0_0_0J.0_0_0_0_0_0J.0_0_0_0_0_0J.0_0_0_0_0_0J.0_0_0_0_0_0J.0_0_0_0_0_0J'
const RUN = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'

let landGrid: Uint8Array | null = null
function land(): Uint8Array {
  if (landGrid) return landGrid
  const grid = new Uint8Array(360 * 180)
  LAND.split('.').forEach((row, r) => {
    let c = 0
    let value = 0
    for (const ch of row) {
      const n = RUN.indexOf(ch)
      if (value) grid.fill(1, r * 360 + c, r * 360 + c + n)
      c += n
      value ^= 1
    }
  })
  return (landGrid = grid)
}
const isLand = (lat: number, lon: number) => land()[Math.min(179, Math.floor(90 - lat)) * 360 + (Math.floor(lon + 180) % 360)] === 1

/** Evenly spread points (Fibonacci sphere), kept where there is land. Unit vectors, x/y/z in a row. */
function landDots(count: number) {
  const out: number[] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count
    const r = Math.sqrt(1 - y * y)
    const t = golden * i
    const x = r * Math.sin(t)
    const z = r * Math.cos(t)
    const lat = (Math.asin(y) * 180) / Math.PI
    const lon = (Math.atan2(x, z) * 180) / Math.PI
    if (isLand(lat, lon)) out.push(x, y, z)
  }
  return new Float32Array(out)
}

type RGB = [number, number, number]
/** Theme tokens are hex ("#FFF21A"); rgb() works too. Anything else falls back to grey. */
function rgbOf(color: string): RGB {
  const c = color.trim()
  const hex = c.replace('#', '')
  if (/^[0-9a-f]{6}$/i.test(hex)) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB
  if (/^[0-9a-f]{3}$/i.test(hex)) return [...hex].map((h) => parseInt(h + h, 16)) as RGB
  const n = c.match(/[d.]+/g)
  return n && n.length >= 3 ? [Number(n[0]), Number(n[1]), Number(n[2])] : [136, 136, 136]
}
const rgba = ([r, g, b]: RGB, a = 1) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`
const mixRgb = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

const RAD = Math.PI / 180
const toVec = (lat: number, lon: number): [number, number, number] => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)]

/** Points along the great circle from a to b, lifted off the surface in the middle. */
function arcPath(a: [number, number, number], b: [number, number, number], steps = 48) {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
  const angle = Math.acos(dot)
  // Longer trips fly higher, but never past the edge of the canvas (radius 0.4, lift ≤ 0.22).
  const lift = 0.05 + 0.17 * (angle / Math.PI)
  const pts: Array<[number, number, number]> = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const s = Math.sin(angle) || 1
    const wa = Math.sin((1 - t) * angle) / s
    const wb = Math.sin(t * angle) / s
    const h = 1 + lift * Math.sin(Math.PI * t)
    pts.push([(wa * a[0] + wb * b[0]) * h, (wa * a[1] + wb * b[1]) * h, (wa * a[2] + wb * b[2]) * h])
  }
  return pts
}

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

const MAX_TILT = 60

/**
 * Dotted globe on a plain canvas (no WebGL, no libraries): continents drawn
 * as dots, markers that pulse, arcs with a travelling light, labels that
 * follow the rotation. Drag to turn it (it keeps spinning a little after you
 * let go), or use the arrow keys.
 */
export function Globe({
  markers = [],
  arcs = [],
  autoRotate = 8,
  initialView = { lat: 12, lon: -40 },
  density = 9000,
  graticule = false,
  showLabels = true,
  tone = 'primary',
  label = 'Globo',
  className,
}: GlobeProps) {
  const still = usePrefersReducedMotion()
  const id = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hint, setHint] = useState(true)

  // Everything the frame loop reads; props are copied in on every render.
  const state = useRef({
    yaw: -initialView.lon,
    tilt: initialView.lat,
    vYaw: 0,
    dragging: null as null | { id: number; x: number; y: number; t: number },
    lastInput: 0,
    target: null as null | { yaw: number; tilt: number },
    visible: true,
    frame: 0,
    last: 0,
    redraw: () => {},
  })
  const live = useRef({ markers, arcs, autoRotate, graticule, showLabels, tone, still })
  live.current = { markers, arcs, autoRotate, graticule, showLabels, tone, still }

  const dotsRef = useRef<{ density: number; dots: Float32Array } | null>(null)
  const startRef = useRef<() => void>(() => {})

  useEffect(() => {
    const canvas = canvasRef.current
    const root = rootRef.current
    if (!canvas || !root) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const s = state.current
    let size = 0
    let dpr = 1
    let colors: Record<'fg' | 'tone' | 'surface' | 'overlay' | 'rim', RGB> = { fg: [246, 246, 240], tone: [255, 242, 26], surface: [33, 33, 33], overlay: [51, 51, 51], rim: [122, 122, 122] }
    let mono = 'ui-monospace, monospace'
    let colorsRead = 0

    // Colours come from the theme tokens, so the globe follows light and dark (and any token set).
    const readColors = () => {
      const css = getComputedStyle(root)
      const v = (name: string, fallback: RGB) => {
        const value = css.getPropertyValue(name)
        return value.trim() ? rgbOf(value) : fallback
      }
      colors = {
        fg: v('--color-fg', colors.fg),
        tone: v(`--color-${live.current.tone}`, colors.tone),
        surface: v('--color-surface', colors.surface),
        overlay: v('--color-surface-overlay', colors.overlay),
        rim: v('--color-border-strong', colors.rim),
      }
      mono = css.getPropertyValue('--font-mono').trim() || mono
    }

    const resize = () => {
      const w = root.clientWidth
      dpr = Math.min(2, window.devicePixelRatio || 1)
      size = w
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(w * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${w}px`
      draw(performance.now())
    }

    const draw = (now: number) => {
      if (!size) return
      if (now - colorsRead > 500) {
        readColors()
        colorsRead = now
      }
      const L = live.current
      if (!dotsRef.current || dotsRef.current.density !== density) dotsRef.current = { density, dots: landDots(density) }
      const dots = dotsRef.current.dots
      const R = size * 0.4
      const c = size / 2
      const cy = Math.cos(s.yaw * RAD)
      const sy = Math.sin(s.yaw * RAD)
      const ct = Math.cos(s.tilt * RAD)
      const st = Math.sin(s.tilt * RAD)
      // Orthographic view: turn around the poles (yaw), then tip the poles (tilt). z > 0 faces you.
      const project = (x: number, y: number, z: number) => {
        const x1 = x * cy + z * sy
        const z1 = -x * sy + z * cy
        const y2 = y * ct - z1 * st
        const z2 = y * st + z1 * ct
        return [c + x1 * R, c - y2 * R, z2] as const
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)

      // Atmosphere: a faint halo just outside the sphere.
      const halo = ctx.createRadialGradient(c, c, R * 0.98, c, c, R * 1.12)
      halo.addColorStop(0, rgba(colors.fg, 0.07))
      halo.addColorStop(1, rgba(colors.fg, 0))
      ctx.fillStyle = halo
      ctx.fillRect(0, 0, size, size)

      // Sphere: a soft disc and a thin rim.
      const glow = ctx.createRadialGradient(c - R * 0.35, c - R * 0.4, R * 0.1, c, c, R)
      glow.addColorStop(0, rgba(mixRgb(colors.surface, colors.fg, 0.07)))
      glow.addColorStop(1, rgba(colors.surface))
      ctx.beginPath()
      ctx.arc(c, c, R, 0, Math.PI * 2)
      ctx.fillStyle = glow
      ctx.fill()
      ctx.lineWidth = 1
      ctx.strokeStyle = rgba(colors.rim)
      ctx.stroke()

      if (L.graticule) {
        ctx.strokeStyle = rgba(colors.fg, 0.14)
        ctx.lineWidth = 0.75
        ctx.beginPath()
        const line = (pts: Array<[number, number]>) => {
          let pen = false
          for (const [lat, lon] of pts) {
            const [px, py, pz] = project(...toVec(lat, lon))
            if (pz > 0) {
              if (pen) ctx.lineTo(px, py)
              else ctx.moveTo(px, py)
              pen = true
            } else pen = false
          }
        }
        for (let lon = -180; lon < 180; lon += 30) line(Array.from({ length: 61 }, (_, i) => [-90 + i * 3, lon] as [number, number]))
        for (let lat = -60; lat <= 60; lat += 30) line(Array.from({ length: 121 }, (_, i) => [lat, -180 + i * 3] as [number, number]))
        ctx.stroke()
      }

      // Land dots, brighter and larger where they face you; grouped by brightness to keep fill calls few.
      const buckets: number[][] = [[], [], [], [], [], []]
      for (let i = 0; i < dots.length; i += 3) {
        const [px, py, pz] = project(dots[i], dots[i + 1], dots[i + 2])
        if (pz <= 0.02) continue
        buckets[Math.min(5, Math.floor(pz * 6))].push(px, py, pz)
      }
      buckets.forEach((pts, b) => {
        if (!pts.length) return
        ctx.fillStyle = rgba(colors.fg, 0.28 + b * 0.12)
        ctx.beginPath()
        for (let i = 0; i < pts.length; i += 3) {
          const r = Math.max(0.55, size / 520) * (0.65 + 0.35 * pts[i + 2])
          ctx.rect(pts[i] - r, pts[i + 1] - r, r * 2, r * 2)
        }
        ctx.fill()
      })

      const byId = new Map(L.markers.map((m) => [m.id, m]))
      const t = now / 1000

      // Arcs: hidden where the sphere covers them; a light runs along each one.
      for (const [k, a] of L.arcs.entries()) {
        const from = byId.get(a.from)
        const to = byId.get(a.to)
        if (!from || !to) continue
        const pts = arcPath(toVec(from.lat, from.lon), toVec(to.lat, to.lon))
        const screen = pts.map((p) => {
          const [px, py, pz] = project(p[0], p[1], p[2])
          const hidden = pz < 0 && (px - c) ** 2 + (py - c) ** 2 < R * R
          return [px, py, hidden ? 0 : 1] as const
        })
        ctx.strokeStyle = rgba(colors.tone, 0.7)
        ctx.lineWidth = 1.25
        ctx.beginPath()
        let pen = false
        for (const [px, py, on] of screen) {
          if (on) {
            if (pen) ctx.lineTo(px, py)
            else ctx.moveTo(px, py)
            pen = true
          } else pen = false
        }
        ctx.stroke()
        if (!L.still) {
          const at = (t * 0.35 + k * 0.27) % 1
          const [px, py, on] = screen[Math.round(at * (screen.length - 1))]
          if (on) {
            ctx.beginPath()
            ctx.arc(px, py, 2.4, 0, Math.PI * 2)
            ctx.fillStyle = rgba(colors.tone)
            ctx.shadowColor = rgba(colors.tone)
            ctx.shadowBlur = 8
            ctx.fill()
            ctx.shadowBlur = 0
          }
        }
      }

      // Markers: a dot and a ring that pulses outward. Labels are drawn here too, so the
      // animation never touches the DOM (no style writes every frame).
      const labels: Array<{ text: string; x: number; y: number; alpha: number }> = []
      for (const [k, m] of L.markers.entries()) {
        const [px, py, pz] = project(...toVec(m.lat, m.lon))
        if (L.showLabels && pz > 0.1) labels.push({ text: (m.label ?? m.id).toUpperCase(), x: px, y: py, alpha: Math.min(1, (pz - 0.1) * 4) })
        if (pz <= 0) continue
        if (!L.still) {
          const phase = (t * 0.8 + k * 0.17) % 1
          ctx.beginPath()
          ctx.arc(px, py, 3 + phase * 11, 0, Math.PI * 2)
          ctx.strokeStyle = rgba(colors.tone, (1 - phase) * 0.7)
          ctx.lineWidth = 1.25
          ctx.stroke()
        }
        ctx.beginPath()
        ctx.arc(px, py, 3.2, 0, Math.PI * 2)
        ctx.fillStyle = rgba(colors.tone)
        ctx.fill()
        ctx.lineWidth = 1.5
        ctx.strokeStyle = rgba(colors.surface)
        ctx.stroke()
      }

      ctx.font = `500 11px ${mono}`
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'center'
      if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '1.3px'
      for (const l of labels) {
        const w = ctx.measureText(l.text).width + 14
        const h = 19
        const x = Math.min(Math.max(l.x - w / 2, 2), size - w - 2)
        const y = l.y - 12 - h
        ctx.globalAlpha = l.alpha
        ctx.beginPath()
        ctx.roundRect(x, y, w, h, 6)
        ctx.fillStyle = rgba(colors.overlay, 0.92)
        ctx.fill()
        ctx.lineWidth = 1
        ctx.strokeStyle = rgba(colors.rim)
        ctx.stroke()
        ctx.fillStyle = rgba(colors.fg)
        ctx.fillText(l.text, x + w / 2, y + h / 2 + 0.5)
      }
      ctx.globalAlpha = 1
    }
    s.redraw = () => draw(performance.now())

    const loop = (now: number) => {
      const L = live.current
      const dt = Math.min(0.05, (now - s.last) / 1000 || 0)
      s.last = now
      if (s.target) {
        // Keyboard turns ease to their target.
        const k = 1 - Math.pow(0.0005, dt)
        s.yaw += (s.target.yaw - s.yaw) * k
        s.tilt += (s.target.tilt - s.tilt) * k
        if (Math.abs(s.target.yaw - s.yaw) < 0.05 && Math.abs(s.target.tilt - s.tilt) < 0.05) s.target = null
      } else if (!s.dragging) {
        // Momentum after a throw, then the idle spin takes over again.
        s.yaw += s.vYaw * dt
        s.vYaw *= Math.pow(0.08, dt)
        if (Math.abs(s.vYaw) < 1 && now - s.lastInput > 1200) s.yaw += L.autoRotate * dt
      }
      draw(now)
      s.frame = requestAnimationFrame(loop)
    }

    const start = () => {
      cancelAnimationFrame(s.frame)
      if (live.current.still || !s.visible || document.hidden) {
        s.frame = 0
        s.redraw()
        return
      }
      s.last = performance.now()
      s.frame = requestAnimationFrame(loop)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(root)
    // A theme switch (on the page or on a preview that has its own theme) repaints at once.
    const themed = [document.documentElement, root.closest('[data-theme]')].filter((el, i, all): el is Element => !!el && all.indexOf(el) === i)
    const mo = new MutationObserver(() => {
      colorsRead = 0
      s.redraw()
    })
    for (const el of themed) mo.observe(el, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] })
    const io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting
      start()
    })
    io.observe(root)
    document.addEventListener('visibilitychange', start)
    resize()
    start()
    startRef.current = start
    document.fonts?.ready.then(() => s.redraw())
    return () => {
      cancelAnimationFrame(s.frame)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', start)
    }
  }, [density])

  // Reduced motion switched on or off: the loop stops (one still frame) or starts again.
  useEffect(() => startRef.current(), [still])

  // Props that change the picture without motion (labels, tone, graticule) need one redraw when still.
  useEffect(() => {
    if (still) state.current.redraw()
  }, [still, markers, arcs, graticule, showLabels, tone])

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const s = state.current
    s.dragging = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }
    s.target = null
    s.vYaw = 0
    s.lastInput = performance.now()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setHint(false)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = state.current
    const d = s.dragging
    if (!d || d.id !== e.pointerId) return
    const now = performance.now()
    const scale = 180 / Math.max(200, rootRef.current?.clientWidth ?? 400)
    const dYaw = (e.clientX - d.x) * scale
    s.yaw += dYaw
    // Tilt with a mouse or pen; on touch screens a vertical drag scrolls the page instead.
    if (e.pointerType !== 'touch') s.tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, s.tilt + (e.clientY - d.y) * scale))
    const dt = Math.max(1, now - d.t) / 1000
    s.vYaw = s.vYaw * 0.6 + (dYaw / dt) * 0.4
    s.dragging = { id: d.id, x: e.clientX, y: e.clientY, t: now }
    s.lastInput = now
    if (live.current.still) s.redraw()
  }
  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const s = state.current
    if (s.dragging?.id !== e.pointerId) return
    // A pointer that stopped before letting go throws nothing.
    if (performance.now() - s.dragging.t > 80 || live.current.still) s.vYaw = 0
    s.dragging = null
    s.lastInput = performance.now()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const s = state.current
    const base = s.target ?? { yaw: s.yaw, tilt: s.tilt }
    const step = e.shiftKey ? 45 : 15
    let next: { yaw: number; tilt: number } | null = null
    if (e.key === 'ArrowLeft') next = { ...base, yaw: base.yaw - step }
    else if (e.key === 'ArrowRight') next = { ...base, yaw: base.yaw + step }
    else if (e.key === 'ArrowUp') next = { ...base, tilt: Math.min(MAX_TILT, base.tilt + step) }
    else if (e.key === 'ArrowDown') next = { ...base, tilt: Math.max(-MAX_TILT, base.tilt - step) }
    else if (e.key === 'Home') next = { yaw: -initialView.lon, tilt: initialView.lat }
    if (!next) return
    e.preventDefault()
    setHint(false)
    s.vYaw = 0
    s.lastInput = performance.now()
    if (live.current.still) {
      s.yaw = next.yaw
      s.tilt = next.tilt
      s.redraw()
    } else s.target = next
  }

  const byId = new Map(markers.map((m) => [m.id, m]))
  const description = `${label}. ${markers.length} ${markers.length === 1 ? 'local' : 'locais'}${arcs.length ? `, ${arcs.length} ${arcs.length === 1 ? 'conexão' : 'conexões'}` : ''}. Arraste ou use as setas para girar; Home volta ao início.`

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      role="group"
      aria-roledescription="globo"
      aria-label={label}
      aria-describedby={`${id}-desc`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
      className={cx(
        'relative aspect-square w-full touch-pan-y select-none rounded-full outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring',
        'cursor-grab active:cursor-grabbing',
        className,
      )}
    >
      <canvas ref={canvasRef} aria-hidden className="block size-full" />
      <p
        aria-hidden
        className={cx(
          'pointer-events-none absolute inset-x-0 bottom-2 text-center text-2xs text-fg-subtle transition-opacity duration-300',
          hint ? 'opacity-100' : 'opacity-0',
        )}
      >
        Arraste para girar
      </p>
      <div id={`${id}-desc`} className="sr-only">
        <p>{description}</p>
        {markers.length > 0 && (
          <ul>
            {markers.map((m) => (
              <li key={m.id}>{m.label ?? m.id}</li>
            ))}
          </ul>
        )}
        {arcs.length > 0 && (
          <ul>
            {arcs.map((a) => (
              <li key={`${a.from}-${a.to}`}>
                {byId.get(a.from)?.label ?? a.from} até {byId.get(a.to)?.label ?? a.to}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
