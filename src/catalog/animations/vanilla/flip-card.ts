import type { VanillaPort } from '../../types'

/**
 * Cartão giratório em HTML, CSS e JavaScript puro (porte de FlipCard.tsx): o cartão vira ao clicar e mostra o
 * verso, com uma transição CSS de transform (a mola da página chega aqui já convertida em linear()). As duas
 * faces são conteúdo real; só a face à mostra é lida, e o botão diz o estado com aria-pressed. Com movimento
 * reduzido, as faces trocam sem girar.
 */
export const flipCardPort: VanillaPort = (_p, t) => ({
  html: `<div class="flip-card">
  <button type="button" class="flip-card__card" aria-pressed="false" data-flip-card>
    <span class="flip-card__face flip-card__front">
      <span class="flip-card__label">Plano</span>
      <span class="flip-card__title">Studio</span>
      <span class="flip-card__hint">Clique para ver o que está incluído</span>
    </span>
    <span class="flip-card__face flip-card__back" aria-hidden="true">
      <span class="flip-card__label">Incluído</span>
      <span class="flip-card__list">
        <span>Projetos ilimitados</span>
        <span>10 usuários · SSO</span>
        <span>Suporte prioritário</span>
      </span>
      <span class="flip-card__hint">Clique para voltar à frente</span>
    </span>
  </button>
</div>`,
  css: `.flip-card {
  max-width: 100%;
  perspective: 1000px;
}
.flip-card__card {
  position: relative;
  display: block;
  width: 256px;
  max-width: 100%;
  height: 176px;
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
  font-family: system-ui, sans-serif;
  cursor: pointer;
  transform-style: preserve-3d;
  transition: transform var(--flip-duration, ${t.duration}ms) var(--flip-easing, ${t.easing}) var(--flip-delay, ${t.delay}ms);
}
.flip-card__card[aria-pressed="true"] {
  transform: rotateY(180deg);
}
.flip-card__card:focus-visible {
  outline: 2px solid #e6d800;
  outline-offset: 4px;
}
.flip-card__face {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 20px;
  border: 1px solid #404040;
  border-radius: 16px;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.4);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.flip-card__front {
  background: #1c1c1c;
  color: #fafafa;
}
.flip-card__back {
  background: #e6d800;
  color: #171717;
  transform: rotateY(180deg);
}
.flip-card__label {
  font: 10px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.flip-card__front .flip-card__label {
  color: #a3a3a3;
}
.flip-card__back .flip-card__label,
.flip-card__back .flip-card__hint {
  opacity: 0.8;
}
.flip-card__title {
  font-size: 24px;
  line-height: 32px;
  font-weight: 600;
  letter-spacing: -0.025em;
}
.flip-card__list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 14px;
  line-height: 20px;
}
.flip-card__hint {
  font-size: 12px;
  line-height: 16px;
}
.flip-card__front .flip-card__hint {
  color: #d4d4d4;
}
@media (prefers-reduced-motion: reduce) {
  .flip-card__card {
    transition: none;
  }
}`,
  js: `// Cartão giratório: o clique vira o cartão; uma transição CSS cuida do giro (sem biblioteca).
const options = {
  duration: ${t.duration}, // ms do giro
  delay: ${t.delay}, // ms antes de girar
  easing: '${t.easing}',
}

function flipCard(button, opts = options) {
  const [front, back] = button.querySelectorAll('.flip-card__face')
  // O tempo e a curva entram na transition do CSS por variáveis.
  button.style.setProperty('--flip-duration', opts.duration + 'ms')
  button.style.setProperty('--flip-delay', opts.delay + 'ms')
  button.style.setProperty('--flip-easing', opts.easing)
  button.addEventListener('click', () => {
    const flipped = button.getAttribute('aria-pressed') !== 'true'
    button.setAttribute('aria-pressed', String(flipped))
    // Só a face à mostra é lida pelo leitor de tela.
    front.setAttribute('aria-hidden', String(flipped))
    back.setAttribute('aria-hidden', String(!flipped))
  })
}

document.querySelectorAll('[data-flip-card]').forEach((button) => flipCard(button))
`,
})
