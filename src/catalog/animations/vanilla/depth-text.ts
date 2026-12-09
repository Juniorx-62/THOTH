import type { VanillaPort } from '../../types'

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Texto em profundidade em HTML, CSS e JavaScript puro (porte de DepthText.tsx): cópias da palavra empilhadas em
 * 3D atrás dela, sumindo na cor de destaque para o fundo, e o bloco inteiro se inclina na direção do mouse com uma
 * mola (rigidez 160, amortecimento 18, como no React), integrada num laço de quadros que só roda enquanto há
 * movimento. Só a cópia da frente é lida por leitores de tela. Com movimento reduzido, o bloco fica num ângulo fixo.
 */
export const depthTextPort: VanillaPort = (p) => {
  const text = escape(String(p.text ?? 'Relevo'))
  const layers = Math.max(1, Math.round(Number(p.layers ?? 14)))
  const depth = Number(p.depth ?? 2)
  return {
    html: `<div class="depth-text" data-depth-text>
  <p class="depth-text__block">
${Array.from({ length: layers }, (_, i) => `    <span class="depth-text__layer" aria-hidden="true" style="transform: translateZ(${-(i + 1) * depth}px); opacity: ${+(0.9 - (i / layers) * 0.75).toFixed(3)}">${text}</span>`).join('\n')}
    <span class="depth-text__front">${text}</span>
  </p>
</div>`,
    css: `.depth-text {
  display: grid;
  place-items: center;
  max-width: 100%;
  padding: 40px 32px;
  box-sizing: border-box;
  perspective: 900px;
  font-family: system-ui, sans-serif;
}
.depth-text__block {
  position: relative;
  margin: 0;
  font-size: clamp(48px, 9vw, 72px);
  line-height: 1;
  font-weight: 600;
  letter-spacing: -0.025em;
  transform: rotateX(10deg) rotateY(-14deg);
  transform-style: preserve-3d;
}
.depth-text__layer {
  position: absolute;
  inset: 0;
  color: #fff21a;
}
.depth-text__front {
  position: relative;
  color: #f6f6f0;
}`,
    js: `// Texto em profundidade: cópias empilhadas em 3D que se inclinam para o mouse, com mola (sem biblioteca).
const options = {
  tilt: ${Number(p.tilt ?? 18)}, // graus da maior inclinação
  layers: ${layers}, // cópias atrás da palavra (o HTML já sai com elas)
  depth: ${depth}, // px entre as cópias
  stiffness: 160, // mola, como no React
  damping: 18,
}

const REST = { x: 10, y: -14 } // ângulo de repouso, em graus

function depthText(box, opts = options) {
  const block = box.querySelector('.depth-text__block')
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const now = { ...REST }
  const vel = { x: 0, y: 0 }
  const goal = { ...REST }
  let frame = 0
  let last = 0
  const paint = () => (block.style.transform = 'rotateX(' + now.x.toFixed(2) + 'deg) rotateY(' + now.y.toFixed(2) + 'deg)')

  function step(time) {
    const dt = Math.min(0.032, (time - last) / 1000)
    last = time
    let moving = false
    for (const k of ['x', 'y']) {
      vel[k] += (-opts.stiffness * (now[k] - goal[k]) - opts.damping * vel[k]) * dt
      now[k] += vel[k] * dt
      if (Math.abs(now[k] - goal[k]) > 0.01 || Math.abs(vel[k]) > 0.05) moving = true
      else {
        now[k] = goal[k]
        vel[k] = 0
      }
    }
    paint()
    frame = moving ? requestAnimationFrame(step) : 0
  }
  function go() {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(step)
  }

  box.addEventListener('pointermove', (e) => {
    if (reduce() || e.pointerType !== 'mouse') return
    const r = box.getBoundingClientRect()
    goal.y = ((e.clientX - r.left) / r.width - 0.5) * 2 * opts.tilt
    goal.x = -((e.clientY - r.top) / r.height - 0.5) * 2 * opts.tilt
    go()
  })
  box.addEventListener('pointerleave', () => {
    Object.assign(goal, REST)
    if (!reduce()) go()
  })
}

document.querySelectorAll('[data-depth-text]').forEach((box) => depthText(box))
`,
  }
}
