import type { VanillaPort } from '../../types'
import { sampleCardCss, sampleCardHtml } from './sample-card'

const COUNT = 8

/**
 * Revelar ao rolar em HTML, CSS e JavaScript puro (porte de ScrollReveal.tsx): cada item entra, subindo e
 * crescendo de 97%, quando uma parte definida dele aparece na caixa de rolagem (IntersectionObserver), e volta a
 * se esconder quando sai. A entrada é uma transição CSS. Com movimento reduzido, os itens só esmaecem.
 */
export const scrollRevealPort: VanillaPort = (p, t) => ({
  html: `<div class="scroll-reveal" data-scroll-reveal tabindex="0" role="region" aria-label="Área de demonstração com rolagem">
  <p class="scroll-reveal__hint">Role dentro desta caixa ↓</p>
  <div class="scroll-reveal__list">
${Array.from({ length: COUNT }, () => `    <div class="scroll-reveal__item">\n${sampleCardHtml('      ', 'sample-card--full')}\n    </div>`).join('\n')}
  </div>
</div>`,
  css: `.scroll-reveal {
  width: 256px;
  max-width: 100%;
  height: 256px;
  box-sizing: border-box;
  overflow-y: auto;
  padding: 12px;
  border: 1px solid #2a2a2a;
  border-radius: 12px;
  background: #171717;
  font-family: system-ui, sans-serif;
}
.scroll-reveal:focus-visible {
  outline: 2px solid #e6d800;
  outline-offset: 2px;
}
.scroll-reveal__hint {
  margin: 0 0 96px;
  color: #a3a3a3;
  font-size: 12px;
  text-align: center;
}
.scroll-reveal__list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 24px;
}
/* Escondidos só depois que o script assume (sem ele, os itens ficam à mostra). */
.scroll-reveal[data-ready] .scroll-reveal__item {
  opacity: 0;
  transform: translateY(var(--reveal-distance, ${Number(p.distance ?? 24)}px)) scale(0.97);
  transition-property: opacity, transform;
  transition-duration: var(--reveal-duration, ${t.duration}ms);
  transition-timing-function: var(--reveal-easing, ${t.easing});
  transition-delay: var(--reveal-delay, ${t.delay}ms);
}
.scroll-reveal[data-ready] .scroll-reveal__item[data-in-view] {
  opacity: 1;
  transform: none;
}
/* Movimento reduzido: os itens só esmaecem. */
@media (prefers-reduced-motion: reduce) {
  .scroll-reveal[data-ready] .scroll-reveal__item {
    transform: none;
  }
}
${sampleCardCss}
.sample-card--full {
  width: 100%;
  padding: 10px;
}`,
  js: `// Revelar ao rolar: cada item entra quando uma parte dele aparece na caixa (IntersectionObserver, sem biblioteca).
const options = {
  distance: ${Number(p.distance ?? 24)}, // px que o item sobe ao aparecer
  amount: ${Number(p.amount ?? 0.4)}, // parte do item (0 a 1) que precisa estar visível
  once: false, // true: aparece só na primeira vez
  duration: ${t.duration}, // ms
  delay: ${t.delay}, // ms antes de cada item aparecer
  easing: '${t.easing}', // uma mola já vem como linear()
}

function scrollReveal(root, opts = options) {
  const items = [...root.querySelectorAll('.scroll-reveal__item')]
  root.style.setProperty('--reveal-distance', opts.distance + 'px')
  root.style.setProperty('--reveal-duration', opts.duration + 'ms')
  root.style.setProperty('--reveal-delay', opts.delay + 'ms')
  root.style.setProperty('--reveal-easing', opts.easing)
  // Na abertura, cada item vai direto ao seu estado (sem animar): só a rolagem anima.
  items.forEach((item) => { item.style.transition = 'none' })
  root.toggleAttribute('data-ready', true)
  const seen = new WeakSet()
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const item = entry.target
        if (entry.isIntersecting) {
          item.toggleAttribute('data-in-view', true)
          if (opts.once) observer.unobserve(item)
        } else item.removeAttribute('data-in-view')
        if (!seen.has(item)) {
          seen.add(item)
          item.getBoundingClientRect() // aplica o estado inicial antes de ligar a transição
          requestAnimationFrame(() => { item.style.transition = '' })
        }
      }
    },
    // Para a página inteira, tire o root.
    { root, threshold: opts.amount },
  )
  items.forEach((item) => observer.observe(item))
}

document.querySelectorAll('[data-scroll-reveal]').forEach((root) => scrollReveal(root))
`,
})
