import { useEffect, useRef } from 'react'

export interface FlowShaderProps {
  /** Two to four colours (hex), from the first to the last band of the flow. */
  colors?: string[]
  /** Speed of the flow. */
  speed?: number
  /** Size of the shapes: higher is smaller and busier. */
  scale?: number
  /** How much the flow folds over itself. */
  warp?: number
  /** Film grain, 0 to 0.3. */
  grain?: number
  paused?: boolean
  className?: string
}

const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'
const FRAGMENT = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res; uniform float u_time, u_scale, u_warp, u_grain;
uniform vec3 u_c0, u_c1, u_c2, u_c3;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + vec2(17.3, 9.1); a *= 0.5; } return v; }
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (uv - 0.5) * vec2(u_res.x / u_res.y, 1.0) * u_scale;
  float t = u_time;
  vec2 q = vec2(fbm(p + vec2(0.0, t * 0.30)), fbm(p + vec2(5.2, 1.3) - t * 0.20));
  vec2 r = vec2(fbm(p + u_warp * q + vec2(1.7, 9.2) + t * 0.15), fbm(p + u_warp * q + vec2(8.3, 2.8) - t * 0.126));
  float k = clamp(fbm(p + u_warp * r) * 1.4, 0.0, 1.0) * 3.0;
  vec3 col = mix(u_c0, u_c1, smoothstep(0.0, 1.0, k));
  col = mix(col, u_c2, smoothstep(1.0, 2.0, k));
  col = mix(col, u_c3, smoothstep(2.0, 3.0, k));
  col += (hash(gl_FragCoord.xy + t) - 0.5) * u_grain;
  gl_FragColor = vec4(col, 1.0);
}`

function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

/**
 * A flowing, folding colour field drawn by a fragment shader (domain-warped
 * noise). One canvas, no libraries: it fills its parent, stops while off screen
 * and, with reduced motion, draws a single still frame.
 */
export function FlowShader({
  colors = ['#1d4ed8', '#7c3aed', '#ec4899', '#0b1020'],
  speed = 0.35,
  scale = 1.4,
  warp = 0.8,
  grain = 0.06,
  paused = false,
  className,
}: FlowShaderProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ colors, speed, scale, warp, grain, paused })
  live.current = { colors, speed, scale, warp, grain, paused }

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const gl = el.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) return
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const program = gl.createProgram()!
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(program)
    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = (name: string) => gl.getUniformLocation(program, name)

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let visible = true
    let raf = 0
    let time = 0
    let last = performance.now()

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.max(1, Math.round(el.clientWidth * dpr))
      const h = Math.max(1, Math.round(el.clientHeight * dpr))
      if (el.width !== w || el.height !== h) {
        el.width = w
        el.height = h
        gl.viewport(0, 0, w, h)
      }
    }
    const draw = (now: number) => {
      const s = live.current
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (!s.paused && !reduce) time += dt * s.speed
      resize()
      const cs = [...s.colors]
      while (cs.length < 4) cs.push(cs[cs.length - 1] ?? '#000000')
      cs.slice(0, 4).forEach((c, i) => gl.uniform3fv(u(`u_c${i}`), rgb(c)))
      gl.uniform2f(u('u_res'), el.width, el.height)
      gl.uniform1f(u('u_time'), time)
      gl.uniform1f(u('u_scale'), s.scale)
      gl.uniform1f(u('u_warp'), s.warp)
      gl.uniform1f(u('u_grain'), s.grain)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const loop = (now: number) => {
      draw(now)
      raf = visible && !reduce ? requestAnimationFrame(loop) : 0
    }
    const start = () => {
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) start()
    })
    io.observe(el)
    const ro = new ResizeObserver(() => draw(performance.now()))
    ro.observe(el)
    start()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      // Free the context only when the canvas really left the page: React may run this cleanup and mount again on the same element.
      queueMicrotask(() => {
        if (!el.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext()
      })
    }
  }, [])

  return <canvas ref={canvas} aria-hidden className={className ?? 'block size-full'} />
}
