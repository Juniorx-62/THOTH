import type { VanillaPort } from '../../types'
import { tweenJs } from './tween'

const PHOTOS = [
  { file: 'baloes', title: 'Balões na Capadócia', alt: 'Balões coloridos sobre os vales da Capadócia ao amanhecer' },
  { file: 'atitlan', title: 'Lago Atitlán', alt: 'Píer de madeira avançando sobre o Lago Atitlán' },
  { file: 'montanhas-neve', title: 'Montanhas com neve', alt: 'Montanhas com neve acima de um vale verde' },
  { file: 'casa-lago', title: 'Casa no lago', alt: 'Casa de madeira à beira de um lago calmo' },
  { file: 'floresta-luz', title: 'Raio de sol na floresta', alt: 'Feixe de luz entre os troncos de uma floresta' },
  { file: 'canyon-estrelas', title: 'Cânion sob as estrelas', alt: 'Cânion sob um céu cheio de estrelas' },
  { file: 'lago-barcos', title: 'Barcos no lago', alt: 'Barcos de madeira atracados num lago de montanha' },
  { file: 'campo-por-do-sol', title: 'Campo ao pôr do sol', alt: 'Campo dourado iluminado pelo pôr do sol' },
  { file: 'yosemite', title: 'Vale de Yosemite', alt: 'Rio cortando o Vale de Yosemite entre paredões de pedra' },
  { file: 'montanha-neblina', title: 'Montanha com neblina', alt: 'Montanha escura coberta de neblina' },
  { file: 'arvore-lago', title: 'Árvore no lago', alt: 'Árvore solitária dentro de um lago' },
  { file: 'colinas-verdes', title: 'Colinas verdes', alt: 'Colinas verdes cobertas de floresta' },
]

const chevron = (flip: boolean) =>
  `<svg viewBox="0 0 16 16" aria-hidden="true"${flip ? ' style="transform: rotate(180deg)"' : ''}><path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`

/**
 * Carrossel em anel em HTML, CSS e JavaScript puro (porte de RingCarousel.tsx): as fotos formam um anel em
 * perspectiva. Arraste para girar (com inércia, para numa foto), clique numa foto para trazê-la à frente ou use os
 * botões e as setas do teclado. Só a foto da frente é lida pelos leitores de tela. O giro usa a curva da página;
 * a velocidade do arraste entra no ponto de parada projetado (no React ela também empurra a mola). Com movimento
 * reduzido, o anel troca de foto sem percurso.
 */
