import type { VanillaPort } from '../../types'

/** A curva do exemplo (a mesma de definitions/from-21st.tsx): uma onda que dá um nó no meio. */
const KNOT_PATH =
  'M1 209.434C58.5872 255.935 387.926 325.938 482.583 209.434C600.905 63.8051 525.516 -43.2211 427.332 19.9613C329.149 83.1436 352.902 242.723 515.041 267.302C644.752 286.966 943.56 181.94 995 156.5'
const VIEWBOX = [0, -40, 996, 360]

const PHOTOS = [
  { src: '/fotos/colecoes/verao-2027.webp', alt: 'Coleção Verão 2027' },
  { src: '/fotos/colecoes/linha-praia.webp', alt: 'Linha praia' },
  { src: '/fotos/colecoes/acessorios.webp', alt: 'Acessórios' },
  { src: '/fotos/colecoes/calcados.webp', alt: 'Calçados' },
  { src: '/fotos/colecoes/fitness.webp', alt: 'Fitness' },
  { src: '/fotos/colecoes/basicos.webp', alt: 'Básicos' },
  { src: '/fotos/colecoes/infantil.webp', alt: 'Infantil' },
  { src: '/fotos/colecoes/liquidacao.webp', alt: 'Liquidação' },
]

/**
 * Letreiro em curva em HTML, CSS e JavaScript puro (porte de PathMarquee.tsx): as fotos correm pela curva com
 * CSS offset-path, giram com ela e as da frente ficam por cima. Com o mouse sobre uma foto o ritmo cai; arrastar
 * empurra e o letreiro desliza até voltar ao ritmo; o foco do teclado dentro dele pausa. Um laço de quadros com
 * passos fixos de 1/120 s calcula ritmo e impulso. Com movimento reduzido, só se move quando arrastado.
 */
