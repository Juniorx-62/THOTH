import type { VanillaPort } from '../../types'

/**
 * Inclinação 3D em HTML, CSS e JavaScript puro (porte de TiltCard.tsx): o cartão se inclina na direção do
 * cursor com uma mola (rigidez 220, amortecimento 20, massa 0,5, como no React), com um reflexo que acompanha
 * o ponteiro; o título flutua 40 px acima do cartão (translateZ). O toque não tem "passar o mouse": o cartão
 * fica reto. Com movimento reduzido, o cartão fica reto e só o reflexo se move.
 */
export const tilt3dPort: VanillaPort = (p) => ({
  html: `<div class="tilt-3d">
  <div class="tilt-3d__card" data-tilt>
    <span class="tilt-3d__label">THOTH · Pro</span>
    <span class="tilt-3d__title">Incline com o mouse</span>
    <span class="tilt-3d__number">•••• 4242</span>
    <span class="tilt-3d__glare" aria-hidden="true"></span>
  </div>
</div>`,
  css: `.tilt-3d {
  max-width: 100%;
  padding: 32px;
  box-sizing: border-box;
  perspective: 900px;
}
.tilt-3d__card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 256px;
  max-width: 100%;
  height: 176px;
  box-sizing: border-box;
  overflow: hidden;
  padding: 20px;
  border: 1px solid #404040;
  border-radius: 16px;
  background: #1c1c1c;
  box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.45);
  font-family: system-ui, sans-serif;
  transform-style: preserve-3d;
  will-change: transform;
}
.tilt-3d__label {
  font: 10px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #a3a3a3;
}
.tilt-3d__title {
  transform: translateZ(40px);
  font-size: 20px;
  line-height: 28px;
  font-weight: 600;
  letter-spacing: -0.025em;
  color: #fafafa;
}
.tilt-3d__number {
  font: 12px/16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: #d4d4d4;
}
.tilt-3d__glare {
  position: absolute;
  inset: 0;
  pointer-events: none;
}`,
  js: `// Inclinação 3D: uma mola inclina o cartão na direção do cursor; o reflexo segue o ponteiro (sem biblioteca).
const options = {
  maxTilt: ${Number(p.max ?? 12)}, // graus da maior inclinação
  glare: ${Number(p.glare ?? 0.18)}, // força do reflexo, de 0 a 1
  spring: { stiffness: 220, damping: 20, mass: 0.5 },
}

function tilt(card, opts = options) {
  const glare = card.querySelector('.tilt-3d__glare')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  // Ponteiro sobre o cartão de 0 a 1 (0.5 é o centro); rotação atual, velocidade e destino.
  const pointer = { x: 0.5, y: 0.5 }
  const rot = { x: 0, y: 0 }
  const vel = { x: 0, y: 0 }
  const target = { x: 0, y: 0 }
  let frame = 0
  let last = 0

  const paintGlare = () => {
    glare.style.background = 'radial-gradient(circle at ' + pointer.x * 100 + '% ' + pointer.y * 100 + '%, rgb(255 255 255 / ' + opts.glare + '), transparent 55%)'
  }
  // Um passo da mola por quadro: força = -rigidez × distância - amortecimento × velocidade.
  const step = (now) => {
    const dt = Math.min((now - last) / 1000, 1 / 30)
    last = now
    const { stiffness, damping, mass } = opts.spring
    for (const k of ['x', 'y']) {
      vel[k] += ((-stiffness * (rot[k] - target[k]) - damping * vel[k]) / mass) * dt
      rot[k] += vel[k] * dt
    }
    const resting = Math.abs(rot.x - target.x) < 0.01 && Math.abs(rot.y - target.y) < 0.01 && Math.abs(vel.x) < 0.01 && Math.abs(vel.y) < 0.01
    if (resting) {
      rot.x = target.x
      rot.y = target.y
      vel.x = vel.y = 0
      frame = 0
    }
    card.style.transform = rot.x || rot.y ? 'rotateX(' + rot.x.toFixed(3) + 'deg) rotateY(' + rot.y.toFixed(3) + 'deg)' : ''
    if (!resting) frame = requestAnimationFrame(step)
  }
  const aim = () => {
    // Movimento reduzido: o cartão fica reto.
    const tiltMax = reduce.matches ? 0 : opts.maxTilt
    target.x = (0.5 - pointer.y) * 2 * tiltMax
    target.y = (pointer.x - 0.5) * 2 * tiltMax
    paintGlare()
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
  }

  card.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
    const r = card.getBoundingClientRect()
    pointer.x = (e.clientX - r.left) / r.width
    pointer.y = (e.clientY - r.top) / r.height
    aim()
  })
  card.addEventListener('pointerleave', () => {
    pointer.x = 0.5
    pointer.y = 0.5
    aim()
  })
  paintGlare()
}

document.querySelectorAll('[data-tilt]').forEach((card) => tilt(card))
`,
})
