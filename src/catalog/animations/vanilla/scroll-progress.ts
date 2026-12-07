import type { VanillaPort } from '../../types'

const LINES = 14

/**
 * Progresso da rolagem em HTML, CSS e JavaScript puro (porte de ScrollProgress.tsx): uma barra acompanha
 * quanto do artigo já foi lido. Com "Suavizar", uma mola (rigidez 200, amortecimento 30, como no React)
 * tira os trancos da roda do mouse. Com movimento reduzido, a barra segue a rolagem exatamente.
 */
export const scrollProgressPort: VanillaPort = (p) => ({
  html: `<div class="scroll-progress" data-scroll-progress>
  <div class="scroll-progress__track" role="progressbar" aria-label="Progresso da leitura" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
    <div class="scroll-progress__bar"></div>
  </div>
  <div class="scroll-progress__article" tabindex="0" role="region" aria-label="Artigo com rolagem">
    <p>Progresso da leitura · <span data-percent>0</span>%</p>
${Array.from({ length: LINES }, (_, i) => `    <span class="scroll-progress__line" style="width: ${60 + ((i * 37) % 40)}%"></span>`).join('\n')}
  </div>
</div>`,
  css: `.scroll-progress {
  position: relative;
  width: 288px;
  max-width: 100%;
  overflow: hidden;
  border: 1px solid #2a2a2a;
  border-radius: 12px;
  background: #171717;
  font: 14px/1.4 system-ui, sans-serif;
  color: #fafafa;
}
.scroll-progress__track {
  height: 4px;
  background: #262626;
}
.scroll-progress__bar {
  height: 100%;
  background: #e6d800;
  transform: scaleX(0);
  transform-origin: left;
}
.scroll-progress__article {
  height: 224px;
  overflow-y: auto;
  padding: 16px;
}
.scroll-progress__article:focus-visible {
  outline: 2px solid #e6d800;
  outline-offset: -2px;
}
.scroll-progress__article p {
  margin: 0 0 12px;
  font-weight: 500;
}
.scroll-progress__line {
  display: block;
  height: 8px;
  margin-bottom: 10px;
  border-radius: 999px;
  background: #262626;
}`,
  js: `// Progresso da rolagem: a barra acompanha quanto do artigo foi lido (sem biblioteca).
const options = {
  smooth: ${Boolean(p.smooth)}, // suaviza com uma mola
  spring: { stiffness: 200, damping: 30, mass: 1 },
}

function scrollProgress(root, opts = options) {
  const article = root.querySelector('.scroll-progress__article')
  const bar = root.querySelector('.scroll-progress__bar')
  const track = root.querySelector('[role="progressbar"]')
  const label = root.querySelector('[data-percent]')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let shown = 0
  let velocity = 0
  let target = 0
  let frame = 0
  let last = 0

  const paint = (v) => {
    bar.style.transform = 'scaleX(' + v.toFixed(4) + ')'
  }
  const step = (now) => {
    const dt = Math.min((now - last) / 1000, 1 / 30)
    last = now
    const { stiffness, damping, mass } = opts.spring
    velocity += ((-stiffness * (shown - target) - damping * velocity) / mass) * dt
    shown += velocity * dt
    if (Math.abs(shown - target) < 0.0005 && Math.abs(velocity) < 0.0005) {
      shown = target
      frame = 0
      paint(shown)
      return
    }
    paint(shown)
    frame = requestAnimationFrame(step)
  }
  const update = () => {
    const max = article.scrollHeight - article.clientHeight
    target = max > 0 ? article.scrollTop / max : 0
    const percent = Math.round(target * 100)
    track.setAttribute('aria-valuenow', String(percent))
    label.textContent = String(percent)
    // Sem suavização, ou com movimento reduzido, a barra segue a rolagem exatamente.
    if (!opts.smooth || reduce.matches) {
      shown = target
      velocity = 0
      paint(shown)
      return
    }
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
  }
  article.addEventListener('scroll', update, { passive: true })
  update()
}

document.querySelectorAll('[data-scroll-progress]').forEach((root) => scrollProgress(root))
`,
})
