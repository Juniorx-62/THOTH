import type { VanillaPort } from '../../types'

const ITEMS = ['Início', 'Produtos', 'Preços', 'Contato']

/**
 * Navegação gosmenta em HTML, CSS e JavaScript puro (porte de GooeyNav.tsx): a marca do item ativo é uma gota que
 * se estica e gruda ao deslizar até o item escolhido, desenhada por um filtro SVG (desfoque e contraste) só na
 * gota; os rótulos ficam nítidos por cima. A gota só se move por transform (uma mola em x e em scaleX, rigidez 380
 * e amortecimento 30, como no React), integrada num laço de quadros que só roda enquanto ela se move. Os itens são
 * botões com aria-current no ativo. Com movimento reduzido, a gota pula sem se esticar.
 */
export const gooeyNavPort: VanillaPort = (p) => {
  const goo = Number(p.goo ?? 12)
  return {
    html: `<nav class="gooey-nav" aria-label="Seções" data-gooey-nav>
  <svg class="gooey-nav__defs" aria-hidden="true">
    <filter id="gooey-nav-filter">
      <feGaussianBlur in="SourceGraphic" stdDeviation="${goo / 2}" result="b" />
      <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
    </filter>
  </svg>
  <div class="gooey-nav__goo" aria-hidden="true"><span class="gooey-nav__blob"></span></div>
  <ul class="gooey-nav__list">
${ITEMS.map((label, i) => `    <li><button type="button" class="gooey-nav__item"${i === 0 ? ' aria-current="page"' : ''}>${label}</button></li>`).join('\n')}
  </ul>
</nav>`,
    css: `.gooey-nav {
  position: relative;
  box-sizing: border-box;
  width: fit-content;
  max-width: 100%;
  padding: 6px;
  overflow-x: auto;
  border: 1px solid #3a3a3a;
  border-radius: 999px;
  background: #2a2a2a;
  font-family: system-ui, sans-serif;
}
.gooey-nav__defs {
  position: absolute;
  width: 0;
  height: 0;
}
.gooey-nav__goo {
  position: absolute;
  inset: 6px;
  pointer-events: none;
  filter: url(#gooey-nav-filter);
}
.gooey-nav__blob {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 1px;
  border-radius: 999px;
  background: #fff21a;
  transform-origin: left center;
}
.gooey-nav__list {
  position: relative;
  display: flex;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.gooey-nav__item {
  height: 40px;
  padding: 0 16px;
  border: 0;
  border-radius: 999px;
  background: none;
  color: #bdbdb6;
  font: 500 14px/1 system-ui, sans-serif;
  white-space: nowrap;
  cursor: pointer;
  transition: color 150ms;
}
.gooey-nav__item:hover {
  color: #f6f6f0;
}
.gooey-nav__item[aria-current] {
  color: #171717;
}
.gooey-nav__item:focus-visible {
  outline: 2px solid #f6f6f0;
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .gooey-nav__item { transition: none; }
}`,
    js: `// Navegação gosmenta: a gota do item ativo desliza com mola, se esticando (filtro SVG, sem biblioteca).
const options = {
  goo: ${goo}, // quanto a gota gruda: maior desfoca mais antes do contraste
  stiffness: 380, // mola da gota, como no React
  damping: 30,
}

function gooeyNav(nav, opts = options) {
  const blob = nav.querySelector('.gooey-nav__blob')
  const blur = nav.querySelector('feGaussianBlur')
  const buttons = [...nav.querySelectorAll('.gooey-nav__item')]
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  blur.setAttribute('stdDeviation', String(opts.goo / 2))
  // Cada gota tem o seu filtro, para várias cópias na mesma página não dividirem um id.
  const id = 'gooey-' + Math.random().toString(36).slice(2, 8)
  nav.querySelector('filter').id = id
  nav.querySelector('.gooey-nav__goo').style.filter = 'url(#' + id + ')'

  let active = Math.max(0, buttons.findIndex((b) => b.hasAttribute('aria-current')))
  const now = { x: 0, w: 1 }
  const vel = { x: 0, w: 0 }
  const goal = { x: 0, w: 1 }
  let frame = 0
  let last = 0
  const paint = () => (blob.style.transform = 'translateX(' + now.x.toFixed(2) + 'px) scaleX(' + now.w.toFixed(2) + ')')

  function step(time) {
    const dt = Math.min(0.032, (time - last) / 1000)
    last = time
    let moving = false
    for (const k of ['x', 'w']) {
      vel[k] += (-opts.stiffness * (now[k] - goal[k]) - opts.damping * vel[k]) * dt
      now[k] += vel[k] * dt
      if (Math.abs(now[k] - goal[k]) > 0.05 || Math.abs(vel[k]) > 0.05) moving = true
      else {
        now[k] = goal[k]
        vel[k] = 0
      }
    }
    paint()
    frame = moving ? requestAnimationFrame(step) : 0
  }
  function measure(jump) {
    const li = buttons[active].parentElement
    goal.x = li.offsetLeft
    goal.w = li.offsetWidth
    if (jump || reduce()) {
      Object.assign(now, goal)
      vel.x = vel.w = 0
      paint()
      return
    }
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(step)
  }

  buttons.forEach((button, i) =>
    button.addEventListener('click', () => {
      buttons[active].removeAttribute('aria-current')
      active = i
      button.setAttribute('aria-current', 'page')
      measure(false)
    }),
  )
  new ResizeObserver(() => measure(true)).observe(nav.querySelector('.gooey-nav__list'))
  measure(true)
}

document.querySelectorAll('[data-gooey-nav]').forEach((nav) => gooeyNav(nav))
`,
  }
}
