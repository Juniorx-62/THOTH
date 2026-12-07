import type { VanillaPort } from '../../types'
import { sampleCardCss, sampleCardHtml } from './sample-card'

/**
 * Deslizar para dispensar em HTML, CSS e JavaScript puro (porte de SwipeDismiss.tsx): um pequeno recuo de
 * 10 px (180 ms) e depois um arremesso rápido para o lado, girando 4° e sumindo, além de uma borda recortada
 * (Web Animations API). Com movimento reduzido, o cartão só esmaece.
 */
export const swipeDismissPort: VanillaPort = (_p, t) => ({
  html: `<div class="swipe-dismiss">
  <div data-swipe-dismiss>
${sampleCardHtml('    ')}
  </div>
</div>
<button type="button" class="replay" data-swipe-replay>Repetir</button>`,
  css: `/* O cartão sai por uma borda recortada. */
.swipe-dismiss {
  max-width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  padding: 16px 32px;
}
${sampleCardCss}`,
  js: `// Deslizar para dispensar: recuo e arremesso para o lado (Web Animations API, sem biblioteca).
const options = {
  delay: ${t.delay}, // ms na tela antes do recuo
  windUp: 180, // ms do recuo
  duration: ${t.duration}, // ms do arremesso
  easing: '${t.easing}', // curva que acelera
}

function swipeDismiss(card, opts = options) {
  card.getAnimations().forEach((a) => a.cancel())
  // Movimento reduzido: só esmaece.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return card.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: opts.delay, fill: 'both' }).finished.catch(() => {})
  }
  // 1. Recuo: 10 px na direção contrária.
  const windUp = card.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }], {
    duration: opts.windUp,
    delay: opts.delay,
    easing: 'ease-out',
    fill: 'both',
  })
  // 2. Arremesso: vai 260 px para o lado, gira 4° e some.
  return windUp.finished.then(
    () =>
      card.animate(
        [
          { transform: 'translateX(-10px) rotate(0deg)', opacity: 1 },
          { transform: 'translateX(260px) rotate(4deg)', opacity: 0 },
        ],
        { duration: opts.duration, easing: opts.easing, fill: 'forwards' },
      ).finished,
    () => {},
  ).catch(() => {}) // "Repetir" no meio cancela a animação: não é erro.
}

document.querySelectorAll('[data-swipe-dismiss]').forEach((card) => swipeDismiss(card))

// Botão "Repetir" do exemplo (opcional): o cartão volta e é dispensado de novo.
document.querySelector('[data-swipe-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-swipe-dismiss]').forEach((card) => swipeDismiss(card))
})
`,
})
