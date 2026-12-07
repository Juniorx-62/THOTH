import type { VanillaPort } from '../../types'
import { escapeHtml, srOnlyCss } from './html-text'

const SIZE = 176

/**
 * Texto circular em HTML, CSS e JavaScript puro (porte de CircularText.tsx): as letras ficam em volta de um
 * círculo que gira sozinho; com o mouse em cima ele acelera, desacelera ou para, sempre entrando no novo ritmo
 * aos poucos, e dá para girar com a mão (ele embala e volta ao ritmo). O laço descansa fora da tela e com a aba
 * escondida. Com movimento reduzido, o círculo fica parado, mas ainda gira com a mão (sem embalar).
 */
export const circularTextPort: VanillaPort = (p) => {
  const text = String(p.text ?? 'role para descobrir • role para descobrir • ')
  const letters = [...text]
  const step = 360 / Math.max(1, letters.length)
  return {
    html: `<div class="circular-text" data-circular-text>
  <span class="circular-text__sr">${escapeHtml(text)}</span>
  <div class="circular-text__ring" aria-hidden="true">
${letters.map((ch, i) => `    <span style="transform: translateX(-50%) rotate(${(step * i).toFixed(3)}deg)">${escapeHtml(ch)}</span>`).join('\n')}
  </div>
  <div class="circular-text__center">
    <span class="circular-text__badge">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 4v16M6 14l6 6 6-6" />
      </svg>
    </span>
  </div>
</div>`,
    css: `.circular-text {
  position: relative;
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: ${SIZE}px;
  height: ${SIZE}px;
  color: #fafafa;
  font-family: system-ui, sans-serif;
  user-select: none;
}
${srOnlyCss('.circular-text__sr')}
.circular-text__ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  will-change: transform;
}
.circular-text__ring.is-draggable {
  cursor: grab;
  touch-action: none;
}
.circular-text__ring.is-draggable:active {
  cursor: grabbing;
}
.circular-text__ring span {
  position: absolute;
  top: 0;
  left: 50%;
  height: ${SIZE / 2}px;
  transform-origin: 50% 100%;
  font-size: 14px;
  line-height: 1;
  font-weight: 600;
  letter-spacing: 0.025em;
  text-transform: uppercase;
  white-space: pre;
}
.circular-text__center {
  position: relative;
}
.circular-text__badge {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #e6d800;
  color: #171717;
}
.circular-text__badge svg {
  width: 24px;
  height: 24px;
}`,
    js: `// Texto circular: um laço de quadros gira o anel; o mouse muda o ritmo e a mão gira o anel (sem biblioteca).
const options = {
  lap: ${Number(p.lap ?? 16)}, // segundos por volta
  direction: '${p.direction === 'counterclockwise' ? 'counterclockwise' : 'clockwise'}', // 'clockwise' ou 'counterclockwise'
  onHover: '${['speed-up', 'slow-down', 'pause', 'none'].includes(String(p.onHover)) ? p.onHover : 'speed-up'}', // 'speed-up', 'slow-down', 'pause' ou 'none'
  draggable: ${p.draggable === undefined ? true : Boolean(p.draggable)}, // girar com a mão
}

// Quanto o ritmo muda com o mouse em cima, em múltiplos do ritmo normal.
const HOVER_PACE = { 'speed-up': 4, 'slow-down': 0.25, pause: 0, none: 1 }

function circularText(root, opts = options) {
  const ring = root.querySelector('.circular-text__ring')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const s = { angle: 0, speed: 0, hover: false, drag: null, frame: 0, last: 0, visible: true }
  ring.classList.toggle('is-draggable', opts.draggable)

  // Ritmo de cruzeiro em graus por segundo (zero com movimento reduzido).
  const cruise = () => {
    if (reduce.matches) return 0
    const pace = (360 / Math.max(1, opts.lap)) * (opts.direction === 'counterclockwise' ? -1 : 1)
    return s.hover ? pace * HOVER_PACE[opts.onHover] : pace
  }
  const write = () => {
    ring.style.transform = 'rotate(' + s.angle.toFixed(2) + 'deg)'
  }
  const tick = (now) => {
    const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 1 / 60
    s.last = now
    const target = cruise()
    if (!s.drag) {
      // Entra no novo ritmo aos poucos.
      s.speed += (target - s.speed) * (1 - Math.exp(-dt * 2.5))
      s.angle = (s.angle + s.speed * dt) % 360
      write()
    }
    const moving = !!s.drag || Math.abs(s.speed) > 0.01 || Math.abs(target) > 0.01
    if (moving && s.visible && !document.hidden) s.frame = requestAnimationFrame(tick)
    else {
      s.frame = 0
      s.last = 0
    }
  }
  const wake = () => {
    if (!s.frame && s.visible && !document.hidden) s.frame = requestAnimationFrame(tick)
  }

  // Fora da tela ou com a aba escondida, o laço descansa.
  new IntersectionObserver(([entry]) => {
    s.visible = entry.isIntersecting
    if (s.visible) wake()
  }).observe(ring)
  document.addEventListener('visibilitychange', () => !document.hidden && wake())
  reduce.addEventListener('change', wake)

  // Ângulo do ponteiro em volta do centro do anel, em graus.
  const pointerAngle = (e) => {
    const r = ring.getBoundingClientRect()
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI
  }
  ring.addEventListener('pointerdown', (e) => {
    if (!opts.draggable) return
    ring.setPointerCapture(e.pointerId)
    s.drag = { pointer: e.pointerId, from: pointerAngle(e), at: performance.now() }
    s.speed = 0
    wake()
  })
  ring.addEventListener('pointermove', (e) => {
    if (!s.drag || s.drag.pointer !== e.pointerId) return
    const angle = pointerAngle(e)
    // O caminho mais curto, para não pular ao cruzar ±180°.
    const delta = ((angle - s.drag.from + 540) % 360) - 180
    const now = performance.now()
    const dt = Math.max(0.001, (now - s.drag.at) / 1000)
    s.angle += delta
    // Movimento reduzido: o anel segue a mão, mas não embala depois.
    s.speed = reduce.matches ? 0 : s.speed * 0.6 + (delta / dt) * 0.4
    s.drag = { pointer: e.pointerId, from: angle, at: now }
    write()
  })
  const release = (e) => {
    if (!s.drag || s.drag.pointer !== e.pointerId) return
    s.drag = null
    // Um arremesso fica em poucas voltas por segundo.
    s.speed = Math.max(-1440, Math.min(1440, s.speed))
    wake()
  }
  ring.addEventListener('pointerup', release)
  ring.addEventListener('pointercancel', release)
  const hover = (on) => (e) => {
    if (e.pointerType !== 'mouse') return
    s.hover = on
    wake()
  }
  root.addEventListener('pointerenter', hover(true))
  root.addEventListener('pointerleave', hover(false))
  wake()
}

document.querySelectorAll('[data-circular-text]').forEach((root) => circularText(root))
`,
  }
}
