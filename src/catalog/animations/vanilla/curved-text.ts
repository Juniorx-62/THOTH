import type { VanillaPort } from '../../types'

const PATHS: Record<string, string> = {
  wave: 'M0 110 C 150 20, 300 20, 450 110 S 750 200, 900 110 S 1200 20, 1350 110',
  arc: 'M0 40 Q 675 260 1350 40',
  line: 'M0 110 L 1350 110',
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * Texto em curva em HTML, CSS e JavaScript puro (porte de CurvedText.tsx): uma frase corre sem parar ao longo de
 * uma curva SVG, com as letras dobrando junto (textPath, então cada letra mantém a sua largura). O texto é a frase
 * repetida; um laço de quadros move o startOffset e dá a volta a cada frase, sem emenda. Desacelera com o mouse em
 * cima e para fora da tela e com movimento reduzido. Leitores de tela ouvem a frase uma vez.
 */
export const curvedTextPort: VanillaPort = (p) => {
  const text = String(p.text ?? 'Feito no Brasil ✦ ')
  const shape = PATHS[String(p.shape)] ? String(p.shape) : 'wave'
  const safe = escape(text)
  return {
    html: `<div class="curved-text" data-curved-text>
  <span class="curved-text__sr">${safe}</span>
  <svg viewBox="0 0 1350 220" aria-hidden="true" focusable="false">
    <defs><path id="curved-text-path" d="${PATHS[shape]}" /></defs>
    <text><textPath href="#curved-text-path" startOffset="0"><tspan>${safe}</tspan>${safe.repeat(8)}</textPath></text>
  </svg>
</div>`,
    css: `.curved-text {
  width: min(680px, 100%);
  max-width: 100%;
  font-family: system-ui, sans-serif;
}
.curved-text svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}
.curved-text text {
  fill: #f6f6f0;
  font-size: 48px;
  font-weight: 600;
  letter-spacing: -0.032em;
  text-transform: uppercase;
}
.curved-text__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}`,
    js: `// Texto em curva: a frase corre pelo caminho SVG sem emenda (laço de quadros, sem biblioteca).
const options = {
  speed: ${Number(p.speed ?? 60)}, // px por segundo
  direction: '${p.direction === 'right' ? 'right' : 'left'}', // 'left' ou 'right'
  hoverSpeed: ${Number(p.hoverSpeed ?? 0.3)}, // ritmo com o mouse em cima: 0 para, 1 não muda
}

function curvedText(root, opts = options) {
  const path = root.querySelector('textPath')
  const measure = root.querySelector('tspan')
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  let frame = 0
  let last = 0
  let offset = 0
  let pace = 1
  let hovered = false
  let visible = true

  function tick(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
    last = now
    const unit = measure.getComputedTextLength() || 300
    // O ritmo vai suavemente até o alvo (mais lento com o mouse em cima).
    pace += ((hovered ? opts.hoverSpeed : 1) - pace) * (1 - Math.exp(-dt * 4))
    offset += opts.speed * pace * dt * (opts.direction === 'left' ? -1 : 1)
    offset = ((offset % unit) - unit) % unit
    path.setAttribute('startOffset', offset.toFixed(1))
    frame = !reduce() && visible && !document.hidden ? requestAnimationFrame(tick) : 0
    if (!frame) last = 0
  }
  function wake() {
    if (!frame && !reduce() && visible && !document.hidden) frame = requestAnimationFrame(tick)
  }

  root.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && (hovered = true))
  root.addEventListener('pointerleave', () => (hovered = false))
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    wake()
  }).observe(root)
  document.addEventListener('visibilitychange', wake)
  wake()
}

document.querySelectorAll('[data-curved-text]').forEach((root) => curvedText(root))
`,
  }
}
