import type { VanillaPort } from '../../types'

/**
 * Realce móvel em HTML, CSS e JavaScript puro (porte de StickyCursor.tsx): numa área com barra de navegação, um
 * ponto segue o mouse com mola e, sobre um item, se estica num destaque que o abraça (pílula, círculo ou cartão),
 * inclinando-se um pouco para o cursor; quando o mouse sai, volta para a seção atual. Um só elemento desenha as
 * duas formas com clip-path, sem mexer no layout. As molas (rigidez da página, amortecimento 30, massa 0,6; o
 * brilho e o aparecimento a 320/32; o texto que se inclina a 300/20) são integradas em subpassos fixos de 1/120 s.
 * O foco do teclado também move o destaque; o toque mantém o comportamento normal. Com movimento reduzido, o
 * destaque vai direto ao lugar, sem mola nem inclinação.
 */
export const stickyCursorPort: VanillaPort = (p) => {
  const card = (title: string, value: string) => `    <a href="#painel" class="sticky-cursor__card" data-sticky>
      <span class="sticky-cursor__card-title">${title}</span>
      <span class="sticky-cursor__card-value">${value}</span>
    </a>`
  return {
    html: `<div class="sticky-cursor" data-sticky-cursor>
  <div class="sticky-cursor__shape" aria-hidden="true"></div>
  <nav class="sticky-cursor__nav" aria-label="Seções">
${['Início', 'Projetos', 'Equipe']
  .map(
    (label, i) =>
      `    <span class="sticky-cursor__lean"><button type="button" class="sticky-cursor__tab" data-sticky${i === 0 ? ' aria-current="page"' : ''}>${label}</button></span>`,
  )
  .join('\n')}
    <span class="sticky-cursor__lean sticky-cursor__end">
      <a href="#perfil" class="sticky-cursor__avatar" data-sticky><span aria-hidden="true">AS</span><span class="sticky-cursor__sr">Perfil de Ana Souza</span></a>
    </span>
  </nav>
  <div class="sticky-cursor__cards">
${card('Vendas do mês', 'R$ 18.420,00')}
${card('Tarefas abertas', '12')}
  </div>
</div>`,
    css: `.sticky-cursor {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: min(340px, 90vw);
  max-width: 100%;
  padding: 12px;
  box-sizing: border-box;
  border: 1px solid #7a7a7a;
  border-radius: 16px;
  background: #212121;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3);
  font-family: system-ui, sans-serif;
}
/* Só com mouse: o cursor de verdade some dentro da área, e o ponto faz o papel dele. */
@media (pointer: fine) {
  .sticky-cursor,
  .sticky-cursor * {
    cursor: none;
  }
}
.sticky-cursor__shape {
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: #f6f6f0;
  opacity: 0;
  clip-path: inset(50% 50% 50% 50%);
  pointer-events: none;
}
.sticky-cursor__nav {
  display: flex;
  align-items: center;
  gap: 4px;
}
.sticky-cursor__lean {
  display: inline-flex;
}
.sticky-cursor__end {
  margin-left: auto;
}
.sticky-cursor__tab {
  padding: 6px 12px;
  border: 0;
  border-radius: 9999px;
  background: none;
  color: #bdbdb6;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  transition: color 150ms;
}
.sticky-cursor__tab:hover,
.sticky-cursor__tab[aria-current='page'] {
  color: #f6f6f0;
}
.sticky-cursor__avatar {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 9999px;
  background: #fff21a;
  color: #171717;
  font-size: 11px;
  font-weight: 600;
  text-decoration: none;
}
.sticky-cursor__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.sticky-cursor__cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.sticky-cursor__card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  padding: 12px;
  border: 1px solid #3a3a3a;
  border-radius: 12px;
  background: #2a2a2a;
  text-decoration: none;
}
.sticky-cursor__card-title {
  overflow: hidden;
  font-size: 12px;
  color: #bdbdb6;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.sticky-cursor__card-value {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: #f6f6f0;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.sticky-cursor__tab:focus-visible,
.sticky-cursor__avatar:focus-visible,
.sticky-cursor__card:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}`,
    js: `// Realce móvel: um ponto segue o mouse e vira um destaque que abraça o item embaixo dele (molas, sem biblioteca).
const options = {
  size: ${Number(p.size ?? 12)}, // px do ponto que faz o papel do cursor
  padding: ${Number(p.padding ?? 6)}, // px de folga entre o item e o destaque
  magnet: ${Number(p.magnet ?? 0.15)}, // 0 a 0,4: quanto o destaque e o texto se inclinam para o cursor
  stiffness: ${Number(p.stiffness ?? 420)}, // rigidez da mola da forma: alto segue o mouse mais de perto
}

const STEP = 1 / 120
// Uma mola: valor, velocidade e alvo; um subpasso fixo de 1/120 s por vez.
function spring(value, k, c, m = 1) {
  return { v: value, vel: 0, to: value, k, c, m }
}
function advance(s, dt) {
  s.vel += ((-s.k * (s.v - s.to) - s.c * s.vel) / s.m) * dt
  s.v += s.vel * dt
}
function settled(s) {
  if (Math.abs(s.v - s.to) < 0.01 && Math.abs(s.vel) < 0.01) {
    s.v = s.to
    s.vel = 0
    return true
  }
  return false
}

function stickyCursor(area, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const shape = area.querySelector('.sticky-cursor__shape')
  const box = { x: 0, y: 0, w: 0, h: 0, r: 0 }
  const s = Object.fromEntries(Object.keys(box).map((k) => [k, spring(0, opts.stiffness, 30, 0.6)]))
  const fill = spring(1, 320, 32)
  const show = spring(0, 320, 32)
  // O texto de cada item se inclina para o cursor com uma mola própria.
  const leans = [...area.querySelectorAll('.sticky-cursor__lean')].map((el) => ({ el, x: spring(0, 300, 20), y: spring(0, 300, 20) }))
  const all = () => [...Object.values(s), fill, show, ...leans.flatMap((l) => [l.x, l.y])]
  let stuck = null
  let frame = 0
  let last = 0
  let acc = 0

  const paint = () => {
    const W = area.clientWidth
    const H = area.clientHeight
    const { x, y, w, h, r } = s
    shape.style.clipPath = 'inset(' + y.v.toFixed(1) + 'px ' + (W - x.v - w.v).toFixed(1) + 'px ' + (H - y.v - h.v).toFixed(1) + 'px ' + x.v.toFixed(1) + 'px round ' + r.v.toFixed(1) + 'px)'
    shape.style.opacity = (show.v * (0.92 - 0.8 * fill.v)).toFixed(3)
    for (const l of leans) l.el.style.transform = l.x.v || l.y.v ? 'translate(' + l.x.v.toFixed(2) + 'px, ' + l.y.v.toFixed(2) + 'px)' : ''
  }
  const tick = (now) => {
    acc += last ? Math.min(0.1, (now - last) / 1000) : STEP
    last = now
    const springs = all()
    while (acc >= STEP) {
      for (const sp of springs) advance(sp, STEP)
      acc -= STEP
    }
    const moving = springs.map(settled).includes(false)
    paint()
    if (moving) frame = requestAnimationFrame(tick)
    else frame = last = acc = 0
  }
  const wake = () => {
    // Movimento reduzido: tudo vai direto ao alvo.
    if (reduce.matches) {
      cancelAnimationFrame(frame)
      frame = last = acc = 0
      for (const sp of all()) {
        sp.v = sp.to
        sp.vel = 0
      }
      paint()
      return
    }
    if (!frame) frame = requestAnimationFrame(tick)
  }

  const radii = new WeakMap()
  const radiusOf = (el) => {
    if (!radii.has(el)) radii.set(el, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0)
    return radii.get(el)
  }
  // A caixa de um item nos pixels da própria área (offsetLeft ignora escalas e transformações da página).
  const boxOf = (el) => {
    let x = 0
    let y = 0
    for (let n = el; n && n !== area; n = n.offsetParent) {
      x += n.offsetLeft
      y += n.offsetTop
    }
    const pad = opts.padding
    return { x: x - pad, y: y - pad, w: el.offsetWidth + pad * 2, h: el.offsetHeight + pad * 2, r: radiusOf(el) + pad }
  }
  const aim = (b, f, jump = false) => {
    for (const k of Object.keys(box)) {
      s[k].to = b[k]
      if (jump) {
        s[k].v = b[k]
        s[k].vel = 0
      }
    }
    fill.to = f
    show.to = 1
    wake()
  }
  // De volta para a seção atual (o mouse saiu, o foco saiu).
  const rest = (jump = false) => {
    stuck = null
    const el = area.querySelector('[aria-current="page"]')
    if (el) aim(boxOf(el), 1, jump)
  }

  area.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
    const rect = area.getBoundingClientRect()
    const scale = rect.width / area.offsetWidth || 1
    const px = (e.clientX - rect.left) / scale - area.clientLeft
    const py = (e.clientY - rect.top) / scale - area.clientTop
    const item = e.target.closest('[data-sticky]')
    const k = reduce.matches ? 0 : opts.magnet
    for (const l of leans) {
      const r = l.el.getBoundingClientRect()
      const over = l.el.contains(e.target)
      l.x.to = over ? (e.clientX - (r.left + r.width / 2)) * k : 0
      l.y.to = over ? (e.clientY - (r.top + r.height / 2)) * k : 0
    }
    if (item && area.contains(item)) {
      stuck = item
      const b = boxOf(item)
      // O destaque se inclina para o cursor: parece preso a ele.
      const lean = k * 0.5
      aim({ ...b, x: b.x + (px - (b.x + b.w / 2)) * lean, y: b.y + (py - (b.y + b.h / 2)) * lean }, 1)
    } else {
      stuck = null
      aim({ x: px - opts.size / 2, y: py - opts.size / 2, w: opts.size, h: opts.size, r: opts.size / 2 }, 0)
    }
  })
  area.addEventListener('pointerleave', () => {
    for (const l of leans) l.x.to = l.y.to = 0
    rest()
  })
  area.addEventListener('focusin', (e) => {
    const item = e.target.closest('[data-sticky]')
    if (!item || !item.matches(':focus-visible')) return
    stuck = item
    aim(boxOf(item), 1)
  })
  area.addEventListener('focusout', (e) => {
    if (!area.contains(e.relatedTarget)) rest()
  })
  area.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-sticky]')
    if (link) e.preventDefault() // links de exemplo
    const tab = e.target.closest('.sticky-cursor__tab')
    if (!tab) return
    area.querySelectorAll('.sticky-cursor__tab').forEach((t) => (t === tab ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current')))
    if (!stuck) rest()
  })
  new ResizeObserver(() => {
    if (!stuck) rest(true)
    else paint()
  }).observe(area)
}

document.querySelectorAll('[data-sticky-cursor]').forEach((el) => stickyCursor(el))
`,
  }
}
