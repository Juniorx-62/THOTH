import type { VanillaPort } from '../../types'
import { escapeHtml } from './html-text'

/**
 * Palavras caindo em HTML, CSS e JavaScript puro (porte de FallingWords.tsx): um clique derruba as palavras,
 * que caem, quicam e se empilham no fundo da caixa (caixas com gravidade, quique, paredes e pilha, sem
 * biblioteca de física). Depois dá para pegar uma palavra, arrastar e soltar para jogá-la: ela guarda a
 * velocidade da mão. Outro clique as devolve à frase. As palavras são texto real, movidas por transform.
 * Com movimento reduzido, as palavras vão direto para a pilha e não podem ser jogadas.
 */
export const fallingWordsPort: VanillaPort = (p) => {
  const words = String(p.text ?? 'Às vezes as palavras simplesmente caem da frase').split(/\s+/).filter(Boolean)
  return {
    html: `<div class="falling-words" data-falling-words>
  <div class="falling-words__box">
    <span class="falling-words__floor" aria-hidden="true"></span>
    <p class="falling-words__sentence">
${words.map((w) => `      <span class="falling-words__word">${escapeHtml(w)}</span>`).join('\n')}
    </p>
  </div>
  <div class="falling-words__bar">
    <button type="button" class="falling-words__toggle">Derrubar as palavras</button>
    <span class="falling-words__hint" aria-live="polite">Depois de cair, as palavras podem ser jogadas.</span>
  </div>
</div>`,
    css: `.falling-words {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: min(560px, 100%);
  max-width: 100%;
  font-family: system-ui, sans-serif;
}
.falling-words__box {
  position: relative;
  width: 100%;
  height: 288px;
  overflow: hidden;
  border: 1px solid #2a2a2a;
  border-radius: 16px;
  background: #171717;
}
.falling-words__floor {
  position: absolute;
  inset: auto 0 0;
  height: 64px;
  background: linear-gradient(to top, rgb(230 216 0 / 0.1), transparent);
  pointer-events: none;
}
.falling-words__sentence {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 6px;
  margin: 0;
  padding: 40px 24px 0;
  text-align: center;
  font-size: 24px;
  line-height: 32px;
  font-weight: 600;
  letter-spacing: -0.025em;
  color: #fafafa;
}
.falling-words__word {
  display: inline-block;
  padding: 2px 8px;
  border: 1px solid transparent;
  border-radius: 8px;
  will-change: transform;
  user-select: none;
}
.falling-words.is-throwable .falling-words__word {
  border-color: #404040;
  background: #262626;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.4);
  cursor: grab;
  touch-action: none;
}
.falling-words.is-throwable .falling-words__word:active {
  cursor: grabbing;
}
.falling-words__bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 12px;
}
.falling-words__toggle {
  height: 36px;
  padding: 0 12px;
  border: 1px solid #404040;
  border-radius: 6px;
  background: #262626;
  color: #fafafa;
  font: 500 14px/1 system-ui, sans-serif;
  cursor: pointer;
}
.falling-words__toggle:hover {
  background: #333;
}
.falling-words__toggle:focus-visible {
  outline: 2px solid #e6d800;
  outline-offset: 2px;
}
.falling-words__hint {
  font-size: 12px;
  color: #a3a3a3;
}`,
    js: `// Palavras caindo: física de caixas feita à mão, arrastar e arremessar (sem biblioteca).
const options = {
  gravity: ${Number(p.gravity ?? 1)}, // força da gravidade
  bounce: ${Number(p.bounce ?? 0.4)}, // quanto quica no chão e nas paredes, de 0 a 1
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

function fallingWords(root, opts = options) {
  const box = root.querySelector('.falling-words__box')
  const els = [...root.querySelectorAll('.falling-words__word')]
  const toggle = root.querySelector('.falling-words__toggle')
  const hint = root.querySelector('.falling-words__hint')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let fallen = false
  let bodies = []
  let held = null
  let frame = 0
  let frames = 0

  // O ponteiro em pixels da própria caixa (desfaz uma escala aplicada por fora).
  const point = (e) => {
    const r = box.getBoundingClientRect()
    const k = r.width / (box.offsetWidth || r.width)
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
  }
  const write = (b, i) => {
    els[i].style.transform = 'translate(' + (b.x - b.hx).toFixed(1) + 'px, ' + (b.y - b.hy).toFixed(1) + 'px) rotate(' + b.rot.toFixed(1) + 'deg)'
  }
  const step = () => {
    const W = box.clientWidth
    const H = box.clientHeight
    const { gravity, bounce } = opts
    let moving = false
    for (const b of bodies) {
      if (b.grab) continue
      b.vy += 0.6 * gravity
      b.x += b.vx
      b.y += b.vy
      b.vx *= 0.995
      if (b.x < 0) (b.x = 0), (b.vx = -b.vx * bounce)
      if (b.x + b.w > W) (b.x = W - b.w), (b.vx = -b.vx * bounce)
      if (b.y < 0) (b.y = 0), (b.vy = Math.abs(b.vy) * bounce)
      if (b.y + b.h >= H) {
        b.y = H - b.h
        b.vy = Math.abs(b.vy) > 1.2 ? -b.vy * bounce : 0
        b.vx *= 0.82
        b.rot *= 0.8
      } else b.rot += b.vx * 0.9 + b.spin * 0.05
    }
    // Pilha: caixas sobrepostas se afastam (a de cima apoia na de baixo). A palavra segura atravessa.
    for (let pass = 0; pass < 3; pass++)
      for (let i = 0; i < bodies.length; i++)
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i]
          const c = bodies[j]
          if (a.grab || c.grab) continue
          const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x)
          const oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y)
          if (ox <= 0 || oy <= 0) continue
          const [top, low] = a.y < c.y ? [a, c] : [c, a]
          if (oy < ox) {
            top.y = low.y - top.h
            if (top.vy > 0) top.vy = -top.vy * bounce * 0.5
          } else {
            const dir = top.x < low.x ? -1 : 1
            top.x += dir * ox * 0.5
            low.x -= dir * ox * 0.5
          }
        }
    bodies.forEach((b, i) => {
      if (b.grab || Math.abs(b.vx) + Math.abs(b.vy) > 0.15 || Math.abs(b.rot) > 0.4) moving = true
      write(b, i)
    })
    return moving
  }
  const tick = () => {
    frames++
    frame = step() && frames < 2400 ? requestAnimationFrame(tick) : 0
  }
  // Soltar uma palavra acorda o laço depois que ele parou.
  const wake = () => {
    frames = 0
    if (!frame) frame = requestAnimationFrame(tick)
  }

  const drop = () => {
    held = null
    els.forEach((el) => (el.style.transition = 'none'))
    bodies = els.map((el, i) => {
      const hx = el.offsetLeft
      const hy = el.offsetTop
      return { x: hx, y: hy, vx: ((i * 37) % 7) - 3, vy: -2 - (i % 3), w: el.offsetWidth, h: el.offsetHeight, hx, hy, rot: 0, spin: ((i * 53) % 11) - 5, grab: false }
    })
    if (reduce.matches) {
      // Direto para a pilha, sem animar.
      for (let n = 0; n < 400 && step(); n++);
      return
    }
    frames = 0
    frame = requestAnimationFrame(tick)
  }
  const restore = () => {
    cancelAnimationFrame(frame)
    frame = 0
    held = null
    bodies = []
    els.forEach((el) => {
      el.style.transition = reduce.matches ? 'none' : 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)'
      el.style.transform = ''
    })
  }
  const render = () => {
    const throwable = fallen && !reduce.matches
    root.classList.toggle('is-throwable', throwable)
    toggle.textContent = fallen ? 'Recolocar as palavras' : 'Derrubar as palavras'
    hint.textContent = throwable ? 'Arraste uma palavra e solte para jogá-la.' : 'Depois de cair, as palavras podem ser jogadas.'
  }
  toggle.addEventListener('click', () => {
    fallen = !fallen
    render()
    fallen ? drop() : restore()
  })

  els.forEach((el, i) => {
    el.addEventListener('pointerdown', (e) => {
      const b = bodies[i]
      if (!fallen || reduce.matches || !b) return
      el.setPointerCapture(e.pointerId)
      const p = point(e)
      held = { i, dx: p.x - b.x, dy: p.y - b.y, lx: p.x, ly: p.y, lt: performance.now(), vx: 0, vy: 0 }
      b.grab = true
      b.vx = 0
      b.vy = 0
      wake()
    })
    el.addEventListener('pointermove', (e) => {
      const b = bodies[i]
      if (!held || held.i !== i || !b) return
      const p = point(e)
      const now = performance.now()
      const dt = Math.max(8, now - held.lt)
      // Velocidade da mão, em px por quadro, suavizada nos últimos movimentos.
      held.vx = held.vx * 0.5 + ((p.x - held.lx) / dt) * 16 * 0.5
      held.vy = held.vy * 0.5 + ((p.y - held.ly) / dt) * 16 * 0.5
      held.lx = p.x
      held.ly = p.y
      held.lt = now
      b.x = clamp(p.x - held.dx, 0, box.clientWidth - b.w)
      b.y = clamp(p.y - held.dy, 0, box.clientHeight - b.h)
    })
    const release = () => {
      const b = bodies[i]
      if (!held || held.i !== i || !b) return
      // Uma mão que parou antes de soltar não arremessa.
      const stale = performance.now() - held.lt > 90
      b.grab = false
      b.vx = stale ? 0 : clamp(held.vx, -42, 42)
      b.vy = stale ? 0 : clamp(held.vy, -42, 42)
      b.spin = clamp(b.vx, -8, 8)
      held = null
      wake()
    }
    el.addEventListener('pointerup', release)
    el.addEventListener('pointercancel', release)
  })
}

document.querySelectorAll('[data-falling-words]').forEach((root) => fallingWords(root))
`,
  }
}
