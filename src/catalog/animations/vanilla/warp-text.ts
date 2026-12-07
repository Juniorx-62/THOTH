import type { VanillaPort } from '../../types'

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Texto deformável em HTML, CSS e JavaScript puro (porte de WarpText.tsx): a palavra é desenhada numa textura e um
 * shader pequeno de WebGL (sem biblioteca) a amplia dentro de uma lente que segue o mouse, enquanto as letras
 * ondulam de leve paradas. A cor e a fonte vêm do CSS do canvas. O laço descansa fora da tela e com a aba
 * escondida; com movimento reduzido, ou sem WebGL, aparece o texto comum. Leitores de tela recebem o texto sempre.
 */
export const warpTextPort: VanillaPort = (p) => {
  const text = String(p.text ?? 'Vidro líquido')
  return {
    html: `<div class="warp-text" data-warp-text>
  <span class="warp-text__sr">${escape(text)}</span>
  <canvas class="warp-text__canvas" aria-hidden="true"></canvas>
  <p class="warp-text__fallback" aria-hidden="true" hidden>${escape(text)}</p>
</div>`,
    css: `.warp-text {
  display: grid;
  place-items: center;
  width: min(640px, 100%);
  max-width: 100%;
  font-family: system-ui, sans-serif;
}
.warp-text__canvas {
  max-width: 100%;
  touch-action: pan-y;
  color: #f6f6f0;
}
.warp-text__fallback {
  margin: 0;
  font-size: 36px;
  line-height: 40px;
  font-weight: 600;
  letter-spacing: -0.025em;
  text-align: center;
  color: #f6f6f0;
}
.warp-text__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}`,
    js: `// Texto deformável: uma lente de WebGL que segue o mouse curva as letras como vidro (sem biblioteca).
const options = {
  text: ${JSON.stringify(text)},
  strength: ${Number(p.strength ?? 0.5)}, // força da lente, de 0 a 1
  lens: ${Number(p.lens ?? 0.22)}, // tamanho da lente, em fração da largura
  wave: ${Number(p.wave ?? 0.6)}, // ondulação parada, de 0 a 2
}

const VERTEX = 'attribute vec2 p; varying vec2 uv; void main() { uv = p * 0.5 + 0.5; uv.y = 1.0 - uv.y; gl_Position = vec4(p, 0.0, 1.0); }'
const FRAGMENT = [
  'precision mediump float;',
  'varying vec2 uv;',
  'uniform sampler2D tex;',
  'uniform vec2 mouse;',
  'uniform float aspect, time, strength, lens, wave, active;',
  'void main() {',
  '  vec2 d = (uv - mouse) * vec2(aspect, 1.0);',
  '  float r = length(d) / lens;',
  '  vec2 q = uv;',
  '  if (r < 1.0) q -= (uv - mouse) * strength * active * (1.0 - r * r);',
  '  q.x += sin(uv.y * 14.0 + time * 1.7) * 0.004 * wave;',
  '  q.y += sin(uv.x * 9.0 + time * 1.3) * 0.006 * wave;',
  '  gl_FragColor = texture2D(tex, q);',
  '}',
].join('\\n')

function warpText(root, opts = options) {
  const el = root.querySelector('canvas')
  const fallback = root.querySelector('.warp-text__fallback')
  const gl = el.getContext('webgl', { premultipliedAlpha: true, alpha: true })
  if (!gl || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.hidden = true // sem WebGL, ou com movimento reduzido: o texto comum
    fallback.hidden = false
    return
  }
  const live = { mouse: [0.5, 0.5], target: 0, active: 0 }
  const compile = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(prog)
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const u = (n) => gl.getUniformLocation(prog, n)
  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  let w = 0
  let h = 0

  // Desenha a palavra num canvas fora da tela e a manda como textura.
  function paint() {
    const cs = getComputedStyle(el)
    w = Math.min(root.clientWidth || 560, 640)
    h = Math.round(w * 0.32)
    el.width = w * dpr
    el.height = h * dpr
    el.style.width = w + 'px'
    el.style.height = h + 'px'
    const off = document.createElement('canvas')
    off.width = el.width
    off.height = el.height
    const o = off.getContext('2d')
    o.scale(dpr, dpr)
    o.fillStyle = cs.color
    o.textAlign = 'center'
    o.textBaseline = 'middle'
    o.font = '700 ' + Math.round(h * 0.42) + 'px ' + cs.fontFamily
    o.fillText(opts.text, w / 2, h / 2, w * 0.92)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off)
    gl.viewport(0, 0, el.width, el.height)
  }
  paint()
  document.fonts?.ready.then(paint).catch(() => {})

  let frame = 0
  let visible = true
  function tick(now) {
    live.active += (live.target - live.active) * 0.12
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(u('mouse'), live.mouse[0], live.mouse[1])
    gl.uniform1f(u('aspect'), w / Math.max(1, h))
    gl.uniform1f(u('time'), now / 1000)
    gl.uniform1f(u('strength'), opts.strength)
    gl.uniform1f(u('lens'), opts.lens * (w / Math.max(1, h)))
    gl.uniform1f(u('wave'), opts.wave)
    gl.uniform1f(u('active'), live.active)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    frame = visible && !document.hidden ? requestAnimationFrame(tick) : 0
  }
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick)
  }
  wake()
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) wake()
  }).observe(el)
  document.addEventListener('visibilitychange', () => !document.hidden && wake())
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect()
    live.mouse = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
    live.target = 1
  })
  el.addEventListener('pointerleave', () => (live.target = 0))
}

document.querySelectorAll('[data-warp-text]').forEach((root) => warpText(root))
`,
  }
}
