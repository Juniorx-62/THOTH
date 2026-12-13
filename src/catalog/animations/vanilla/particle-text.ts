import type { VanillaPort } from '../../types'

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Texto de partículas em HTML, CSS e JavaScript puro (porte de ParticleText.tsx): as letras são desenhadas fora
 * da tela e amostradas a cada poucos pixels; cada amostra vira um ponto que chega de um lugar espalhado, se encaixa
 * com efeito de mola e foge do mouse. Um clique os espalha e eles voltam. O laço dorme quando tudo para, fora da
 * tela e com a aba escondida; com movimento reduzido, os pontos já nascem no lugar. Os leitores de tela recebem o
 * texto.
 */
export const particleTextPort: VanillaPort = (p) => {
  const text = String(p.text ?? 'THOTH')
  return {
    html: `<div class="particle-text" data-particle-text>
  <span class="particle-text__sr">${escapeHtml(text)}</span>
  <canvas aria-hidden="true"></canvas>
</div>`,
    css: `.particle-text {
  display: grid;
  place-items: center;
  max-width: 100%;
  --accent: #fff21a; /* cor dos pontos fora do lugar */
}
.particle-text canvas {
  max-width: 100%;
  touch-action: pan-y;
  color: #f6f6f0; /* cor dos pontos no lugar */
  font-size: 36px;
  font-weight: 600;
  letter-spacing: -0.025em;
}
.particle-text__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}`,
    js: `// Texto de partículas: pontos que formam o texto com mola, fogem do mouse e se espalham no clique (canvas, sem biblioteca).
const options = {
  text: ${JSON.stringify(text)}, // o texto formado pelos pontos
  density: ${Number(p.density ?? 4)}, // espaço entre os pontos, em px: menor faz mais pontos
  repel: ${Number(p.repel ?? 70)}, // até onde o mouse afasta os pontos, em px
}

function particleText(root, opts = options) {
  const el = root.querySelector('canvas')
  const ctx = el.getContext('2d')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches // pontos parados no lugar
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const density = opts.density
  let parts = []
  let w = 0
  let h = 0
  let frame = 0
  let visible = true
  let pointer = null

  function layout() {
    const cs = getComputedStyle(el)
    const size = parseFloat(cs.fontSize)
    const font = cs.fontWeight + ' ' + size + 'px ' + cs.fontFamily
    ctx.font = font
    w = Math.ceil(Math.min(ctx.measureText(opts.text).width + 32, root.parentElement.clientWidth || 600))
    h = Math.ceil(size * 1.4)
    el.width = w * dpr
    el.height = h * dpr
    el.style.width = w + 'px'
    el.style.height = h + 'px'
    const off = document.createElement('canvas')
    off.width = w
    off.height = h
    const o = off.getContext('2d')
    o.font = font
    o.textAlign = 'center'
    o.textBaseline = 'middle'
    o.fillText(opts.text, w / 2, h / 2, w - 16)
    const data = o.getImageData(0, 0, w, h).data
    const next = []
    let seed = 1
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let y = 0; y < h; y += density)
      for (let x = 0; x < w; x += density)
        if (data[(y * w + x) * 4 + 3] > 128) {
          const start = reduce ? { x, y } : { x: rand() * w, y: rand() * h }
          next.push({ x: start.x, y: start.y, vx: 0, vy: 0, tx: x, ty: y })
        }
    parts = next
  }
  function step() {
    const color = getComputedStyle(el).color
    const accent = getComputedStyle(root).getPropertyValue('--accent').trim() || color
    let moving = false
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    for (const p of parts) {
      if (!reduce) {
        // Mola até o lugar, mais o empurrão do mouse dentro do alcance.
        let ax = (p.tx - p.x) * 0.06
        let ay = (p.ty - p.y) * 0.06
        if (pointer) {
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const d = Math.hypot(dx, dy)
          if (d < opts.repel && d > 0.01) {
            const f = (1 - d / opts.repel) * 6
            ax += (dx / d) * f
            ay += (dy / d) * f
          }
        }
        p.vx = (p.vx + ax) * 0.82
        p.vy = (p.vy + ay) * 0.82
        p.x += p.vx
        p.y += p.vy
      }
      const off = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y)
      if (off > 0.3 || Math.abs(p.vx) + Math.abs(p.vy) > 0.05) moving = true
      ctx.fillStyle = off > 3 ? accent : color
      ctx.fillRect(p.x, p.y, density * 0.55, density * 0.55)
    }
    return moving || !!pointer
  }
  function tick() {
    const keep = step()
    frame = keep && visible && !document.hidden ? requestAnimationFrame(tick) : 0
  }
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick)
  }
  const local = (e) => {
    const r = el.getBoundingClientRect()
    const k = r.width / (el.offsetWidth || r.width)
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
  }

  layout()
  step()
  wake()
  document.fonts?.ready.then(() => (layout(), wake())).catch(() => {})
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) wake()
  }).observe(el)
  document.addEventListener('visibilitychange', () => !document.hidden && wake())
  el.addEventListener('pointermove', (e) => {
    pointer = local(e)
    wake()
  })
  el.addEventListener('pointerleave', () => {
    pointer = null
    wake()
  })
  el.addEventListener('pointerdown', (e) => {
    if (reduce) return
    // Clique: todos os pontos são lançados para longe do clique e voltam com a mola.
    const at = local(e)
    for (const p of parts) {
      const dx = p.x - at.x
      const dy = p.y - at.y
      const d = Math.hypot(dx, dy) || 1
      p.vx += (dx / d) * 18
      p.vy += (dy / d) * 18
    }
    wake()
  })
}

document.querySelectorAll('[data-particle-text]').forEach((root) => particleText(root))
`,
  }
}