export const pathMarqueePort: VanillaPort = (p, t) => {
  const repeat = Math.max(1, Math.round(Number(p.repeat ?? 3)))
  const [minX, minY, width, height] = VIEWBOX
  const total = PHOTOS.length * repeat
  const items = Array.from({ length: repeat }, (_, r) =>
    PHOTOS.map((photo, i) => {
      const at = ((r * PHOTOS.length + i) * 100) / total
      return `      <div class="path-marquee__item"${r > 0 ? ' aria-hidden="true"' : ''} style="offset-distance: ${at}%; z-index: ${Math.floor(1 + at / 10)}">
        <div class="path-marquee__box"><img src="${photo.src}" alt="${r > 0 ? '' : photo.alt}" draggable="false" decoding="async"></div>
      </div>`
    }).join('\n'),
  ).join('\n')
  return {
    html: `<div class="path-marquee" data-path-marquee style="aspect-ratio: ${width} / ${height}">
  <div class="path-marquee__stage" style="width: ${width}px; height: ${height}px">
    <svg class="path-marquee__line" aria-hidden="true" width="${width}" height="${height}" viewBox="${VIEWBOX.join(' ')}" style="left: ${minX}px; top: ${minY}px"${p.showPath ? '' : ' hidden'}>
      <path d="${KNOT_PATH}" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"></path>
    </svg>
${items}
  </div>
</div>`,
    css: `.path-marquee {
  position: relative;
  width: min(680px, 90vw);
  max-width: 100%;
  overflow: hidden;
  user-select: none;
  cursor: grab;
  touch-action: pan-y;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
}
.path-marquee[data-dragging] {
  cursor: grabbing;
}
.path-marquee__stage {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  contain: layout style;
  visibility: hidden; /* até a primeira medida */
}
.path-marquee__line {
  position: absolute;
  overflow: visible;
  color: #7a7a7a;
}
.path-marquee__item {
  position: absolute;
  top: 0;
  left: 0;
  offset-path: path("${KNOT_PATH}");
  offset-rotate: ${p.rotate === false ? '0deg' : 'auto'};
  will-change: offset-distance;
  backface-visibility: hidden;
}
.path-marquee__box {
  width: 64px;
  height: 48px;
  overflow: hidden;
  border-radius: 6px;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3);
  transition: transform 300ms ease-in-out;
}
.path-marquee__box:hover {
  transform: scale(1.5);
}
.path-marquee__box img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
@media (prefers-reduced-motion: reduce) {
  .path-marquee__box {
    transition: none;
  }
}`,
    js: `// Letreiro em curva: as fotos correm pela curva (CSS offset-path) num laço de quadros, sem biblioteca.
const options = {
  speed: ${Number(p.speed ?? 8)}, // % da curva percorrido por segundo
  direction: '${p.direction === 'reverse' ? 'reverse' : 'normal'}', // 'normal' do início ao fim da curva; 'reverse' ao contrário
  hoverSpeed: ${Number(p.hoverSpeed ?? 0.3)}, // ritmo com o mouse sobre uma foto (0 para, 1 não muda)
  rotate: ${p.rotate !== false}, // as fotos giram com a curva
  showPath: ${Boolean(p.showPath)}, // desenha a curva
  delay: ${t.delay}, // ms antes de começar a correr
  dragSensitivity: 0.1, // força do arrasto, em % da curva por pixel
}

const STEP = 1 / 120 // passo fixo do laço, em segundos
const VIEWBOX = [${VIEWBOX.join(', ')}]
const wrap = (v) => ((v % 100) + 100) % 100

function pathMarquee(root, opts = options) {
  const stage = root.querySelector('.path-marquee__stage')
  const items = [...root.querySelectorAll('.path-marquee__item')]
  const line = root.querySelector('.path-marquee__line')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const [minX, minY, width, height] = VIEWBOX
  const dir = opts.direction === 'reverse' ? -1 : 1
  line.hidden = !opts.showPath
  items.forEach((item) => (item.style.offsetRotate = opts.rotate ? 'auto' : '0deg'))
  // As cópias respondem ao mouse, mas ficam fora da ordem do Tab.
  items.forEach((item) => item.getAttribute('aria-hidden') && item.querySelectorAll('a, button, [tabindex]').forEach((el) => (el.tabIndex = -1)))

  const s = { offset: 0, factor: 0, push: 0, hovered: false, focused: false, dragging: false, dragged: false, down: null, visible: true, frame: 0, last: 0, acc: 0, start: performance.now() }

  // Encaixa a caixa da curva no elemento, centrada (como o "meet" de um SVG).
  function measure() {
    const w = root.clientWidth
    const h = root.clientHeight
    if (!w || !h) return
    const k = Math.min(w / width, h / height)
    stage.style.transform = 'translate(' + ((w - width * k) / 2 - minX * k) + 'px, ' + ((h - height * k) / 2 - minY * k) + 'px) scale(' + k + ')'
    stage.style.visibility = 'visible'
  }
  new ResizeObserver(measure).observe(root)
  measure()

  function paint() {
    items.forEach((item, i) => {
      const at = wrap(s.offset + (i * 100) / items.length)
      item.style.offsetDistance = at + '%'
      item.style.zIndex = String(Math.floor(1 + at / 10)) // mais adiante na curva, mais por cima
    })
  }
  const target = (now) => (now - s.start < opts.delay || reduce.matches || s.focused ? 0 : s.hovered ? opts.hoverSpeed : 1)

  // Um passo fixo: o ritmo chega ao alvo em cerca de um décimo de segundo; o impulso do arrasto se dissipa.
  function step(h, goal) {
    s.factor += (goal - s.factor) * (1 - Math.exp(-h / 0.1))
    if (s.dragging) {
      s.offset += s.push * h * 60
      s.push *= 0.9 ** (h * 60)
    } else {
      s.offset += dir * opts.speed * h * s.factor + s.push * h * 60
      s.push *= 0.96 ** (h * 60)
    }
  }
  function tick(now) {
    s.frame = 0
    const goal = target(now)
    s.acc += Math.min(0.064, Math.max(0, (now - s.last) / 1000))
    s.last = now
    while (s.acc >= STEP) {
      step(STEP, goal)
      s.acc -= STEP
    }
    if (Math.abs(goal - s.factor) < 0.002) s.factor = goal
    if (Math.abs(s.push) < 0.01) s.push = 0
    paint()
    const waiting = now - s.start < opts.delay && !reduce.matches
    if (s.dragging || s.push || s.factor || goal || waiting) wake()
  }
  function wake() {
    if (s.frame || !s.visible || document.hidden) return
    s.last = performance.now()
    s.frame = requestAnimationFrame(tick)
  }

  new IntersectionObserver(([entry]) => {
    s.visible = entry.isIntersecting
    wake()
  }).observe(root)
  document.addEventListener('visibilitychange', wake)
  reduce.addEventListener('change', wake)

  // Arrastar: para a direita empurra para a frente na curva, para a esquerda empurra para trás.
  root.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    s.down = { x: e.clientX, y: e.clientY, id: e.pointerId }
    s.dragged = false
  })
  root.addEventListener('pointermove', (e) => {
    if (!s.down || s.down.id !== e.pointerId) return
    const dx = e.clientX - s.down.x
    const dy = e.clientY - s.down.y
    if (!s.dragging) {
      if (Math.hypot(dx, dy) < 4) return // um clique simples numa foto continua funcionando
      s.dragging = true
      s.dragged = true
      root.setPointerCapture(e.pointerId)
      root.dataset.dragging = ''
    }
    s.push = Math.sign(dx) * Math.hypot(dx, dy) * opts.dragSensitivity
    s.down = { x: e.clientX, y: e.clientY, id: e.pointerId }
    wake()
  })
  const release = (e) => {
    if (!s.down || s.down.id !== e.pointerId) return
    s.down = null
    if (!s.dragging) return
    s.dragging = false
    if (reduce.matches) s.push = 0 // sem deslizar depois do arrasto
    delete root.dataset.dragging
    if (root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId)
    wake()
  }
  root.addEventListener('pointerup', release)
  root.addEventListener('pointercancel', release)
  root.addEventListener('click', (e) => {
    if (!s.dragged) return
    s.dragged = false
    e.preventDefault()
    e.stopPropagation()
  }, true)
  root.addEventListener('dragstart', (e) => e.preventDefault())
  items.forEach((item) => {
    item.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && ((s.hovered = true), wake()))
    item.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && ((s.hovered = false), wake()))
  })
  root.addEventListener('focusin', () => ((s.focused = true), wake()))
  root.addEventListener('focusout', (e) => {
    if (root.contains(e.relatedTarget)) return
    s.focused = false
    wake()
  })

  paint()
  wake()
}

document.querySelectorAll('[data-path-marquee]').forEach((root) => pathMarquee(root))
`,
  }
}
