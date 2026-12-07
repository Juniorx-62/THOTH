import type { VanillaPort } from '../../types'

/**
 * Explosão de curtida em HTML, CSS e JavaScript puro (porte de LikeBurst.tsx): ao curtir, o coração salta de 40%
 * de volta ao tamanho, passando dele com a mola (já calculada como linear()), e um anel de partículas voa para
 * fora e encolhe (Web Animations API). Só curtir comemora; descurtir apenas troca o ícone. O botão diz o estado
 * com aria-pressed. Com movimento reduzido, o ícone troca sem salto nem partículas.
 */
export const likeBurstPort: VanillaPort = (p, t) => ({
  html: `<button type="button" class="like-burst" data-like-burst aria-pressed="false" aria-label="Curtir">
  <svg class="like-burst__heart" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2 8.69444C2 13.0348 7.58942 17.858 10.4107 19.9677C11.3601 20.6776 12.6399 20.6776 13.5893 19.9677C16.4106 17.858 22 13.0348 22 8.69444C22 5.82563 19.8947 3.5 17 3.5C15.5 3.5 14 4 12 6C10 4 8.5 3.5 7 3.5C4.10526 3.5 2 5.82563 2 8.69444Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" />
  </svg>
</button>`,
  css: `.like-burst {
  position: relative;
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  padding: 0;
  border: 1px solid #3a3a3a;
  border-radius: 999px;
  background: #1c1c1c;
  cursor: pointer;
}
.like-burst:focus-visible {
  outline: 2px solid #e6d800;
  outline-offset: 2px;
}
.like-burst__heart {
  width: 28px;
  height: 28px;
  fill: none;
  color: #a3a3a3;
}
.like-burst[aria-pressed='true'] .like-burst__heart {
  fill: #ef4444;
  color: #ef4444;
}
.like-burst__particle {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 6px;
  height: 6px;
  margin: -3px 0 0 -3px;
  border-radius: 999px;
  background: #ef4444;
  pointer-events: none;
}`,
  js: `// Explosão de curtida: o coração salta e solta partículas ao curtir (Web Animations API, sem biblioteca).
const options = {
  particles: ${Number(p.particles ?? 8)}, // 0 desliga as partículas
  distance: 34, // px que as partículas voam
  duration: ${t.duration}, // ms do salto do coração
  easing: '${t.easing}', // uma mola já vem como linear()
  particleDuration: ${Number(p.duration ?? 520)}, // ms das partículas
  particleEasing: 'cubic-bezier(0.16, 1, 0.3, 1)', // as partículas sempre freiam no fim
}

function likeBurst(button, opts = options) {
  const heart = button.querySelector('.like-burst__heart')
  const particles = []

  const clearParticles = () => particles.splice(0).forEach((dot) => dot.remove())

  button.addEventListener('click', () => {
    const liked = button.getAttribute('aria-pressed') !== 'true'
    button.setAttribute('aria-pressed', String(liked))
    button.setAttribute('aria-label', liked ? 'Descurtir' : 'Curtir')
    heart.getAnimations().forEach((a) => a.cancel())
    clearParticles()
    button.dispatchEvent(new CustomEvent('likechange', { detail: { liked }, bubbles: true }))
    // Descurtir só troca o ícone; com movimento reduzido, curtir também.
    if (!liked || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    heart.animate([{ transform: 'scale(0.4)' }, { transform: 'none' }], { duration: opts.duration, easing: opts.easing })
    for (let i = 0; i < opts.particles; i++) {
      const a = (i / opts.particles) * Math.PI * 2
      const dot = document.createElement('span')
      dot.className = 'like-burst__particle'
      dot.setAttribute('aria-hidden', 'true')
      button.append(dot)
      particles.push(dot)
      const x = (Math.cos(a) * opts.distance).toFixed(2)
      const y = (Math.sin(a) * opts.distance).toFixed(2)
      dot
        .animate(
          [
            { transform: 'translate(0, 0) scale(1)', opacity: 1 },
            { transform: 'translate(' + x + 'px, ' + y + 'px) scale(0.4)', opacity: 0 },
          ],
          { duration: opts.particleDuration, easing: opts.particleEasing, fill: 'forwards' },
        )
        .finished.then(() => dot.remove(), () => {})
    }
  })
}

document.querySelectorAll('[data-like-burst]').forEach((button) => likeBurst(button))
`,
})
