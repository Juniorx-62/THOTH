import type { VanillaPort } from '../../types'

/** As fotos que o controle Foto oferece (as mesmas de definitions/depth-3d.tsx). */
const ART: Record<string, { title: string; alt: string }> = {
  'canyon-estrelas': { title: 'Cânion sob as estrelas', alt: 'Cânion iluminado por um céu cheio de estrelas' },
  baloes: { title: 'Balões na Capadócia', alt: 'Balões coloridos sobre os vales da Capadócia' },
  'montanha-raios': { title: 'Raios na montanha', alt: 'Raios de sol atravessando as nuvens sobre uma montanha' },
  'floresta-luz': { title: 'Luz na floresta', alt: 'Feixe de luz entre os troncos de uma floresta' },
}

/**
 * Cartão holográfico em HTML, CSS e JavaScript puro (porte de HoloCard.tsx): o cartão se inclina na direção do
 * cursor, um brilho de arco-íris desliza sobre a foto e um reflexo acompanha a luz. Três molas (posição x e y do
 * ponteiro e quanto o cartão está aceso, com os mesmos valores do React) são integradas num laço de quadros que só
 * roda enquanto há movimento e escrevem variáveis CSS; o CSS faz o resto. No toque, arraste o dedo para os lados.
 * Com movimento reduzido, o cartão fica reto e só a luz muda, na hora.
 */
