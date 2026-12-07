import type { VanillaPort } from '../../types'
import { tone } from './tones'

/**
 * Grade de pontos em HTML, CSS e JavaScript puro (porte de DotGrid.tsx): um canvas de pontos que se afastam do
 * cursor e voltam com mola (rigidez 180, amortecimento 13, como no React), acendendo na cor escolhida; um clique ou
 * toque espalha uma onda. A mola é integrada em subpassos fixos de 1/120 s, e o laço só roda enquanto há movimento,
 * pausando fora da tela e com a aba escondida. Com movimento reduzido, os pontos não se movem: só os mais perto do
 * cursor acendem, e o clique não cria onda.
 */
export const dotGridPort: VanillaPort = (p) => ({
  html: `<div class="dot-grid" data-dot-grid>
  <canvas class="dot-grid__canvas" aria-hidden="true"></canvas>
  <div class="dot-grid__content">
    <p class="dot-grid__title">Grade viva</p>
    <p class="dot-grid__hint">Passe o mouse ou toque para criar ondas</p>
  </div>
</div>`,
  css: `.dot-grid {
  position: relative;
  width: min(420px, 90vw);
  max-width: 100%;
  height: 224px;
  overflow: hidden;
  border: 1px solid #7a7a7a;
  border-radius: 16px;
  background: #212121;
  touch-action: pan-y;
  user-select: none;
  font-family: system-ui, sans-serif;
}
.dot-grid__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.dot-grid__content {
  position: relative;
  display: grid;
  place-content: center;
  gap: 4px;
  height: 100%;
  padding: 24px;
  box-sizing: border-box;
  text-align: center;
  pointer-events: none;
}
.dot-grid__title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: #f6f6f0;
}
.dot-grid__hint {
  margin: 0;
  font-size: 14px;
  color: #bdbdb6;
}`,
  js: `// Grade de pontos: os pontos fogem do cursor e voltam com mola; um clique espalha uma onda (canvas, sem biblioteca).
const options = {
  gap: ${Number(p.gap ?? 18)}, // px entre os pontos
  radius: ${Number(p.radius ?? 90)}, // px de alcance do cursor
  strength: ${Number(p.strength ?? 18)}, // px que os pontos mais próximos se afastam
  color: '${tone(p.color)}', // cor do brilho
  base: '#9a9a94', // cor dos pontos parados
  spring: { stiffness: 180, damping: 13 }, // puxa cada ponto de volta (por segundo)
  wave: { speed: 300, band: 20, life: 1 }, // px/s, largura do anel (px) e vida (s)
}

function dotGrid(box, opts = options) {
  const canvas = box.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const STEP = 1 / 120
  let w = 0
  let h = 0
  let count = 0
  // Por ponto: x e y de repouso, x, y, velocidade x, velocidade y.
  let dots = new Float32Array(0)
  let frame = 0
  let last = 0
  let acc = 0
  let visible = true
  const pointer = { x: 0, y: 0, inside: false }
  const waves = []

  const build = () => {
    w = box.clientWidth
    h = box.clientHeight
    const dpr = Math.min(2, devicePixelRatio || 1)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const g = Math.max(6, opts.gap)
    const cols = Math.max(1, Math.floor(w / g))
    const rows = Math.max(1, Math.floor(h / g))
    const ox = (w - (cols - 1) * g) / 2
    const oy = (h - (rows - 1) * g) / 2
    count = cols * rows
    dots = new Float32Array(count * 6)
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 6
        dots[i] = dots[i + 2] = ox + c * g
        dots[i + 1] = dots[i + 3] = oy + r * g
      }
  }

  // Onde o ponto i quer estar: empurrado para fora do círculo do cursor e pelas ondas que passam.
  let tx = 0
  let ty = 0
  const target = (i, now) => {
    tx = dots[i]
    ty = dots[i + 1]
    if (reduce.matches) return
    const R = opts.radius
    const S = opts.strength
    if (pointer.inside) {
      const dx = dots[i] - pointer.x
      const dy = dots[i + 1] - pointer.y
      const d = Math.hypot(dx, dy)
      if (d < R && d > 0.01) {
        const f = 1 - d / R
        tx += (dx / d) * S * f * f
        ty += (dy / d) * S * f * f
      }
    }
    for (const wave of waves) {
      const age = (now - wave.t) / 1000
      const dx = dots[i] - wave.x
      const dy = dots[i + 1] - wave.y
      const d = Math.hypot(dx, dy)
      const k = (d - age * opts.wave.speed) / opts.wave.band
      if (Math.abs(k) < 2.5 && d > 0.01) {
        const push = S * 1.3 * Math.exp(-k * k) * (1 - age / opts.wave.life)
        tx += (dx / d) * push
        ty += (dy / d) * push
      }
    }
  }

  const draw = () => {
    const R = opts.radius
    const still = reduce.matches
    ctx.clearRect(0, 0, w, h)
    ctx.globalAlpha = 0.55
    ctx.fillStyle = opts.base
    ctx.beginPath()
    for (let i = 0; i < count * 6; i += 6) {
      ctx.moveTo(dots[i + 2] + 1.25, dots[i + 3])
      ctx.arc(dots[i + 2], dots[i + 3], 1.25, 0, Math.PI * 2)
    }
    ctx.fill()
    // Os pontos que se moveram (ou, com movimento reduzido, os perto do cursor) acendem e crescem.
    ctx.fillStyle = opts.color
    for (let i = 0; i < count * 6; i += 6) {
      const moved = Math.hypot(dots[i + 2] - dots[i], dots[i + 3] - dots[i + 1]) / Math.max(1, opts.strength * 0.7)
      const near = still && pointer.inside ? 1 - Math.hypot(dots[i] - pointer.x, dots[i + 1] - pointer.y) / R : 0
      const glow = Math.min(1, Math.max(moved, near))
      if (glow < 0.04) continue
      ctx.globalAlpha = glow
      ctx.beginPath()
      ctx.arc(dots[i + 2], dots[i + 3], 1.25 + glow * 1.6, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  // Um subpasso fixo da mola; devolve se algo ainda se move.
  const step = (dt, now) => {
    while (waves.length && (now - waves[0].t) / 1000 > opts.wave.life) waves.shift()
    const { stiffness, damping } = opts.spring
    let moving = waves.length > 0
    for (let i = 0; i < count * 6; i += 6) {
      target(i, now)
      let vx = dots[i + 4]
      let vy = dots[i + 5]
      vx += ((tx - dots[i + 2]) * stiffness - vx * damping) * dt
      vy += ((ty - dots[i + 3]) * stiffness - vy * damping) * dt
      dots[i + 2] += vx * dt
      dots[i + 3] += vy * dt
      dots[i + 4] = vx
      dots[i + 5] = vy
      if (!moving && (Math.abs(vx) + Math.abs(vy) > 0.5 || Math.abs(tx - dots[i + 2]) + Math.abs(ty - dots[i + 3]) > 0.05)) moving = true
    }
    return moving
  }

  const tick = (now) => {
    acc += last ? Math.min(0.1, (now - last) / 1000) : STEP
    last = now
    let moving = false
    while (acc >= STEP) {
      moving = step(STEP, now) || moving
      acc -= STEP
    }
    draw()
    if (moving && visible && !document.hidden) frame = requestAnimationFrame(tick)
    else {
      frame = 0
      last = 0
      acc = 0
    }
  }
  const wake = () => {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick)
  }

  const local = (e) => {
    const r = box.getBoundingClientRect()
    const scale = r.width / box.offsetWidth || 1
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }
  }
  const leave = () => {
    pointer.inside = false
    wake()
  }
  box.addEventListener('pointermove', (e) => {
    Object.assign(pointer, local(e), { inside: true })
    wake()
  })
  box.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    Object.assign(pointer, local(e), { inside: e.pointerType === 'mouse' })
    if (!reduce.matches) waves.push({ x: pointer.x, y: pointer.y, t: performance.now() })
    wake()
  })
  box.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && leave())
  box.addEventListener('pointerleave', leave)
  box.addEventListener('pointercancel', leave)

  const rebuild = () => {
    build()
    draw()
    wake()
  }
  rebuild()
  new ResizeObserver(rebuild).observe(box)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) wake()
  }).observe(box)
  document.addEventListener('visibilitychange', () => !document.hidden && wake())
  reduce.addEventListener('change', wake)
}

document.querySelectorAll('[data-dot-grid]').forEach((el) => dotGrid(el))
`,
})
