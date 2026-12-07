import type { VanillaPort } from '../../types'

/**
 * Lupa em HTML, CSS e JavaScript puro (porte de MagnifierLens.tsx): uma lente amplia a foto sob o ponteiro.
 * Mouse: basta passar. Toque: um toque abre a lupa onde tocou, arrastar a move e outro toque fecha (com ela
 * fechada, deslizar continua rolando a página). Teclado: foque a foto e mova a lupa com as setas; Esc fecha. A lente
 * aparece e cresce com duas molas (rigidez 380, amortecimento 30 e 26, como no React), num laço de quadros que só
 * roda enquanto elas se movem. Com movimento reduzido, a lente já nasce do tamanho final e só a opacidade muda.
 */
export const magnifierLensPort: VanillaPort = (p) => {
  const zoom = Number(p.zoom ?? 2.5)
  const size = Number(p.size ?? 120)
  const shape = p.shape === 'square' ? 'square' : 'circle'
  return {
    html: `<div class="magnifier-lens" data-shape="${shape}">
  <div class="magnifier-lens__frame" role="group" tabindex="0" aria-label="Foto com lupa. Use as setas para mover a lupa e Esc para fechar." data-magnifier-lens>
    <img src="/kit/assets/fotos/baloes.jpg" alt="Balões coloridos sobre os vales da Capadócia ao amanhecer" draggable="false" decoding="async">
    <div class="magnifier-lens__glass" aria-hidden="true" style="width: ${size}px; height: ${size}px; background-image: url('/kit/assets/fotos/baloes.jpg')"><span></span></div>
  </div>
  <p class="magnifier-lens__hint">
    <span class="magnifier-lens__hint--mouse">Passe o mouse na foto para ver os detalhes</span>
    <span class="magnifier-lens__hint--touch">Toque na foto para abrir a lupa e arraste</span>
  </p>
</div>`,
    css: `.magnifier-lens {
  width: min(300px, 90vw);
  max-width: 100%;
  font-family: system-ui, sans-serif;
}
.magnifier-lens__frame {
  position: relative;
  aspect-ratio: 3 / 2;
  width: 100%;
  border-radius: 16px;
  background: #2a2a2a;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.3), 0 0 0 1px rgb(0 0 0 / 0.1);
  outline: none;
  user-select: none;
  touch-action: pan-y;
  cursor: zoom-in;
}
.magnifier-lens__frame[data-pinned] { touch-action: none; }
.magnifier-lens__frame[data-open] { cursor: none; }
.magnifier-lens__frame:focus-visible { box-shadow: 0 0 0 2px #fff21a; }
.magnifier-lens__frame img {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  object-fit: cover;
}
.magnifier-lens__glass {
  position: absolute;
  top: 0;
  left: 0;
  background-color: #2a2a2a;
  background-repeat: no-repeat;
  box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.3), 0 0 0 2px rgb(255 255 255 / 0.85);
  opacity: 0;
  pointer-events: none;
}
.magnifier-lens__glass,
.magnifier-lens__glass span { border-radius: 50%; }
.magnifier-lens[data-shape='square'] .magnifier-lens__glass,
.magnifier-lens[data-shape='square'] .magnifier-lens__glass span { border-radius: 16px; }
/* Vidro: um brilho suave no canto de cima. */
.magnifier-lens__glass span {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom right, rgb(255 255 255 / 0.25), transparent 50%);
}
.magnifier-lens__hint {
  margin: 8px 0 0;
  font-size: 12px;
  text-align: center;
  color: #bdbdb6;
}
.magnifier-lens__hint--touch { display: none; }
@media (pointer: coarse) {
  .magnifier-lens__hint--mouse { display: none; }
  .magnifier-lens__hint--touch { display: inline; }
}`,
    js: `// Lupa: uma lente que segue o ponteiro e amplia a foto naquele ponto (sem biblioteca).
const options = {
  zoom: ${zoom}, // ampliação (2.5 = 250%)
  size: ${size}, // px do diâmetro da lente
  shape: '${shape}', // 'circle' ou 'square'
}

function magnifierLens(frame, opts = options) {
  const glass = frame.querySelector('.magnifier-lens__glass')
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  frame.parentElement.dataset.shape = opts.shape
  glass.style.width = glass.style.height = opts.size + 'px'
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
  const spot = { x: 0.5, y: 0.5 } // centro da lente, de 0 a 1 sobre a foto
  const pos = { x: 0, y: 0 }
  let open = false
  let pinned = false // no toque, a lente fica aberta entre um toque e outro
  let touch = null

  // Duas molas: opacidade (380/30) e escala (380/26).
  const springs = { shown: [380, 30], scale: [380, 26] }
  const now = { shown: 0, scale: reduce() ? 1 : 0.6 }
  const vel = { shown: 0, scale: 0 }
  const goal = { shown: 0, scale: now.scale }
  let raf = 0
  let last = 0
  const paint = () => {
    glass.style.opacity = now.shown.toFixed(3)
    glass.style.transform = 'translate(' + pos.x + 'px, ' + pos.y + 'px) scale(' + now.scale.toFixed(3) + ')'
  }
  function step(time) {
    const dt = Math.min(0.032, (time - last) / 1000)
    last = time
    let moving = false
    for (const k in now) {
      const [stiffness, damping] = springs[k]
      vel[k] += (-stiffness * (now[k] - goal[k]) - damping * vel[k]) * dt
      now[k] += vel[k] * dt
      if (Math.abs(now[k] - goal[k]) > 0.001 || Math.abs(vel[k]) > 0.01) moving = true
      else {
        now[k] = goal[k]
        vel[k] = 0
      }
    }
    paint()
    raf = moving ? requestAnimationFrame(step) : 0
  }
  function setOpen(next) {
    open = next
    frame.toggleAttribute('data-open', open)
    goal.shown = open ? 1 : 0
    if (reduce()) {
      goal.scale = now.scale = 1 // nada cresce: só a opacidade muda
      vel.scale = 0
    } else goal.scale = open ? 1 : 0.6
    if (!raf) {
      last = performance.now()
      raf = requestAnimationFrame(step)
    }
  }
  // Põe a lente no ponto (frações da foto): só estilos.
  function place(fx, fy) {
    const w = frame.clientWidth
    const h = frame.clientHeight
    spot.x = clamp(fx, 0, 1)
    spot.y = clamp(fy, 0, 1)
    const cx = spot.x * w
    const cy = spot.y * h
    pos.x = cx - opts.size / 2
    pos.y = cy - opts.size / 2
    glass.style.backgroundSize = w * opts.zoom + 'px ' + h * opts.zoom + 'px'
    glass.style.backgroundPosition = opts.size / 2 - cx * opts.zoom + 'px ' + (opts.size / 2 - cy * opts.zoom) + 'px'
    paint()
  }
  const fromEvent = (e) => {
    const r = frame.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
  }
  const setPinned = (v) => {
    pinned = v
    frame.toggleAttribute('data-pinned', v)
  }

  frame.addEventListener('pointermove', (e) => {
    if (touch && touch.id === e.pointerId) {
      if (Math.hypot(e.clientX - touch.x, e.clientY - touch.y) > 6) touch.moved = true
      if (!pinned) return
    } else if (e.pointerType === 'touch') return
    place(...fromEvent(e))
    if (e.pointerType !== 'touch' && !open) setOpen(true)
  })
  frame.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return
    touch = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
    if (pinned) place(...fromEvent(e))
  })
  frame.addEventListener('pointerup', (e) => {
    if (!touch || touch.id !== e.pointerId) return
    const moved = touch.moved
    touch = null
    if (moved) return
    // Um toque abre a lente ali, ou a fecha.
    if (pinned) {
      setPinned(false)
      setOpen(false)
    } else {
      place(...fromEvent(e))
      setPinned(true)
      setOpen(true)
    }
  })
  frame.addEventListener('pointercancel', () => (touch = null))
  frame.addEventListener('pointerleave', (e) => e.pointerType !== 'touch' && open && setOpen(false))
  frame.addEventListener('focus', () => {
    if (!frame.matches(':focus-visible')) return
    place(spot.x, spot.y)
    setOpen(true)
  })
  frame.addEventListener('blur', () => {
    setOpen(false)
    setPinned(false)
  })
  frame.addEventListener('keydown', (e) => {
    const s = 0.06
    const moves = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }
    if (e.key === 'Escape' && open) {
      e.stopPropagation()
      setOpen(false)
      return
    }
    const move = moves[e.key]
    if (!move) return
    e.preventDefault()
    place(spot.x + move[0], spot.y + move[1])
    setOpen(true)
  })
  place(0.5, 0.5)
}

document.querySelectorAll('[data-magnifier-lens]').forEach((frame) => magnifierLens(frame))
`,
  }
}
