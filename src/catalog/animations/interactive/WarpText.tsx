import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface WarpTextProps {
  text?: string
  /** How strongly the lens under the pointer bulges the letters, 0 to 1. */
  strength?: number
  /** Size of the lens, as a fraction of the width. */
  lens?: number
  /** Gentle waving at rest, 0 to 1. */
  wave?: number
  /** Holds the waving. */
  paused?: boolean
  className?: string
}

const VERTEX = `attribute vec2 p; varying vec2 uv; void main() { uv = p * 0.5 + 0.5; uv.y = 1.0 - uv.y; gl_Position = vec4(p, 0.0, 1.0); }`
const FRAGMENT = `precision mediump float;
varying vec2 uv;
uniform sampler2D tex;
uniform vec2 mouse;
uniform float aspect, time, strength, lens, wave, active;
void main() {
  vec2 d = (uv - mouse) * vec2(aspect, 1.0);
  float r = length(d) / lens;
  vec2 q = uv;
  if (r < 1.0) q -= (uv - mouse) * strength * active * (1.0 - r * r);
  q.x += sin(uv.y * 14.0 + time * 1.7) * 0.004 * wave;
  q.y += sin(uv.x * 9.0 + time * 1.3) * 0.006 * wave;
  gl_FragColor = texture2D(tex, q);
}`

/**
 * Text that bends like glass under the pointer: the word is drawn into a
 * texture and a small WebGL shader (no libraries) magnifies it inside a lens
 * that follows the mouse, while the letters wave gently at rest. Colour and
 * font come from the element's CSS. The loop rests off screen; with reduced
 * motion, or without WebGL, the plain text shows instead. Screen readers get
 * the text either way.
 */
export function WarpText({
  text = 'Vidro líquido',
  strength = 0.5,
  lens = 0.22,
  wave = 0.6,
  paused = false,
  className = '',
}: WarpTextProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const fallback = useRef<HTMLParagraphElement>(null)
  const live = useRef({ strength, lens, wave, paused, mouse: [0.5, 0.5], target: 0, active: 0 })
  live.current = { ...live.current, strength, lens, wave, paused }

  useEffect(() => {
    const el = canvas.current
    const gl = el?.getContext('webgl', { premultipliedAlpha: true, alpha: true })
    if (!el || !gl || reduce) {
      if (el) el.style.display = 'none'
      if (fallback.current) fallback.current.style.display = ''
      return
    }
    el.style.display = ''
    if (fallback.current) fallback.current.style.display = 'none'
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(prog)
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = (n: string) => gl.getUniformLocation(prog, n)
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = 0
    let h = 0
    const paint = () => {
      const cs = getComputedStyle(el)
      w = Math.min(el.parentElement!.clientWidth || 560, 640)
      h = Math.round(w * 0.32)
      el.width = w * dpr
      el.height = h * dpr
      el.style.width = `${w}px`
      el.style.height = `${h}px`
      const off = document.createElement('canvas')
      off.width = el.width
      off.height = el.height
      const o = off.getContext('2d')!
      o.scale(dpr, dpr)
      o.fillStyle = cs.color
      o.textAlign = 'center'
      o.textBaseline = 'middle'
      o.font = `700 ${Math.round(h * 0.42)}px ${cs.fontFamily}`
      o.fillText(text, w / 2, h / 2, w * 0.92)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off)
      gl.viewport(0, 0, el.width, el.height)
    }
    paint()
    document.fonts?.ready.then(paint).catch(() => {})
    const mo = new MutationObserver(paint)
    mo.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-theme'] })
    let frame = 0
    let visible = true
    const tick = (now: number) => {
      const s = live.current
      s.active += (s.target - s.active) * 0.12
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(u('mouse'), s.mouse[0], s.mouse[1])
      gl.uniform1f(u('aspect'), w / Math.max(1, h))
      gl.uniform1f(u('time'), now / 1000)
      gl.uniform1f(u('strength'), s.strength)
      gl.uniform1f(u('lens'), s.lens * (w / Math.max(1, h)))
      gl.uniform1f(u('wave'), s.paused ? 0 : s.wave)
      gl.uniform1f(u('active'), s.active)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      frame = !s.paused && visible && !document.hidden ? requestAnimationFrame(tick) : 0
    }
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
      mo.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [text, paused, reduce])

  return (
    <div className={`grid w-[min(640px,100%)] max-w-full place-items-center ${className}`}>
      <span className="sr-only">{text}</span>
      <canvas
        ref={canvas}
        aria-hidden
        className="max-w-full touch-pan-y text-fg"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          live.current.mouse = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
          live.current.target = 1
        }}
        onPointerLeave={() => (live.current.target = 0)}
      />
      <p ref={fallback} aria-hidden className="m-0 text-4xl font-semibold tracking-tight text-fg" style={{ display: 'none' }}>
        {text}
      </p>
    </div>
  )
}
