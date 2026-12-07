import type { VanillaPort } from '../../types'

/**
 * Cartão de pixels em HTML, CSS e JavaScript puro (porte de PixelCard.tsx): o cartão se enche de pixels
 * cintilantes, a partir do centro, quando o mouse ou o foco do teclado chega, e se esvazia ao sair. Os pixels
 * são desenhados num canvas atrás do texto, na cor de destaque, e o quadro a quadro só roda enquanto algum pixel
 * muda. O cartão continua um bloco de conteúdo comum, focável. Com movimento reduzido, os pixels aparecem já no
 * tamanho final e ficam parados.
 */
export const pixelCardPort: VanillaPort = (p) => ({
  html: `<div class="pixel-card" tabindex="0" data-pixel-card>
  <canvas class="pixel-card__canvas" aria-hidden="true"></canvas>
  <div class="pixel-card__content">
    <p class="pixel-card__title">Pixel por pixel</p>
    <p class="pixel-card__text">Passe o mouse ou foque o cartão.</p>
  </div>
</div>`,
  css: `.pixel-card {
  position: relative;
  isolation: isolate;
  display: grid;
  place-items: center;
  width: 320px;
  max-width: 100%;
  min-height: 176px;
  box-sizing: border-box;
  padding: 24px;
  overflow: hidden;
  border: 1px solid #7a7a7a;
  border-radius: 24px;
  background: #2a2a2a;
  text-align: center;
  font-family: system-ui, sans-serif;
}
.pixel-card:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 4px;
}
.pixel-card__canvas {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  /* A cor dos pixels: o canvas lê a cor do próprio elemento. */
  color: #fff21a;
}
.pixel-card__content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.pixel-card__title {
  margin: 0;
  color: #f6f6f0;
  font-size: 18px;
  line-height: 26px;
  font-weight: 600;
}
.pixel-card__text {
  margin: 4px 0 0;
  color: #bdbdb6;
  font-size: 14px;
  line-height: 20px;
}`,
  js: `// Cartão de pixels: pixels crescem do centro para as bordas ao passar o mouse ou focar (canvas, sem biblioteca).
const options = {
  gap: ${Number(p.gap ?? 8)}, // px de cada pixel com o espaço em volta
  speed: ${Number(p.speed ?? 1)}, // velocidade com que os pixels crescem e somem
}

function pixelCard(card, opts = options) {
  const canvas = card.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  let w = 0
  let h = 0
  let px = []
  let frame = 0
  let last = 0
  let on = false

  // Uma grade de pixels; cada um espera mais quanto mais longe do centro, com um pouco de acaso.
  const build = () => {
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const g = opts.gap
    px = []
    for (let x = 0; x < w; x += g)
      for (let y = 0; y < h; y += g)
        px.push({ x, y, delay: Math.hypot(x - w / 2, y - h / 2) * 0.9 + Math.random() * 120, size: 0, max: (g - 2) * (0.4 + Math.random() * 0.6) })
  }
  const draw = () => {
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = getComputedStyle(canvas).color
    for (const p of px) {
      if (p.size <= 0.1) continue
      ctx.globalAlpha = 0.25 + 0.5 * (p.size / p.max)
      const o = (opts.gap - p.size) / 2
      ctx.fillRect(p.x + o, p.y + o, p.size, p.size)
    }
    ctx.globalAlpha = 1
  }
  const tick = (now) => {
    const dt = Math.min(48, now - (last || now))
    last = now
    let busy = false
    for (const p of px) {
      const target = on ? p.max : 0
      if (on && p.delay > 0) {
        p.delay -= dt * opts.speed
        busy = true
        continue
      }
      if (!on) p.delay = Math.hypot(p.x - w / 2, p.y - h / 2) * 0.9
      if (Math.abs(target - p.size) > 0.05) {
        p.size += (target - p.size) * Math.min(1, 0.012 * dt * opts.speed)
        busy = true
      } else p.size = target
    }
    draw()
    // Para quando nenhum pixel muda, ou com a aba escondida.
    frame = busy && !document.hidden ? requestAnimationFrame(tick) : 0
    if (!frame) last = 0
  }
  const wake = () => {
    // Movimento reduzido: os pixels vão direto ao tamanho final.
    if (reduce.matches) {
      for (const p of px) p.size = on ? p.max : 0
      draw()
    } else if (!frame) frame = requestAnimationFrame(tick)
  }
  const set = (value) => {
    on = value
    wake()
  }

  card.addEventListener('pointerenter', () => set(true))
  card.addEventListener('pointerleave', () => set(false))
  card.addEventListener('focus', () => set(true))
  card.addEventListener('blur', () => set(false))
  build()
  new ResizeObserver(() => {
    build()
    wake()
  }).observe(canvas)
}

document.querySelectorAll('[data-pixel-card]').forEach((card) => pixelCard(card))
`,
})
