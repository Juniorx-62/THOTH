import type { VanillaPort } from '../../types'

/**
 * Botão magnético em HTML, CSS e JavaScript puro (porte de MagneticButton.tsx): o botão é puxado na direção
 * do cursor por uma mola (rigidez 260, amortecimento 18, massa 0,6, como no React) e volta ao sair. O toque
 * não tem "passar o mouse": o botão fica parado. Com movimento reduzido, não se move.
 */
export const magneticButtonPort: VanillaPort = (p) => ({
  html: `<button type="button" class="magnetic-button" data-magnetic>Passe o mouse perto</button>`,
  css: `.magnetic-button {
  padding: 12px 24px;
  border: 0;
  border-radius: 999px;
  background: #fff21a;
  color: #171717;
  font: 500 14px/1.2 system-ui, sans-serif;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3);
  cursor: pointer;
  will-change: transform;
}
.magnetic-button:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}`,
  js: `// Botão magnético: uma mola puxa o botão na direção do cursor (sem biblioteca).
const options = {
  strength: ${Number(p.strength ?? 0.3)}, // 0 fica parado; 0.5 percorre metade da distância
  spring: { stiffness: 260, damping: 18, mass: 0.6 },
}

function magnetic(button, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const pos = { x: 0, y: 0 }
  const vel = { x: 0, y: 0 }
  const target = { x: 0, y: 0 }
  let frame = 0
  let last = 0

  // Um passo da mola por quadro: força = -rigidez × distância - amortecimento × velocidade.
  const step = (now) => {
    const dt = Math.min((now - last) / 1000, 1 / 30)
    last = now
    const { stiffness, damping, mass } = opts.spring
    for (const k of ['x', 'y']) {
      const force = -stiffness * (pos[k] - target[k]) - damping * vel[k]
      vel[k] += (force / mass) * dt
      pos[k] += vel[k] * dt
    }
    button.style.transform = 'translate(' + pos.x.toFixed(2) + 'px, ' + pos.y.toFixed(2) + 'px)'
    const resting = Math.abs(pos.x - target.x) < 0.05 && Math.abs(pos.y - target.y) < 0.05 && Math.abs(vel.x) < 0.05 && Math.abs(vel.y) < 0.05
    if (resting) {
      frame = 0
      button.style.transform = target.x || target.y ? 'translate(' + target.x + 'px, ' + target.y + 'px)' : ''
      return
    }
    frame = requestAnimationFrame(step)
  }
  const run = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(step)
  }

  button.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || reduce.matches) return
    const r = button.getBoundingClientRect()
    // A posição de repouso, sem o deslocamento atual: o centro não "foge" do cursor.
    target.x = (e.clientX - (r.left - pos.x + r.width / 2)) * opts.strength
    target.y = (e.clientY - (r.top - pos.y + r.height / 2)) * opts.strength
    run()
  })
  button.addEventListener('pointerleave', () => {
    target.x = 0
    target.y = 0
    run()
  })
}

document.querySelectorAll('[data-magnetic]').forEach((button) => magnetic(button))
`,
})
