import type { VanillaPort } from '../../types'

const TAGS = [
  'Tipografia', 'Cores', 'Grid', 'Movimento', 'Acessibilidade', 'Tokens', 'Ícones', 'Formulários',
  'Gráficos', 'Tema escuro', 'Componentes', 'Layouts', 'Contraste', 'Espaçamento', 'Sombras', 'Foco',
  'Teclado', 'Toque', 'Bordas', 'Estados', 'Microtexto', 'Imagens', 'Tabelas', 'Navegação',
]
const CHOSEN = ['Movimento', 'Acessibilidade']

/**
 * Esfera de etiquetas em HTML, CSS e JavaScript puro (porte de TagSphere.tsx): etiquetas numa esfera que gira na
 * direção do mouse, mais rápido quanto mais longe do centro, e quase para sobre uma etiqueta para facilitar o
 * clique. Arraste para rolar a esfera. Cada etiqueta liga e desliga, e o foco do teclado gira a esfera até ela ficar
 * de frente. O laço só roda enquanto algo se move e para fora da tela; com movimento reduzido, a esfera não gira
 * sozinha e o foco traz a etiqueta para a frente sem percurso.
 */
export const tagSpherePort: VanillaPort = (p) => {
  const count = Math.max(1, Math.min(TAGS.length, Math.round(Number(p.count ?? 16))))
  const tags = TAGS.slice(0, count)
  return {
    html: `<div class="tag-sphere" role="group" aria-label="Temas de interesse" data-tag-sphere>
${tags.map((tag) => `  <button type="button" class="tag-sphere__tag" aria-pressed="${CHOSEN.includes(tag)}">${tag}</button>`).join('\n')}
</div>`,
    css: `.tag-sphere {
  position: relative;
  touch-action: pan-y;
  user-select: none;
  font-family: system-ui, sans-serif;
}
.tag-sphere__tag {
  position: absolute;
  top: 50%;
  left: 50%;
  padding: 4px 10px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  color: #f6f6f0;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  will-change: transform;
  transition: background-color 150ms, border-color 150ms, color 150ms;
}
.tag-sphere__tag:hover {
  border-color: #7a7a7a;
  background: #2a2a2a;
}
.tag-sphere__tag[aria-pressed='true'] {
  border-color: #fff21a;
  background: #fff21a;
  color: #171717;
  box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.5);
}
.tag-sphere__tag:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .tag-sphere__tag {
    transition: none;
  }
}`,
    js: `// Esfera de etiquetas: etiquetas numa esfera que gira na direção do mouse (sem biblioteca).
const options = {
  radius: ${Number(p.radius ?? 100)}, // raio da esfera, em px
  speed: ${Number(p.speed ?? 1)}, // velocidade do giro: 1 é a padrão
}

/** Pontos espalhados por igual numa esfera de raio 1 (rede de Fibonacci). */
function spherePoints(n) {
  const golden = Math.PI * (3 - Math.sqrt(5))
  return Array.from({ length: n }, (_, i) => {
    const y = n === 1 ? 0 : 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    return [Math.cos(golden * i) * r, y, Math.sin(golden * i) * r]
  })
}
/** A matriz m (3 × 3, linha a linha) girada ax em volta do eixo x da tela e ay em volta do y (radianos). */
function rotate(m, ax, ay) {
  const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay)
  const r = [cy, 0, sy, sx * sy, cx, -sx * cy, -cx * sy, sx, cx * cy]
  const out = new Array(9)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) out[i * 3 + j] = r[i * 3] * m[j] + r[i * 3 + 1] * m[3 + j] + r[i * 3 + 2] * m[6 + j]
  return out
}

function tagSphere(box, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches // não gira sozinha
  const items = [...box.querySelectorAll('.tag-sphere__tag')]
  const points = spherePoints(items.length)
  const R = opts.radius
  box.style.width = R * 2 + 72 + 'px'
  box.style.height = R * 2 + 40 + 'px'
  let matrix = rotate([1, 0, 0, 0, 1, 0, 0, 0, 1], -0.35, 0.5)
  const s = { pointer: null, press: null, vx: 0, vy: 0, focus: -1, visible: true, frame: 0, last: 0 }

  /** Onde a etiqueta i fica: posição, tamanho e transparência pela profundidade. */
  function place(i) {
    const m = matrix
    const [x, y, z] = points[i]
    const qx = (m[0] * x + m[1] * y + m[2] * z) * R
    const qy = (m[3] * x + m[4] * y + m[5] * z) * R
    const qz = (m[6] * x + m[7] * y + m[8] * z) * R
    const depth = (qz + R) / (2 * R) // 0 atrás, 1 na frente
    return { qx, qy, qz, depth }
  }
  function paint() {
    items.forEach((el, i) => {
      const p = place(i)
      el.style.transform = 'translate(-50%, -50%) translate3d(' + p.qx.toFixed(1) + 'px, ' + p.qy.toFixed(1) + 'px, 0) scale(' + (0.6 + 0.5 * p.depth).toFixed(3) + ')'
      el.style.opacity = (0.14 + 0.86 * p.depth * p.depth).toFixed(3)
      el.style.zIndex = String(Math.round(p.depth * 100))
      // As de trás ficam apagadas: o clique vai para as da frente.
      el.style.pointerEvents = p.depth < 0.32 ? 'none' : ''
    })
  }
  /** Avança a esfera dt segundos; diz se ela ainda se move. */
  function step(dt) {
    if (s.focus >= 0) {
      // Leva a etiqueta com foco para a frente, mais devagar ao chegar.
      const p = place(s.focus)
      s.vy = (-p.qx / R) * 5
      s.vx = (p.qy / R) * 5
      if (Math.abs(p.qx) < 0.5 && Math.abs(p.qy) < 0.5 && p.qz > 0) {
        s.focus = -1
        s.vx = 0
        s.vy = 0
      }
    } else if (s.pointer && !reduce) {
      // Gira na direção do mouse (rad/s), mas quase para sobre uma etiqueta para ela poder ser clicada.
      const ease = 1 - Math.exp(-dt * 5)
      const gain = s.pointer.overTag ? 0.08 : 1.4 * opts.speed
      s.vy += (s.pointer.x * gain - s.vy) * ease
      s.vx += (-s.pointer.y * gain - s.vx) * ease
    } else {
      // Solta: o giro vai sumindo.
      const fade = Math.exp(-dt * 2.2)
      s.vx *= fade
      s.vy *= fade
    }
    matrix = rotate(matrix, s.vx * dt, s.vy * dt)
    return s.focus >= 0 || (s.pointer !== null && !reduce) || Math.abs(s.vx) + Math.abs(s.vy) > 0.004
  }
  function tick(now) {
    const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 1 / 60
    s.last = now
    const moving = s.press && s.press.dragging ? true : step(dt)
    paint()
    if (moving && s.visible && !document.hidden) s.frame = requestAnimationFrame(tick)
    else {
      s.frame = 0
      s.last = 0
    }
  }
  const wake = () => {
    if (!s.frame && s.visible && !document.hidden) s.frame = requestAnimationFrame(tick)
  }

  new IntersectionObserver(([entry]) => {
    s.visible = entry.isIntersecting
    if (s.visible) wake()
  }).observe(box)
  document.addEventListener('visibilitychange', () => !document.hidden && wake())

  box.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    s.press = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dragging: false }
  })
  box.addEventListener('pointermove', (e) => {
    const press = s.press
    if (press && press.id === e.pointerId) {
      const scale = box.getBoundingClientRect().width / box.offsetWidth || 1
      const dx = (e.clientX - press.x) / scale
      const dy = (e.clientY - press.y) / scale
      if (!press.dragging) {
        if (Math.hypot(dx, dy) < 5) return
        // Só captura quando vira arraste, para um clique simples ainda chegar na etiqueta.
        press.dragging = true
        box.setPointerCapture(e.pointerId)
        s.focus = -1
      }
      // Arraste: a esfera rola sob o ponteiro como uma bola.
      const dt = Math.max(0.008, (e.timeStamp - press.t) / 1000)
      const ax = -dy / R
      const ay = dx / R
      matrix = rotate(matrix, ax, ay)
      s.vx = ax / dt
      s.vy = ay / dt
      s.press = { ...press, x: e.clientX, y: e.clientY, t: e.timeStamp }
      paint()
      return
    }
    if (e.pointerType === 'mouse') {
      const r = box.getBoundingClientRect()
      s.pointer = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1, overTag: e.target.closest('button') !== null }
      s.focus = -1
      wake()
    }
  })
  const release = (e) => {
    const press = s.press
    if (!press || press.id !== e.pointerId) return
    s.press = null
    if (!press.dragging) return
    // Um arremesso continua girando; soltar depois de parar (ou com movimento reduzido) para.
    if (reduce || e.timeStamp - press.t > 80) {
      s.vx = 0
      s.vy = 0
    }
    wake()
  }
  box.addEventListener('pointerup', release)
  box.addEventListener('pointercancel', release)
  box.addEventListener('pointerleave', () => {
    s.pointer = null
    wake()
  })
  items.forEach((el, i) => {
    el.addEventListener('click', () => el.setAttribute('aria-pressed', String(el.getAttribute('aria-pressed') !== 'true')))
    el.addEventListener('focus', () => {
      if (!el.matches(':focus-visible')) return
      s.focus = i
      if (!reduce) return wake()
      // Movimento reduzido: sem giro visível, a etiqueta simplesmente vem para a frente.
      for (let k = 0; k < 600 && s.focus >= 0; k++) step(1 / 60)
      paint()
    })
  })
  paint()
}

document.querySelectorAll('[data-tag-sphere]').forEach((box) => tagSphere(box))
`,
  }
}