export const ringCarouselPort: VanillaPort = (p, t) => {
  const count = Math.max(1, Math.min(PHOTOS.length, Math.round(Number(p.count ?? 8))))
  const photos = PHOTOS.slice(0, count)
  return {
    html: `<div class="ring-carousel" data-ring-carousel>
  <div class="ring-carousel__stage" role="group" aria-roledescription="carrossel" aria-label="Fotos de viagem. Use as setas para girar." tabindex="0">
    <div class="ring-carousel__ring">
${photos
  .map(
    (ph, i) => `      <div class="ring-carousel__panel" data-index="${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} de ${count}"${i ? ' aria-hidden="true"' : ''}>
        <img src="/kit/assets/fotos/${ph.file}-p.jpg" alt="${ph.alt}" draggable="false" loading="lazy">
        <span class="ring-carousel__shade" aria-hidden="true"></span>
      </div>`,
  )
  .join('\n')}
    </div>
  </div>
  <div class="ring-carousel__bar">
    <button type="button" class="ring-carousel__button" aria-label="Foto anterior" data-step="-1">${chevron(true)}</button>
    <p class="ring-carousel__caption" aria-live="polite"><strong>${photos[0].title}</strong><span>1/${count}</span></p>
    <button type="button" class="ring-carousel__button" aria-label="Próxima foto" data-step="1">${chevron(false)}</button>
  </div>
</div>`,
    css: `.ring-carousel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: min(420px, 90vw);
  max-width: 100%;
  font-family: system-ui, sans-serif;
}
.ring-carousel__stage {
  position: relative;
  width: 100%;
  border-radius: 12px;
  outline: none;
  touch-action: pan-y;
  user-select: none;
  cursor: grab;
}
.ring-carousel__stage:active {
  cursor: grabbing;
}
.ring-carousel__stage:focus-visible {
  box-shadow: 0 0 0 2px #fff21a;
}
.ring-carousel__ring {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
}
.ring-carousel__panel {
  position: absolute;
  top: 50%;
  left: 50%;
  overflow: hidden;
  border-radius: 12px;
  background: #2a2a2a;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.3), 0 0 0 1px rgb(255 255 255 / 0.1);
}
.ring-carousel__panel img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ring-carousel__shade {
  position: absolute;
  inset: 0;
  background: #000;
}
.ring-carousel__bar {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.ring-carousel__caption {
  flex: 1;
  min-width: 0;
  max-width: 208px;
  margin: 0;
  overflow: hidden;
  color: #bdbdb6;
  font-size: 14px;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ring-carousel__caption strong {
  color: #f6f6f0;
  font-weight: 500;
}
.ring-carousel__caption span {
  margin-left: 8px;
  color: #9a9a94;
  font-family: ui-monospace, monospace;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.ring-carousel__button {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid #7a7a7a;
  border-radius: 999px;
  background: #2a2a2a;
  color: #bdbdb6;
  box-shadow: 0 1px 0 0 rgb(0 0 0 / 0.4);
  cursor: pointer;
  transition: background-color 150ms, color 150ms;
}
.ring-carousel__button:hover {
  background: #333;
  color: #f6f6f0;
}
.ring-carousel__button:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}
.ring-carousel__button svg {
  width: 16px;
  height: 16px;
}
@media (prefers-reduced-motion: reduce) {
  .ring-carousel__button {
    transition: none;
  }
}`,
    js: `// Carrossel em anel: fotos num anel em perspectiva; arraste, clique, botões ou setas para girar (CSS 3D, sem biblioteca).
const options = {
  perspective: ${Number(p.perspective ?? 900)}, // distância de quem olha, em px: menor dá mais profundidade
  tilt: ${Number(p.tilt ?? -8)}, // inclinação do anel, em graus: negativo mostra o anel visto de cima
  inertia: ${Boolean(p.inertia ?? true)}, // depois de um arraste rápido, gira mais um pouco antes de parar
  duration: ${t.duration}, // ms do giro até a foto
  delay: ${t.delay}, // ms antes do giro (clique, botões e teclado)
  easing: ${JSON.stringify(t.easing)}, // curva do giro; a mola chega como linear()
}

${tweenJs}

const GAP = 10

/** Raio do anel e largura das fotos que cabem na largura, para n fotos. */
function ringGeometry(width, n, perspective) {
  const t = Math.tan(Math.PI / n)
  // Metade da largura projetada: as fotos dos lados ficam em z = -R (mais longe, então menores).
  const half = (r) => (r * perspective) / (perspective + r) + r * t * 0.5
  let lo = 20
  let hi = 2000
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (half(mid) < width / 2 - 4) lo = mid
    else hi = mid
  }
  let radius = lo
  let panel = 2 * radius * t - GAP
  if (panel > 168) {
    panel = 168
    radius = (panel + GAP) / (2 * t)
  }
  return { radius, panel, height: (panel * 2) / 3 }
}

function ringCarousel(root, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches // troca de foto sem percurso
  const ease = easingOf(opts.easing)
  const stage = root.querySelector('.ring-carousel__stage')
  const ring = root.querySelector('.ring-carousel__ring')
  const panels = [...root.querySelectorAll('.ring-carousel__panel')]
  const shades = panels.map((el) => el.querySelector('.ring-carousel__shade'))
  const caption = root.querySelector('.ring-carousel__caption')
  const titles = ${JSON.stringify(photos.map((ph) => ph.title))}
  const n = panels.length
  const step = 360 / n
  stage.style.perspective = opts.perspective + 'px'
  let geo = ringGeometry(420, n, opts.perspective)
  let rotation = 0
  let target = 0 // para onde o anel vai: sempre um múltiplo de step
  let active = 0
  let stopTween = () => {}
  let drag = null

  function layout() {
    geo = ringGeometry(root.offsetWidth || 420, n, opts.perspective)
    const lift = Math.abs(Math.sin((opts.tilt * Math.PI) / 180)) * geo.radius
    stage.style.height = Math.round(geo.height + 2 * lift + 12) + 'px'
    panels.forEach((el, i) => {
      el.style.width = geo.panel + 'px'
      el.style.height = geo.height + 'px'
      el.style.margin = -geo.height / 2 + 'px 0 0 ' + -geo.panel / 2 + 'px'
      el.style.transform = 'rotateY(' + i * step + 'deg) translateZ(' + geo.radius + 'px)'
    })
    render()
  }
  function render() {
    ring.style.transform = 'translateZ(' + -geo.radius + 'px) rotateX(' + opts.tilt + 'deg) rotateY(' + rotation + 'deg)'
    // As fotos escurecem ao virar; as de trás aparecem quase apagadas, para o anel parecer um anel.
    shades.forEach((s, i) => (s.style.opacity = String((1 - Math.cos(((i * step + rotation) * Math.PI) / 180)) * 0.42)))
    const i = ((Math.round(-rotation / step) % n) + n) % n
    if (i !== active) {
      panels[active].setAttribute('aria-hidden', 'true')
      panels[i].removeAttribute('aria-hidden')
      active = i
      caption.innerHTML = '<strong>' + titles[i] + '</strong><span>' + (i + 1) + '/' + n + '</span>'
    }
  }
  /** Gira até to graus. */
  function settle(to, fromDrag = false) {
    target = to
    stopTween()
    if (reduce) {
      rotation = to
      return render()
    }
    stopTween = tween(rotation, to, { duration: opts.duration, delay: fromDrag ? 0 : opts.delay, ease }, (v) => {
      rotation = v
      render()
    })
  }
  /** O equivalente de angle mais perto de onde o anel está (nunca pelo caminho longo). */
  const nearest = (angle) => angle + 360 * Math.round((rotation - angle) / 360)
  const go = (delta) => settle(target - delta * step)
  const scale = () => root.getBoundingClientRect().width / root.offsetWidth || 1

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    stopTween()
    stage.setPointerCapture(e.pointerId)
    const hit = e.target.closest('[data-index]')
    drag = { id: e.pointerId, x: e.clientX, start: rotation, moved: false, index: hit ? Number(hit.dataset.index) : null, samples: [{ t: e.timeStamp, v: rotation }] }
  })
  stage.addEventListener('pointermove', (e) => {
    const d = drag
    if (!d || d.id !== e.pointerId) return
    const dx = (e.clientX - d.x) / scale()
    if (!d.moved && Math.abs(dx) < 4) return
    d.moved = true
    // Arrastar a largura de uma foto gira o anel em uma foto.
    rotation = d.start + (dx * step) / (geo.panel + GAP)
    render()
    d.samples.push({ t: e.timeStamp, v: rotation })
    if (d.samples.length > 8) d.samples.shift()
  })
  const release = (e) => {
    const d = drag
    if (!d || d.id !== e.pointerId) return
    drag = null
    // Um clique traz a foto clicada para a frente (ou só encaixa onde está).
    if (!d.moved) return settle(d.index === null ? target : nearest(-d.index * step))
    const last = d.samples[d.samples.length - 1]
    const first = d.samples.find((s) => last.t - s.t < 100) || d.samples[0]
    const dt = (last.t - first.t) / 1000
    const v = opts.inertia && !reduce && dt > 0 ? (last.v - first.v) / dt : 0
    settle(Math.round((rotation + v * 0.22) / step) * step, true)
  }
  stage.addEventListener('pointerup', release)
  stage.addEventListener('pointercancel', release)
  stage.addEventListener('keydown', (e) => {
    const moves = {
      ArrowRight: () => go(1),
      ArrowLeft: () => go(-1),
      Home: () => settle(nearest(0)),
      End: () => settle(nearest(-(n - 1) * step)),
    }
    if (!moves[e.key]) return
    e.preventDefault()
    moves[e.key]()
  })
  root.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.step))))
  new ResizeObserver(layout).observe(root)
  layout()
}

document.querySelectorAll('[data-ring-carousel]').forEach((root) => ringCarousel(root))
`,
  }
}
