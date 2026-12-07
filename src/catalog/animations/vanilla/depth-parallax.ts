import type { VanillaPort } from '../../types'

/**
 * Paralaxe em HTML, CSS e JavaScript puro (porte de DepthParallax.tsx): uma cena em camadas acompanha o cursor.
 * A foto ao fundo desliza com ele, as etiquetas no meio e o título na frente contra ele, e a cena inteira se
 * inclina; é a diferença de velocidade que dá a profundidade. O ponteiro passa por uma mola (rigidez 120,
 * amortecimento 20, massa 0,7, como no React) integrada em subpassos fixos de 1/120 s, e só transform muda. No
 * toque, arraste o dedo para o lado. Com movimento reduzido, a cena fica parada.
 */
export const depthParallaxPort: VanillaPort = (p) => ({
  html: `<div class="depth-parallax" data-depth-parallax>
  <section class="depth-parallax__scene" aria-label="Viagem para a Capadócia">
    <img class="depth-parallax__far" data-layer="-0.6" src="/kit/assets/fotos/baloes.jpg" alt="Balões coloridos sobre os vales da Capadócia ao amanhecer" draggable="false" decoding="async">
    <div class="depth-parallax__shade" aria-hidden="true"></div>
    <span class="depth-parallax__tag" data-layer="0.25"><span class="depth-parallax__dot" aria-hidden="true"></span>Capadócia · Turquia</span>
    <figure class="depth-parallax__pin" data-layer="0.6">
      <img src="/kit/assets/fotos/canyon-estrelas-p.jpg" alt="Vale sob um céu estrelado" draggable="false" decoding="async">
      <figcaption>noite 2</figcaption>
    </figure>
    <div class="depth-parallax__near" data-layer="1">
      <div class="depth-parallax__text">
        <p class="depth-parallax__title">Voe sobre a Capadócia</p>
        <p class="depth-parallax__meta">5 dias · R$ 4.890,00</p>
      </div>
      <a class="depth-parallax__cta" href="#roteiro">Ver roteiro</a>
    </div>
  </section>
</div>`,
  css: `.depth-parallax {
  width: min(360px, 90vw);
  max-width: 100%;
  perspective: 1000px;
  touch-action: pan-y;
  font-family: system-ui, sans-serif;
}
.depth-parallax__scene {
  position: relative;
  aspect-ratio: 16 / 10;
  width: 100%;
  overflow: hidden;
  border-radius: 16px;
  background: #3a3a3a;
  box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.4), 0 8px 10px -6px rgb(0 0 0 / 0.4), 0 0 0 1px rgb(0 0 0 / 0.1);
}
/* O fundo é um pouco maior que a moldura, para as bordas nunca aparecerem. */
.depth-parallax__far {
  position: absolute;
  top: -7%;
  left: -7%;
  width: 114%;
  height: 114%;
  max-width: none;
  object-fit: cover;
  user-select: none;
}
.depth-parallax__shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgb(0 0 0 / 0.75), rgb(0 0 0 / 0.2), rgb(0 0 0 / 0.05));
}
.depth-parallax__tag {
  position: absolute;
  top: 16px;
  left: 16px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 9999px;
  background: rgb(0 0 0 / 0.4);
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.2);
  color: #fff;
  font-size: 11px;
  font-weight: 500;
  backdrop-filter: blur(4px);
}
.depth-parallax__dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: #a668ff;
}
.depth-parallax__pin {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 30%;
  margin: 0;
  padding: 4px 4px 12px;
  box-sizing: border-box;
  border-radius: 2px;
  background: #fff;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.4);
  rotate: 6deg;
}
.depth-parallax__pin img {
  display: block;
  aspect-ratio: 4 / 3;
  width: 100%;
  border-radius: 2px;
  object-fit: cover;
  user-select: none;
}
.depth-parallax__pin figcaption {
  margin-top: 4px;
  font-family: ui-monospace, monospace;
  font-size: 10px;
  text-align: center;
  color: rgb(0 0 0 / 0.6);
}
.depth-parallax__near {
  position: absolute;
  right: 20px;
  bottom: 20px;
  left: 20px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
}
.depth-parallax__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  color: #fff;
}
.depth-parallax__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.01em;
}
.depth-parallax__meta {
  margin: 0;
  font-size: 12px;
  color: rgb(255 255 255 / 0.75);
}
.depth-parallax__cta {
  flex-shrink: 0;
  padding: 6px 12px;
  border-radius: 9999px;
  background: #fff;
  color: #000;
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3);
}
.depth-parallax__cta:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}`,
  js: `// Paralaxe: as camadas da cena seguem o cursor em velocidades diferentes, com mola (sem biblioteca).
const options = {
  depth: ${Number(p.depth ?? 14)}, // px que a camada da frente se desloca; o fundo anda no sentido contrário
  tilt: ${Number(p.tilt ?? 5)}, // graus de inclinação da cena
  spring: { stiffness: 120, damping: 20, mass: 0.7 },
}

function depthParallax(root, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const scene = root.querySelector('.depth-parallax__scene')
  // Cada camada tem um peso (data-layer): positivo anda contra o cursor, negativo com ele.
  const layers = [...root.querySelectorAll('[data-layer]')].map((el) => ({ el, k: Number(el.dataset.layer) }))
  const STEP = 1 / 120
  // Ponteiro de -1 a 1 em cada eixo (0 é o centro), seguido por uma mola.
  const x = { v: 0, vel: 0, to: 0 }
  const y = { v: 0, vel: 0, to: 0 }
  let frame = 0
  let last = 0
  let acc = 0

  const paint = () => {
    for (const { el, k } of layers) el.style.transform = 'translate(' + (-x.v * opts.depth * k).toFixed(2) + 'px, ' + (-y.v * opts.depth * k).toFixed(2) + 'px)'
    scene.style.transform = 'rotateX(' + (-y.v * opts.tilt).toFixed(2) + 'deg) rotateY(' + (x.v * opts.tilt).toFixed(2) + 'deg)'
  }
  const tick = (now) => {
    acc += last ? Math.min(0.1, (now - last) / 1000) : STEP
    last = now
    const { stiffness, damping, mass } = opts.spring
    while (acc >= STEP) {
      for (const s of [x, y]) {
        s.vel += ((-stiffness * (s.v - s.to) - damping * s.vel) / mass) * STEP
        s.v += s.vel * STEP
      }
      acc -= STEP
    }
    let moving = false
    for (const s of [x, y]) {
      if (Math.abs(s.v - s.to) < 0.0005 && Math.abs(s.vel) < 0.0005) {
        s.v = s.to
        s.vel = 0
      } else moving = true
    }
    paint()
    frame = moving ? requestAnimationFrame(tick) : (last = acc = 0)
  }
  const aim = (tx, ty) => {
    // Movimento reduzido: a cena fica parada.
    if (reduce.matches) return
    x.to = Math.min(1, Math.max(-1, tx))
    y.to = Math.min(1, Math.max(-1, ty))
    if (!frame) frame = requestAnimationFrame(tick)
  }
  const track = (e) => {
    const r = root.getBoundingClientRect()
    aim(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
  }
  const reset = () => aim(0, 0)
  root.addEventListener('pointermove', track)
  root.addEventListener('pointerdown', track)
  root.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && reset())
  root.addEventListener('pointerleave', reset)
  root.addEventListener('pointercancel', reset)
  root.querySelector('.depth-parallax__cta').addEventListener('click', (e) => e.preventDefault()) // link de exemplo
}

document.querySelectorAll('[data-depth-parallax]').forEach((el) => depthParallax(el))
`,
})
