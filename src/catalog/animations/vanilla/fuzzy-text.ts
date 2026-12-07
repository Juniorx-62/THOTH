import type { VanillaPort } from '../../types'

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Texto trêmulo em HTML, CSS e JavaScript puro (porte de FuzzyText.tsx): o texto é desenhado num canvas e rasgado
 * em faixas de um pixel que escorregam para os lados ao acaso, como um sinal fraco; o tremor cresce com o mouse em
 * cima. A cor e a fonte vêm do CSS do próprio canvas. O laço descansa fora da tela e com a aba escondida; com
 * movimento reduzido, o texto é desenhado parado. Leitores de tela recebem o texto de uma cópia escondida.
 */
export const fuzzyTextPort: VanillaPort = (p) => {
  const text = String(p.text ?? 'Sem sinal')
  return {
    html: `<div class="fuzzy-text" data-fuzzy-text>
  <span class="fuzzy-text__sr">${escape(text)}</span>
  <canvas class="fuzzy-text__canvas" aria-hidden="true"></canvas>
</div>`,
    css: `.fuzzy-text {
  display: grid;
  place-items: center;
  max-width: 100%;
}
.fuzzy-text__canvas {
  max-width: 100%;
  font: 600 36px system-ui, sans-serif;
  letter-spacing: -0.025em;
  color: #f6f6f0;
}
.fuzzy-text__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}`,
    js: `// Texto trêmulo: faixas de um pixel do texto escorregam para os lados num canvas (sem biblioteca).
const options = {
  text: ${JSON.stringify(text)},
  base: ${Number(p.base ?? 0.2)}, // tremor parado, de 0 a 1
  hover: ${Number(p.hover ?? 0.6)}, // tremor com o mouse em cima, de 0 a 1
  range: ${Number(p.range ?? 24)}, // px do maior deslocamento de uma faixa
}

function fuzzyText(root, opts = options) {
  const el = root.querySelector('canvas')
  const ctx = el.getContext('2d')
  const off = document.createElement('canvas')
  const octx = off.getContext('2d')
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  let hovered = false
  let visible = true
  let frame = 0

  // Desenha o texto uma vez num canvas fora da tela, na fonte e na cor do CSS.
  function layout() {
    const cs = getComputedStyle(el)
    const font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily
    octx.font = font
    const pad = opts.range + 4
    const w = Math.ceil(octx.measureText(opts.text).width + pad * 2)
    const h = Math.ceil(parseFloat(cs.fontSize) * 1.3)
    off.width = w * dpr
    off.height = h * dpr
    octx.scale(dpr, dpr)
    octx.font = font
    octx.fillStyle = cs.color
    octx.textBaseline = 'middle'
    octx.fillText(opts.text, pad, h / 2)
    el.width = w * dpr
    el.height = h * dpr
    el.style.width = w + 'px'
    el.style.height = h + 'px'
  }
  // Copia o texto faixa a faixa, cada uma deslocada ao acaso.
  function draw() {
    ctx.clearRect(0, 0, el.width, el.height)
    const level = reduce() ? 0 : hovered ? opts.hover : opts.base
    for (let y = 0; y < off.height; y += dpr) {
      const dx = (Math.random() - 0.5) * 2 * opts.range * level * dpr
      ctx.drawImage(off, 0, y, off.width, dpr, dx, y, off.width, dpr)
    }
  }
  function tick() {
    draw()
    frame = !reduce() && visible && !document.hidden ? requestAnimationFrame(tick) : 0
  }
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick)
  }

  layout()
  draw()
  wake()
  document.fonts?.ready.then(() => (layout(), draw())).catch(() => {})
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) wake()
  }).observe(el)
  document.addEventListener('visibilitychange', () => !document.hidden && wake())
  el.addEventListener('pointerenter', () => (hovered = true))
  el.addEventListener('pointerleave', () => (hovered = false))
}

document.querySelectorAll('[data-fuzzy-text]').forEach((root) => fuzzyText(root))
`,
  }
}
