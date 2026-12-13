import type { VanillaPort } from '../../types'

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Texto ASCII em HTML, CSS e JavaScript puro (porte de AsciiText.tsx): a palavra é desenhada fora da tela,
 * amostrada por célula, e cada célula vira um caractere cuja densidade segue o brilho. Uma onda lenta curva a
 * amostragem e, sob o mouse, os caracteres se embaralham e acendem na cor de destaque. O laço para fora da tela;
 * com movimento reduzido, o desenho fica parado. Os leitores de tela recebem a palavra.
 */
export const asciiTextPort: VanillaPort = (p) => {
  const text = String(p.text ?? 'THOTH')
  return {
    html: `<div class="ascii-text" data-ascii-text>
  <span class="ascii-text__sr">${escapeHtml(text)}</span>
  <canvas aria-hidden="true"></canvas>
</div>`,
    css: `.ascii-text {
  display: grid;
  place-items: center;
  width: min(640px, 100%);
  max-width: 100%;
  color: #f6f6f0; /* cor dos caracteres */
  --accent: #fff21a; /* cor dos caracteres sob o mouse */
}
.ascii-text canvas {
  max-width: 100%;
  touch-action: pan-y;
}
.ascii-text__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}`,
    js: `// Texto ASCII: uma palavra desenhada com caracteres num canvas, que ondula e se embaralha sob o mouse (sem biblioteca).
const options = {
  text: ${JSON.stringify(text)}, // a palavra desenhada
  cell: ${Number(p.cell ?? 10)}, // altura de cada caractere, em px: menor dá mais detalhe
  wave: ${Number(p.wave ?? 1)}, // força da ondulação; 0 deixa reto
}

const RAMP = ' .:-=+*#%@'

function asciiText(root, opts = options) {
  const el = root.querySelector('canvas')
  const ctx = el.getContext('2d')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches // desenho parado
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const off = document.createElement('canvas')
  const o = off.getContext('2d', { willReadFrequently: true })
  const cell = opts.cell
  const cw = cell * 0.62
  let data = new Uint8ClampedArray(0)
  let w = 0
  let h = 0
  let frame = 0
  let visible = true
  let pointer = null

  function layout() {
    const cs = getComputedStyle(el)
    w = Math.max(200, Math.min(root.clientWidth || 560, 640))
    h = Math.round(w * 0.36)
    off.width = w
    off.height = h
    o.clearRect(0, 0, w, h)
    o.fillStyle = '#fff'
    o.textAlign = 'center'
    o.textBaseline = 'middle'
    o.font = '700 ' + Math.round(h * 0.7) + 'px ' + cs.fontFamily
    o.fillText(opts.text, w / 2, h / 2, w * 0.92)
    data = o.getImageData(0, 0, w, h).data
    el.width = w * dpr
    el.height = h * dpr
    el.style.width = w + 'px'
    el.style.height = h + 'px'
  }
  function draw(t) {
    const cs = getComputedStyle(root)
    const fg = cs.color
    const accent = cs.getPropertyValue('--accent').trim() || fg
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    ctx.font = cell + 'px ui-monospace, monospace'
    ctx.textBaseline = 'top'
    const amp = reduce ? 0 : opts.wave * cell * 0.8
    for (let y = 0; y < h; y += cell)
      for (let x = 0; x < w; x += cw) {
        const sx = Math.round(x + Math.sin(y / 18 + t * 1.6) * amp)
        const sy = Math.round(y + Math.cos(x / 24 + t * 1.2) * amp * 0.5)
        if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue
        const v = data[(sy * w + sx) * 4 + 3] / 255
        if (v < 0.05) continue
        let ch = RAMP[Math.min(RAMP.length - 1, Math.round(v * (RAMP.length - 1)))]
        let near = false
        if (pointer && Math.hypot(x - pointer.x, y - pointer.y) < 50) {
          near = true
          ch = RAMP[1 + Math.floor(Math.random() * (RAMP.length - 1))]
        }
        ctx.fillStyle = near ? accent : fg
        ctx.fillText(ch, x, y)
      }
  }
  function tick(now) {
    draw(now / 1000)
    frame = !reduce && visible && !document.hidden ? requestAnimationFrame(tick) : 0
  }
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick)
  }

  layout()
  draw(0)
  wake()
  document.fonts?.ready.then(() => (layout(), wake())).catch(() => {})
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) wake()
  }).observe(el)
  document.addEventListener('visibilitychange', () => !document.hidden && wake())
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect()
    const k = r.width / (el.offsetWidth || r.width)
    pointer = { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
  })
  el.addEventListener('pointerleave', () => (pointer = null))
}

document.querySelectorAll('[data-ascii-text]').forEach((root) => asciiText(root))
`,
  }
}
