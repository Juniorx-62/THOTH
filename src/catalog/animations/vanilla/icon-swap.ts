import type { VanillaPort } from '../../types'

/**
 * Troca de ícone em HTML, CSS e JavaScript puro (porte de IconSwap.tsx): um botão de copiar que troca o ícone
 * por um tique, com desfoque e mudança de escala (transição CSS), e volta sozinho depois de 1,4 s. O texto
 * muda junto, numa região aria-live, então a confirmação também é lida. Com movimento reduzido, os ícones só
 * esmaecem.
 */
export const iconSwapPort: VanillaPort = (_p, t) => ({
  html: `<button type="button" class="icon-swap" data-icon-swap>
  <span class="icon-swap__icons">
    <svg class="icon-swap__copy" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7.5 14.5C7.5 11.2002 7.5 9.55025 8.52513 8.52513C9.55025 7.5 11.2002 7.5 14.5 7.5C17.7998 7.5 19.4497 7.5 20.4749 8.52513C21.5 9.55025 21.5 11.2002 21.5 14.5C21.5 17.7998 21.5 19.4497 20.4749 20.4749C19.4497 21.5 17.7998 21.5 14.5 21.5C11.2002 21.5 9.55025 21.5 8.52513 20.4749C7.5 19.4497 7.5 17.7998 7.5 14.5Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" />
      <path d="M7.5 16.5C6.10355 16.5 5.40533 16.5 4.84402 16.3036C3.83866 15.9518 3.0482 15.1613 2.69641 14.156C2.5 13.5947 2.5 12.8964 2.5 11.5V9.5C2.5 6.20017 2.5 4.55025 3.52513 3.52513C4.55025 2.5 6.20017 2.5 9.5 2.5H11.5C12.8964 2.5 13.5947 2.5 14.156 2.69641C15.1613 3.0482 15.9518 3.83866 16.3036 4.84402C16.5 5.40533 16.5 6.10355 16.5 7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" />
    </svg>
    <svg class="icon-swap__check" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 14L8.5 17.5L19 6.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" />
    </svg>
  </span>
  <span aria-live="polite" data-icon-swap-label>Copiar token</span>
</button>`,
  css: `.icon-swap {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid #3a3a3a;
  border-radius: 8px;
  background: #1c1c1c;
  color: #fafafa;
  font: 14px/1.4 system-ui, sans-serif;
  cursor: pointer;
}
.icon-swap:focus-visible {
  outline: 2px solid #e6d800;
  outline-offset: 2px;
}
.icon-swap__icons {
  position: relative;
  display: grid;
  width: 16px;
  height: 16px;
}
/* Os dois ícones ocupam o mesmo lugar: um entra enquanto o outro sai. */
.icon-swap__icons svg {
  position: absolute;
  inset: 0;
  width: 16px;
  height: 16px;
  transition-property: opacity, transform, filter;
  transition-duration: var(--swap-duration, ${t.duration}ms);
  transition-timing-function: var(--swap-easing, ${t.easing});
  transition-delay: var(--swap-delay, ${t.delay}ms);
}
.icon-swap__check {
  color: #22c55e;
}
.icon-swap__check,
.icon-swap[data-copied] .icon-swap__copy {
  opacity: 0;
  transform: scale(0.5);
  filter: blur(3px);
}
.icon-swap[data-copied] .icon-swap__check {
  opacity: 1;
  transform: none;
  filter: none;
}
/* Movimento reduzido: os ícones só esmaecem. */
@media (prefers-reduced-motion: reduce) {
  .icon-swap__icons svg,
  .icon-swap[data-copied] .icon-swap__copy {
    transform: none;
    filter: none;
  }
}`,
  js: `// Troca de ícone: copiar vira "Copiado" com um tique e volta sozinho (sem biblioteca; o CSS faz a troca).
const options = {
  resetAfter: 1400, // ms até o botão voltar
  duration: ${t.duration}, // ms da troca entre os dois ícones
  delay: ${t.delay}, // ms
  easing: '${t.easing}',
}

function iconSwap(button, opts = options) {
  const label = button.querySelector('[data-icon-swap-label]')
  let timer = 0
  button.style.setProperty('--swap-duration', opts.duration + 'ms')
  button.style.setProperty('--swap-delay', opts.delay + 'ms')
  button.style.setProperty('--swap-easing', opts.easing)
  button.addEventListener('click', () => {
    // Aqui entra a cópia de verdade, p. ex. navigator.clipboard.writeText(token).
    button.toggleAttribute('data-copied', true)
    label.textContent = 'Copiado'
    clearTimeout(timer)
    timer = setTimeout(() => {
      button.removeAttribute('data-copied')
      label.textContent = 'Copiar token'
    }, opts.resetAfter)
  })
}

document.querySelectorAll('[data-icon-swap]').forEach((button) => iconSwap(button))
`,
})