export const holoCardPort: VanillaPort = (p) => {
  const id = ART[String(p.photo)] ? String(p.photo) : 'canyon-estrelas'
  const art = ART[id]
  const max = Number(p.max ?? 14)
  const foil = Number(p.foil ?? 0.5)
  const glare = Number(p.glare ?? 0.5)
  return {
    html: `<div class="holo-card" data-holo-card style="--tilt: ${max}; --foil: ${foil}; --glare: ${glare}">
  <div class="holo-card__shadow" aria-hidden="true"></div>
  <figure class="holo-card__card">
    <div class="holo-card__art">
      <img src="/kit/assets/fotos/${id}-v.jpg" alt="${art.alt}" draggable="false" decoding="async">
      <div class="holo-card__shade"></div>
      <div class="holo-card__foil" aria-hidden="true"></div>
      <div class="holo-card__glare" aria-hidden="true"></div>
    </div>
    <figcaption class="holo-card__caption">
      <span class="holo-card__tag">Holográfico · 07/12</span>
      <span class="holo-card__title">${art.title}</span>
    </figcaption>
  </figure>
</div>`,
    css: `.holo-card {
  /* Ponteiro de 0 a 1 (0.5 é o centro) e quanto o cartão está aceso: o JavaScript escreve as três. */
  --x: 0.5;
  --y: 0.5;
  --light: 0;
  position: relative;
  width: 160px;
  max-width: 100%;
  touch-action: pan-y;
  perspective: 800px;
  font-family: system-ui, sans-serif;
}
.holo-card__shadow {
  position: absolute;
  right: 16px;
  bottom: -12px;
  left: 16px;
  height: 32px;
  border-radius: 999px;
  background: rgb(0 0 0 / 0.45);
  filter: blur(24px);
  transform: translate(calc((0.5 - var(--x)) * 2px * var(--tilt)), calc((0.5 - var(--y)) * 1px * var(--tilt)));
}
.holo-card__card {
  position: relative;
  aspect-ratio: 5 / 7;
  width: 100%;
  margin: 0;
  border-radius: 16px;
  transform: rotateX(calc((0.5 - var(--y)) * 2deg * var(--tilt))) rotateY(calc((var(--x) - 0.5) * 2deg * var(--tilt)));
  transform-style: preserve-3d;
}
.holo-card__art {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  background: #2a2a2a;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.3), 0 0 0 1px rgb(255 255 255 / 0.15);
}
.holo-card__art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  user-select: none;
}
.holo-card__shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgb(0 0 0 / 0.8), rgb(0 0 0 / 0.15), transparent);
}
/* O arco-íris desliza contra o ponteiro, numa faixa diagonal que o acompanha (como um reflexo). */
.holo-card__foil {
  position: absolute;
  inset: 0;
  mix-blend-mode: color-dodge;
  background-image:
    repeating-linear-gradient(-45deg, rgb(255 255 255 / 0.12) 0 1px, transparent 1px 5px),
    repeating-linear-gradient(115deg, hsl(355 85% 66%) 0%, hsl(40 90% 62%) 7%, hsl(95 75% 58%) 14%, hsl(175 80% 56%) 21%, hsl(220 85% 66%) 28%, hsl(285 80% 68%) 35%, hsl(355 85% 66%) 42%);
  background-size: 100% 100%, 300% 300%;
  background-position: 0 0, calc(100% - var(--x) * 100%) calc(100% - var(--y) * 100%);
  -webkit-mask-image: linear-gradient(115deg, transparent 38%, #000 47%, #000 53%, transparent 62%);
  mask-image: linear-gradient(115deg, transparent 38%, #000 47%, #000 53%, transparent 62%);
  -webkit-mask-size: 260% 260%;
  mask-size: 260% 260%;
  -webkit-mask-position: calc(var(--x) * 100%) calc(var(--y) * 100%);
  mask-position: calc(var(--x) * 100%) calc(var(--y) * 100%);
  opacity: calc(var(--foil) * (0.3 + 0.7 * var(--light)));
}
.holo-card__glare {
  position: absolute;
  inset: 0;
  mix-blend-mode: overlay;
  background-image: radial-gradient(farthest-corner circle at calc(var(--x) * 100%) calc(var(--y) * 100%), rgb(255 255 255 / 0.8), rgb(255 255 255 / 0.18) 30%, transparent 65%);
  opacity: calc(var(--glare) * var(--light));
}
/* 32 px acima da foto: a legenda flutua quando o cartão se inclina. */
.holo-card__caption {
  position: absolute;
  right: 12px;
  bottom: 12px;
  left: 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  color: #fff;
  transform: translateZ(32px);
}
.holo-card__tag {
  font: 10px/1.2 ui-monospace, monospace;
  letter-spacing: 0.025em;
  text-transform: uppercase;
  color: rgb(255 255 255 / 0.75);
}
.holo-card__title {
  font-size: 16px;
  line-height: 1.25;
  font-weight: 600;
  letter-spacing: -0.02em;
}
@media (prefers-reduced-motion: reduce) {
  .holo-card { --tilt: 0 !important; }
}`,
    js: `// Cartão holográfico: inclinação, arco-íris e reflexo que seguem o ponteiro, com molas (sem biblioteca).
const options = {
  maxTilt: ${max}, // graus da maior inclinação
  foil: ${foil}, // força do arco-íris, de 0 a 1
  glare: ${glare}, // força do reflexo sob o ponteiro, de 0 a 1
}

const FOLLOW = { stiffness: 170, damping: 18, mass: 0.6 } // posição, como no React
const LIGHT = { stiffness: 120, damping: 20, mass: 1 } // brilho

function holoCard(root, opts = options) {
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  root.style.setProperty('--tilt', String(opts.maxTilt))
  root.style.setProperty('--foil', String(opts.foil))
  root.style.setProperty('--glare', String(opts.glare))
  const springs = { x: FOLLOW, y: FOLLOW, light: LIGHT }
  const now = { x: 0.5, y: 0.5, light: 0 }
  const vel = { x: 0, y: 0, light: 0 }
  const goal = { x: 0.5, y: 0.5, light: 0 }
  let frame = 0
  let last = 0
  const paint = () => {
    for (const k in now) root.style.setProperty('--' + k, now[k].toFixed(4))
  }

  function step(time) {
    const dt = Math.min(0.032, (time - last) / 1000)
    last = time
    let moving = false
    for (const k in now) {
      const s = springs[k]
      vel[k] += ((-s.stiffness * (now[k] - goal[k]) - s.damping * vel[k]) / s.mass) * dt
      now[k] += vel[k] * dt
      if (Math.abs(now[k] - goal[k]) > 0.0005 || Math.abs(vel[k]) > 0.001) moving = true
      else {
        now[k] = goal[k]
        vel[k] = 0
      }
    }
    paint()
    frame = moving ? requestAnimationFrame(step) : 0
  }
  function go() {
    if (reduce()) {
      Object.assign(now, goal) // sem mola: a luz muda na hora e o cartão fica reto (o CSS zera a inclinação)
      paint()
      return
    }
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(step)
  }

  const clamp01 = (v) => Math.min(1, Math.max(0, v))
  const track = (e) => {
    const r = root.getBoundingClientRect()
    goal.x = clamp01((e.clientX - r.left) / r.width)
    goal.y = clamp01((e.clientY - r.top) / r.height)
    goal.light = 1
    go()
  }
  const reset = () => {
    Object.assign(goal, { x: 0.5, y: 0.5, light: 0 })
    go()
  }
  root.addEventListener('pointermove', track)
  root.addEventListener('pointerdown', track)
  root.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && reset())
  root.addEventListener('pointerleave', reset)
  root.addEventListener('pointercancel', reset)
}

document.querySelectorAll('[data-holo-card]').forEach((root) => holoCard(root))
`,
  }
}
