import type { VanillaPort } from '../../types'
import { sampleCardCss, sampleCardHtml } from './sample-card'

/**
 * Desaparecer em HTML, CSS e JavaScript puro (porte de FadeOut.tsx): depois do tempo na tela, o cartão some,
 * desce um pouco e encolhe para 98%, acelerando (Web Animations API), e sai da página. Com movimento
 * reduzido, só esmaece.
 */
export const fadeOutPort: VanillaPort = (p, t) => ({
  html: `<div class="fade-out-stage">
  <div class="fade-out" data-fade-out>
${sampleCardHtml('    ')}
  </div>
</div>
<button type="button" class="replay" data-fade-out-replay>Repetir</button>`,
  css: `/* O palco guarda a altura do cartão: o botão "Repetir" não pula quando ele sai. */
.fade-out-stage {
  display: grid;
  place-items: center;
  min-height: 72px;
  max-width: 100%;
}
${sampleCardCss}`,
  js: `// Desaparecer: depois do tempo na tela, o cartão some descendo (Web Animations API, sem biblioteca).
const options = {
  distance: ${Number(p.distance ?? 6)}, // px que ele desce ao sair
  delay: ${t.delay}, // ms na tela antes de sair
  duration: ${t.duration}, // ms da saída
  easing: '${t.easing}', // curva que acelera
}

function fadeOut(el, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  el.hidden = false
  el.getAnimations().forEach((a) => a.cancel())
  clearTimeout(el._fadeOutTimer)
  el._fadeOutTimer = setTimeout(() => {
    // Movimento reduzido: só esmaece.
    const frames = reduce
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'translateY(' + opts.distance + 'px) scale(0.98)' },
        ]
    const exit = el.animate(frames, { duration: opts.duration, easing: opts.easing, fill: 'forwards' })
    // Terminada a saída, o elemento deixa a página (como o AnimatePresence).
    exit.finished.then(() => { el.hidden = true }, () => {})
  }, opts.delay)
}

document.querySelectorAll('[data-fade-out]').forEach((el) => fadeOut(el))

// Botão "Repetir" do exemplo (opcional): o cartão volta e sai de novo.
document.querySelector('[data-fade-out-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-fade-out]').forEach((el) => fadeOut(el))
})
`,
})
