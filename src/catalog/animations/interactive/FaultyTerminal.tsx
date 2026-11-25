import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface FaultyTerminalProps {
  /** Speed of the motion (0 holds it). */
  speed?: number
  /** Size of each character cell, in px. */
  cell?: number
  /** Holds the motion. */
  paused?: boolean
  className?: string
}

const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'
const FRAGMENT = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_hover;
uniform vec3 u_c1, u_c2, u_c3, u_bg;
uniform float u_cell;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + 7.1; a *= 0.5; }
  return v;
}
mat2 rot(float a) { float c = cos(a); float s = sin(a); return mat2(c, -s, s, c); }
vec3 shade(vec2 uv, vec2 p, vec2 m, float t) {
  vec2 cell = floor(gl_FragCoord.xy / u_cell);
  vec2 f = fract(gl_FragCoord.xy / u_cell);
  float colh = hash(vec2(cell.x, 3.0));
  float head = fract(t * (0.12 + 0.25 * colh) + colh);
  float rows = u_res.y / u_cell;
  float trail = fract(head - cell.y / rows);
  float glyph = step(0.5, hash(cell * 7.0 + floor(f * 3.0) + floor(t * 6.0 * colh)));
  glyph *= step(0.12, f.x) * step(f.x, 0.88) * step(0.12, f.y) * step(f.y, 0.88);
  float v = glyph * pow(1.0 - trail, 3.0);
  float scan = 0.85 + 0.15 * sin(gl_FragCoord.y * 1.2);
  float glitch = step(0.995, hash(vec2(floor(t * 8.0), floor(uv.y * 20.0))));
  return u_bg + mix(u_c1, u_c3, 0.5) * v * scan * 1.3 + glitch * u_c2 * 0.25;
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 m = (u_mouse * u_res - 0.5 * u_res) / min(u_res.x, u_res.y) * 2.0;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y) * 2.0 - m * 0.05 * u_hover;
  gl_FragColor = vec4(shade(uv, p, m, u_time), 1.0);
}`

/**
 * Letrinhas verdes que caem numa tela de terminal antigo, com linhas de varredura e falhas que piscam. Para páginas de segurança, código e cultura hacker.
 * Drawn by a small WebGL shader (no libraries) in the theme's chart colours, over a night-sky backdrop in both themes (light needs a dark stage);
 * the loop rests off screen and when the tab is hidden. With reduced motion
 * it shows a still frame. It is decoration: hidden from screen readers.
 */
export function FaultyTerminal({
  speed = 1,
  cell = 10,
  paused = false,
  className = '',
}: FaultyTerminalProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ speed, cell, paused, mx: 0.5, my: 0.5, hover: 0, hoverTo: 0, t: 0 })
  live.current = { ...live.current, speed, cell, paused }

  useEffect(() => {
    const el = canvas.current
    const gl = el?.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!el || !gl) return
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      return sh
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const at = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
    const loc = (n: string) => gl.getUniformLocation(prog, n)

    // Theme colours as RGB: the canvas converts any CSS colour for us.
    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
    const rgb = (css: string): [number, number, number] => {
      probe.clearRect(0, 0, 1, 1)
      probe.fillStyle = css
      probe.fillRect(0, 0, 1, 1)
      const d = probe.getImageData(0, 0, 1, 1).data
      return [d[0] / 255, d[1] / 255, d[2] / 255]
    }
    let colors = { c1: [1, 1, 1], c2: [1, 1, 1], c3: [1, 1, 1], bg: [0, 0, 0] }
    const readColors = () => {
      const cs = getComputedStyle(el)
      const chart = (i: number) => cs.getPropertyValue(`--color-chart-${i}`).trim() || cs.color
      colors = { c1: rgb(chart(1)), c2: rgb(chart(2)), c3: rgb(chart(3)), bg: [0.03, 0.035, 0.06] }
    }
    readColors()

    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1)
      el.width = Math.max(1, Math.round(el.clientWidth * dpr))
      el.height = Math.max(1, Math.round(el.clientHeight * dpr))
      gl.viewport(0, 0, el.width, el.height)
    }
    resize()

    if (reduce) live.current.t = 4
    let last = 0
    let frame = 0
    let visible = true
    const draw = () => {
      const L = live.current
      gl.uniform2f(loc('u_res'), el.width, el.height)
      gl.uniform1f(loc('u_time'), L.t)
      gl.uniform2f(loc('u_mouse'), L.mx, L.my)
      gl.uniform1f(loc('u_hover'), L.hover)
      gl.uniform3fv(loc('u_c1'), colors.c1)
      gl.uniform3fv(loc('u_c2'), colors.c2)
      gl.uniform3fv(loc('u_c3'), colors.c3)
      gl.uniform3fv(loc('u_bg'), colors.bg)
      gl.uniform1f(loc('u_cell'), L.cell)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    const tick = (now: number) => {
      const L = live.current
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      if (!L.paused) L.t += dt * L.speed
      L.hover += (L.hoverTo - L.hover) * 0.08
      draw()
      frame = !L.paused && !reduce && visible && !document.hidden ? requestAnimationFrame(tick) : 0
      if (!frame) last = 0
    }
    const wake = () => {
      if (!frame && !live.current.paused && !reduce) frame = requestAnimationFrame(tick)
    }
    draw()
    wake()
    const ro = new ResizeObserver(() => {
      resize()
      draw()
    })
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake()
    })
    io.observe(el)
    const mo = new MutationObserver(() => {
      readColors()
      draw()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    const scope = el.closest('[data-theme]')
    if (scope && scope !== document.documentElement) mo.observe(scope, { attributes: true, attributeFilter: ['data-theme'] })
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reduce, paused])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        live.current.mx = (e.clientX - r.left) / r.width
        live.current.my = 1 - (e.clientY - r.top) / r.height
        live.current.hoverTo = 1
      }}
      onPointerLeave={() => (live.current.hoverTo = 0)}
      className={`block aspect-video w-[min(560px,100%)] max-w-full rounded-2xl border border-border bg-surface text-primary ${className}`}
    />
  )
}
