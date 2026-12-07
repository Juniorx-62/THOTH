import type { VanillaPort } from '../../types'
import { escapeHtml, srOnlyCss } from './html-text'

/**
 * Letreiro com velocidade em HTML, CSS e JavaScript puro (porte de VelocityMarquee.tsx): faixas de texto correm
 * para os lados, cada uma num sentido, e aceleram enquanto a caixa rola; rolando para cima, viram de sentido.
 * A velocidade da rolagem passa por uma mola (rigidez 400, amortecimento 50, como no React) antes de virar
 * aceleração. O laço descansa fora da tela. Com movimento reduzido, as faixas ficam paradas.
 */
export const velocityMarqueePort: VanillaPort = (p) => {
  const rows = String(p.rows ?? 'Rolagem com ritmo ✦, Mais rápido quando você rola ✦')
    .split(',')
    .map((r) => r.trim())
    .filter(Boolean)
  return {
    html: `<div class="velocity-marquee" data-velocity-marquee tabindex="0" aria-label="Faixas de texto com rolagem. Role para acelerar.">
  <div class="velocity-marquee__track">
    <div class="velocity-marquee__stage">
${rows
  .map(
    (row) => `      <p class="velocity-marquee__row">
        <span class="velocity-marquee__sr">${escapeHtml(row)}</span>
        <span class="velocity-marquee__strip" aria-hidden="true">${Array.from({ length: 4 }, () => `<span>${escapeHtml(row)}</span>`).join('')}</span>
      </p>`,
  )
  .join('\n')}
    </div>
  </div>
</div>`,
    css: `.velocity-marquee {
  width: min(560px, 100%);
  max-width: 100%;
  height: 224px;
  overflow-y: auto;
  border: 1px solid #404040;
  border-radius: 16px;
  background: #171717;
  outline: none;
  font-family: system-ui, sans-serif;
}
.velocity-marquee:focus-visible {
  box-shadow: 0 0 0 2px #e6d800;
}
.velocity-marquee__track {
  height: 400%;
}
.velocity-marquee__stage {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  height: 224px;
  overflow: hidden;
}
.velocity-marquee__row {
  margin: 0;
  overflow: hidden;
  white-space: nowrap;
}
${srOnlyCss('.velocity-marquee__sr')}
.velocity-marquee__strip {
  display: inline-block;
  font-size: 30px;
  line-height: 36px;
  font-weight: 600;
  letter-spacing: -0.025em;
  color: #fafafa;
}
.velocity-marquee__strip span {
  padding-right: 24px;
}`,
    js: `// Letreiro com velocidade: as faixas correm sozinhas e aceleram com a rolagem da caixa (sem biblioteca).
const options = {
  speed: ${Number(p.speed ?? 6)}, // ritmo parado, em % de uma frase por segundo
  boost: ${Number(p.boost ?? 4)}, // quanto uma rolagem rápida acelera
  spring: { stiffness: 400, damping: 50, mass: 1 }, // suaviza a velocidade da rolagem
}
const STEP = 1 / 120 // passo da mola, em segundos

function velocityMarquee(box, opts = options) {
  const strips = [...box.querySelectorAll('.velocity-marquee__strip')]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  // Cada faixa: posição em % e sentido atual (1 ou -1); as faixas ímpares andam ao contrário.
  const rows = strips.map((el, i) => ({ el, x: 0, direction: 1, speed: opts.speed * (i % 2 ? -1 : 1) }))
  let lastTop = box.scrollTop
  let velocity = 0 // velocidade da rolagem suavizada, em px/s
  let springVel = 0
  let frame = 0
  let last = 0
  let visible = true

  const tick = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
    last = now
    // Velocidade crua da rolagem neste quadro, depois a mola.
    const raw = (box.scrollTop - lastTop) / dt
    lastTop = box.scrollTop
    const { stiffness, damping, mass } = opts.spring
    // Subpassos fixos de 1/120 s: um passo único de até 0,05 s diverge com esta mola (damping·dt > 2).
    for (let left = dt; left > 1e-9; left -= STEP) {
      const h = Math.min(STEP, left)
      springVel += ((-stiffness * (velocity - raw) - damping * springVel) / mass) * h
      velocity += springVel * h
    }
    // -1000 px/s vira -boost; 1000 px/s vira +boost (sem limite, como no React).
    const f = (velocity / 1000) * opts.boost
    for (const row of rows) {
      if (f < 0) row.direction = -1
      else if (f > 0) row.direction = 1
      const move = row.speed * row.direction * (1 + Math.abs(f)) * dt
      // Uma frase é 25% da faixa (quatro cópias): dá a volta dentro dela.
      row.x = (((row.x - move) % 25) - 25) % 25
      row.el.style.transform = 'translateX(' + row.x.toFixed(3) + '%)'
    }
    frame = requestAnimationFrame(tick)
  }
  // Roda só na tela, com a aba à vista e sem movimento reduzido.
  const sync = () => {
    const run = visible && !document.hidden && !reduce.matches
    if (run && !frame) {
      last = 0
      lastTop = box.scrollTop
      frame = requestAnimationFrame(tick)
    } else if (!run && frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(box)
  document.addEventListener('visibilitychange', sync)
  reduce.addEventListener('change', sync)
  sync()
}

document.querySelectorAll('[data-velocity-marquee]').forEach((box) => velocityMarquee(box))
`,
  }
}
