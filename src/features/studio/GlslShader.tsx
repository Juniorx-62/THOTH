import { useEffect, useRef } from 'react'

export interface GlslShaderProps {
  /** Up to four colours (hex): they reach the shader as u_c0 to u_c3. */
  colors?: string[]
  /** Speed of u_time. */
  speed?: number
  /** Film grain, 0 to 0.3, as u_grain. */
  grain?: number
  paused?: boolean
  /** Another fragment shader, instead of the one written in this file (the studio edits it live). */
  source?: string
  /** Told the compiler's message when the fragment shader does not compile (the last good frame stays). */
  onError?: (message: string) => void
  className?: string
}

const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'
const FRAGMENT = /*GLSL_START*/ `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res, u_mouse;
uniform float u_time, u_grain;
uniform vec3 u_c0, u_c1, u_c2, u_c3;
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  gl_FragColor = vec4(mix(u_c0, u_c1, uv.x), 1.0);
}
` /*GLSL_END*/

function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

/**
 * Runs your own fragment shader on a canvas that fills its parent. The
 * studio's colours, time and grain reach it as uniforms. It stops while off
 * screen and, with reduced motion, draws one still frame.
 */
export function GlslShader({
  colors = ['#0a0f24', '#2563eb', '#22d3ee', '#f0f9ff'],
  speed = 0.35,
  grain = 0.06,
  paused = false,
  source,
  onError,
  className,
}: GlslShaderProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ colors, speed, grain, paused, onError })
  live.current = { colors, speed, grain, paused, onError }

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const gl = el.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) return
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : (live.current.onError?.(gl.getShaderInfoLog(s) ?? 'Erro ao compilar o shader.'), null)
    }
    const vs = compile(gl.VERTEX_SHADER, VERTEX)
    const fs = compile(gl.FRAGMENT_SHADER, source ?? FRAGMENT)
    if (!vs || !fs) return
    const program = gl.createProgram()!
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      live.current.onError?.(gl.getProgramInfoLog(program) ?? 'Erro ao ligar o shader.')
      return
    }
    live.current.onError?.('')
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
    // The pointer, in canvas pixels with the origin at the bottom left (like gl_FragCoord), eased so it glides.
    const target = [0, 0]
    const mouse = [0, 0]
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return
      target[0] = ((e.clientX - r.left) / r.width) * el.width
      target[1] = (1 - (e.clientY - r.top) / r.height) * el.height
    }
    window.addEventListener('pointermove', onMove, { passive: true })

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
      if (mouse[0] === 0 && mouse[1] === 0) {
        mouse[0] = target[0] = el.width / 2
        mouse[1] = target[1] = el.height / 2
      }
      const k = reduce ? 1 : 1 - Math.exp(-dt * 6)
      mouse[0] += (target[0]! - mouse[0]!) * k
      mouse[1] += (target[1]! - mouse[1]!) * k
      const cs = [...s.colors]
      while (cs.length < 4) cs.push(cs[cs.length - 1] ?? '#000000')
      cs.slice(0, 4).forEach((c, i) => gl.uniform3fv(u(`u_c${i}`), rgb(c)))
      gl.uniform2f(u('u_res'), el.width, el.height)
      gl.uniform2f(u('u_mouse'), mouse[0]!, mouse[1]!)
      gl.uniform1f(u('u_time'), time)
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
      window.removeEventListener('pointermove', onMove)
      ro.disconnect()
      gl.deleteProgram(program)
      // Free the context only when the canvas really left the page: React may run this cleanup and mount again on the same element.
      queueMicrotask(() => {
        if (!el.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext()
      })
    }
  }, [source])

  return <canvas ref={canvas} aria-hidden className={className ?? 'block size-full'} />
}
