import type { VanillaPort } from '../../types'

/**
 * Ondulação em HTML, CSS e JavaScript puro (porte de Ripple.tsx): cada toque no botão faz um anel crescer a
 * partir do ponto exato tocado (Web Animations API). Vários anéis podem se sobrepor; cada um se remove ao
 * sumir. Com movimento reduzido, o anel só esmaece, já no tamanho final.
 */
export const ripplePort: VanillaPort = (p, t) => ({
  html: `<button type="button" class="ripple" data-ripple>Clique em qualquer lugar</button>`,
  css: `.ripple {
  position: relative;
  width: 256px;
  max-width: 100%;
  height: 56px;
  overflow: hidden;
  border: 1px solid #3a3a3a;
  border-radius: 12px;
  background: #1c1c1c;
  color: #fafafa;
  font: 500 14px/1.4 system-ui, sans-serif;
  cursor: pointer;
}
.ripple:focus-visible {
  outline: 2px solid #e6d800;
  outline-offset: 2px;
}
/* Cada anel: 16 px, centrado no ponto do toque. */
.ripple__ring {
  position: absolute;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  background: rgb(255 242 26 / 0.4);
  pointer-events: none;
}`,
  js: `// Ondulação: um anel cresce a partir do ponto tocado (Web Animations API, sem biblioteca).
const options = {
  size: ${Number(p.size ?? 24)}, // quantas vezes o anel cresce (parte de 16 px)
  duration: ${t.duration}, // ms de cada anel
  delay: ${t.delay}, // ms
  easing: '${t.easing}',
}

function ripple(button, opts = options) {
  button.addEventListener('pointerdown', (e) => {
    const r = button.getBoundingClientRect()
    const ring = document.createElement('span')
    ring.className = 'ripple__ring'
    ring.setAttribute('aria-hidden', 'true')
    // Dividido pela escala: num contêiner reduzido, o pixel da tela não é o do elemento.
    const k = r.width / (button.offsetWidth || r.width) || 1
    ring.style.left = (e.clientX - r.left) / k + 'px'
    ring.style.top = (e.clientY - r.top) / k + 'px'
    button.append(ring)
    const center = 'translate(-50%, -50%) '
    // Movimento reduzido: o anel já nasce no tamanho final e só esmaece.
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) ring.style.transform = center + 'scale(' + opts.size + ')'
    const frames = reduce
      ? [{ opacity: 0.6 }, { opacity: 0 }]
      : [
          { transform: center + 'scale(0)', opacity: 0.6 },
          { transform: center + 'scale(' + opts.size + ')', opacity: 0 },
        ]
    ring
      .animate(frames, { duration: opts.duration, delay: opts.delay, easing: opts.easing, fill: 'both' })
      .finished.then(() => ring.remove(), () => ring.remove())
  })
}

document.querySelectorAll('[data-ripple]').forEach((button) => ripple(button))
`,
})
