import type { VanillaPort } from '../../types'
import { escapeHtml, srOnlyCss } from './html-text'

/**
 * Letras vazadas em HTML, CSS e JavaScript puro (porte de OutlineLetters.tsx): perto do mouse, as letras perdem
 * o preenchimento e mostram o contorno tracejado. Duas cópias do mesmo texto em SVG ficam empilhadas; a de cima,
 * preenchida, é recortada por uma máscara circular que segue o ponteiro (variáveis CSS, sem laço de quadros).
 * O texto é lido uma vez; com movimento reduzido, fica preenchido.
 */
export const outlineLettersPort: VanillaPort = (p) => {
  const text = escapeHtml(String(p.text ?? 'Vetor'))
  const dash = Number(p.dash ?? 4)
  const word = `<text x="50%" y="55%" text-anchor="middle" dominant-baseline="middle" font-size="110" font-weight="700" letter-spacing="-3">${text}</text>`
  return {
    html: `<div class="outline-letters" data-outline-letters>
  <span class="outline-letters__sr">${text}</span>
  <svg class="outline-letters__outline" viewBox="0 0 560 160" aria-hidden="true" stroke-width="1.5"${dash ? ` stroke-dasharray="${dash} ${dash / 2}"` : ''}>
    ${word}
  </svg>
  <svg class="outline-letters__fill" viewBox="0 0 560 160" aria-hidden="true">
    ${word}
  </svg>
</div>`,
    css: `.outline-letters {
  position: relative;
  width: min(560px, 100%);
  max-width: 100%;
  font-family: system-ui, sans-serif;
  touch-action: pan-y;
  user-select: none;
}
${srOnlyCss('.outline-letters__sr')}
.outline-letters svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}
.outline-letters__outline {
  fill: none;
  stroke: #e6d800;
}
.outline-letters__fill {
  position: absolute;
  inset: 0;
  fill: #fafafa;
  -webkit-mask-image: radial-gradient(circle var(--r, 0px) at var(--x, 50%) var(--y, 50%), transparent 70%, #000 100%);
  mask-image: radial-gradient(circle var(--r, 0px) at var(--x, 50%) var(--y, 50%), transparent 70%, #000 100%);
}`,
    js: `// Letras vazadas: uma máscara circular segue o ponteiro e revela o contorno (sem biblioteca).
const options = {
  reach: ${Number(p.reach ?? 90)}, // px em volta do ponteiro onde as letras viram contorno
}

function outlineLetters(root, opts = options) {
  const fill = root.querySelector('.outline-letters__fill')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  root.addEventListener('pointermove', (e) => {
    if (reduce.matches) return
    const r = root.getBoundingClientRect()
    const k = r.width / (root.offsetWidth || r.width)
    fill.style.setProperty('--x', (e.clientX - r.left) / k + 'px')
    fill.style.setProperty('--y', (e.clientY - r.top) / k + 'px')
    fill.style.setProperty('--r', opts.reach + 'px')
  })
  root.addEventListener('pointerleave', () => fill.style.setProperty('--r', '0px'))
}

document.querySelectorAll('[data-outline-letters]').forEach((root) => outlineLetters(root))
`,
  }
}
