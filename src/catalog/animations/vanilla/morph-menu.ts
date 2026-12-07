import type { VanillaPort } from '../../types'

/**
 * Ícone de menu em HTML, CSS e JavaScript puro (porte de MorphMenu.tsx): as três linhas se dobram e formam um X,
 * em vez de trocar de ícone. As linhas de cima e de baixo se encontram no meio e giram (só transform), a do meio
 * encolhe e some. Duração, atraso e curva vêm da página (a mola chega como linear()). O botão diz o estado com
 * aria-expanded e o rótulo acompanha. Com movimento reduzido, o ícone muda na hora.
 */
export const morphMenuPort: VanillaPort = (_p, t) => ({
  html: `<div class="morph-menu">
  <button type="button" class="morph-menu__button" aria-expanded="false" aria-label="Abrir menu" data-morph-menu>
    <span class="morph-menu__line morph-menu__line--top" aria-hidden="true"></span>
    <span class="morph-menu__line morph-menu__line--mid" aria-hidden="true"></span>
    <span class="morph-menu__line morph-menu__line--bottom" aria-hidden="true"></span>
  </button>
  <p class="morph-menu__state" aria-hidden="true">Menu fechado</p>
</div>`,
  css: `.morph-menu {
  --duration: ${t.duration}ms;
  --delay: ${t.delay}ms;
  --easing: ${t.easing};
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  font-family: system-ui, sans-serif;
}
.morph-menu__button {
  position: relative;
  width: 56px;
  height: 56px;
  padding: 0;
  border: 1px solid #7a7a7a;
  border-radius: 12px;
  background: #2a2a2a;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.3);
  cursor: pointer;
}
.morph-menu__button:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}
.morph-menu__line {
  position: absolute;
  left: 50%;
  width: 24px;
  height: 2px;
  margin-left: -12px;
  border-radius: 999px;
  background: #f6f6f0;
  transition: transform var(--duration) var(--easing) var(--delay), opacity var(--duration) var(--easing) var(--delay);
}
.morph-menu__line--top { top: 19px; }
.morph-menu__line--mid { top: 27px; }
.morph-menu__line--bottom { top: 35px; }
.morph-menu__button[aria-expanded='true'] .morph-menu__line--top { transform: translateY(8px) rotate(45deg); }
.morph-menu__button[aria-expanded='true'] .morph-menu__line--mid { transform: scaleX(0.2); opacity: 0; }
.morph-menu__button[aria-expanded='true'] .morph-menu__line--bottom { transform: translateY(-8px) rotate(-45deg); }
.morph-menu__state {
  margin: 0;
  font: 12px/16px ui-monospace, monospace;
  color: #9a9a94;
}
@media (prefers-reduced-motion: reduce) {
  .morph-menu__line { transition: none; }
}`,
  js: `// Ícone de menu: três linhas que viram um X (transição de CSS, sem biblioteca).
const options = {
  duration: ${t.duration}, // ms da dobra
  delay: ${t.delay}, // ms antes de começar
  easing: '${t.easing}', // uma mola já vem como linear()
}

function morphMenu(button, opts = options) {
  const root = button.parentElement
  root.style.setProperty('--duration', opts.duration + 'ms')
  root.style.setProperty('--delay', opts.delay + 'ms')
  root.style.setProperty('--easing', opts.easing)
  const state = root.querySelector('.morph-menu__state')
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true'
    button.setAttribute('aria-expanded', String(open))
    button.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu')
    if (state) state.textContent = open ? 'Menu aberto' : 'Menu fechado'
    // Abra o seu menu aqui (o React recebe onOpenChange).
    button.dispatchEvent(new CustomEvent('openchange', { detail: open }))
  })
}

document.querySelectorAll('[data-morph-menu]').forEach((button) => morphMenu(button))
`,
})
