import type { VanillaPort } from '../../types'

/**
 * Grade cintilante em HTML, CSS e JavaScript puro (porte de FlickeringGrid.tsx): um canvas de quadradinhos que
 * mudam de opacidade ao acaso, uma textura viva para o fundo de telas de entrada. Os quadrados usam a cor do texto
 * do canvas (color no CSS), então seguem o tema. O laço para fora da tela, em abas escondidas e com movimento
 * reduzido (um quadro parado).
 */
export const flickeringGridPort: VanillaPort = (p) => ({
  html: `<div class="flicker" data-flicker>
  <canvas aria-hidden="true"></canvas>
  <span class="flicker__text">Entre na Northwind</span>
</div>`,
  css: `.flicker {
  position: relative;
  box-sizing: border-box;
  width: min(460px, 90vw);
  max-width: 100%;
  height: 224px;
  overflow: hidden;
  border: 1px solid #7a7a7a;
  border-radius: 16px;
  background: #171717;
  font-family: system-ui, sans-serif;
}
.flicker canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  color: #fff21a;
  -webkit-mask-image: radial-gradient(ellipse at center, #000 40%, transparent 80%);
  mask-image: radial-gradient(ellipse at center, #000 40%, transparent 80%);
}
.flicker__text {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 24px;
  line-height: 30px;
  font-weight: 600;
  letter-spacing: -0.018em;
  color: #f6f6f0;
}`,
  js: `// Grade cintilante: quadradinhos que mudam de opacidade ao acaso num canvas (sem biblioteca).
const options = {
  square: ${Number(p.square ?? 4)}, // px do lado de cada quadrado
  gap: ${Number(p.gap ?? 6)}, // px entre os quadrados
  chance: ${Number(p.chance ?? 0.3)}, // frequência da cintilação, de 0 (rara) a 1 (o tempo todo)
  maxAlpha: 0.3, // opacidade máxima de um quadrado
}

function flickeringGrid(root, opts = options) {
  const canvas = root.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  let w = 0
  let h = 0
  let cols = 0
  let alpha = new Float32Array(0)
  let frame = 0
  let last = 0
  let visible = true
  const step = opts.square + opts.gap

  function build() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    cols = Math.ceil(w / step)
    const rows = Math.ceil(h / step)
    alpha = Float32Array.from({ length: cols * rows }, () => Math.random() * opts.maxAlpha)
  }
  function draw() {
    ctx.clearRect(0, 0, w, h)
    // Lida a cada quadro: trocar o tema repinta os quadrados na cor nova.
    ctx.fillStyle = getComputedStyle(canvas).color
    for (let i = 0; i < alpha.length; i++) {
      ctx.globalAlpha = alpha[i]
      ctx.fillRect((i % cols) * step, Math.floor(i / cols) * step, opts.square, opts.square)
    }
    ctx.globalAlpha = 1
  }
  function tick(now) {
    frame = 0
    if (reduce() || !visible || document.hidden) return
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    const odds = opts.chance * dt * 10
    for (let i = 0; i < alpha.length; i++) if (Math.random() < odds) alpha[i] = Math.random() * opts.maxAlpha
    draw()
    frame = requestAnimationFrame(tick)
  }
  function wake() {
    if (frame || reduce() || !visible || document.hidden) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  build()
  draw()
  wake()
  new ResizeObserver(() => {
    build()
    draw()
  }).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    wake()
  }).observe(canvas)
  document.addEventListener('visibilitychange', wake)
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', wake)
}

document.querySelectorAll('[data-flicker]').forEach((root) => flickeringGrid(root))
`,
})
