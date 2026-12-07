import type { VanillaPort } from '../../types'

const COUNT = 3

/**
 * Salto do selo em HTML, CSS e JavaScript puro (porte de BadgeBump.tsx): um botão de notificações cujo contador
 * salta a cada mudança, começando maior e 2 px acima e voltando ao tamanho com a curva da página (uma mola vira
 * linear(), já calculada). Aqui cada clique soma um. Com movimento reduzido, o número só muda.
 */
export const badgeBumpPort: VanillaPort = (p, t) => ({
  html: `<button type="button" class="badge-bump" data-badge-bump aria-label="Notificações: ${COUNT}">
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M15.5 18C15.5 19.933 13.933 21.5 12 21.5C10.067 21.5 8.5 19.933 8.5 18" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" />
    <path d="M19.2311 18H4.76887C3.79195 18 3 17.208 3 16.2311C3 15.762 3.18636 15.3121 3.51809 14.9803L4.12132 14.3771C4.68393 13.8145 5 13.0514 5 12.2558V9.5C5 5.63401 8.13401 2.5 12 2.5C15.866 2.5 19 5.634 19 9.5V12.2558C19 13.0514 19.3161 13.8145 19.8787 14.3771L20.4819 14.9803C20.8136 15.3121 21 15.762 21 16.2311C21 17.208 20.208 18 19.2311 18Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" />
  </svg>
  <span class="badge-bump__count" aria-hidden="true">${COUNT}</span>
</button>`,
  css: `.badge-bump {
  position: relative;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 1px solid #3a3a3a;
  border-radius: 12px;
  background: #1c1c1c;
  color: #fafafa;
  cursor: pointer;
}
.badge-bump:focus-visible {
  outline: 2px solid #e6d800;
  outline-offset: 2px;
}
.badge-bump svg {
  width: 20px;
  height: 20px;
}
.badge-bump__count {
  position: absolute;
  top: -6px;
  right: -6px;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  height: 20px;
  min-width: 20px;
  padding: 0 4px;
  border-radius: 999px;
  background: #ef4444;
  color: #fff;
  font: 500 11px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
}`,
  js: `// Salto do selo: o contador começa maior e volta ao tamanho a cada mudança (Web Animations API, sem biblioteca).
const options = {
  scale: ${Number(p.scale ?? 1.5)}, // tamanho de onde o número parte (1 = sem salto)
  duration: ${t.duration}, // ms
  easing: '${t.easing}', // uma mola já vem como linear()
}

function badgeBump(button, opts = options) {
  const badge = button.querySelector('.badge-bump__count')
  let count = Number(badge.textContent) || 0

  button.addEventListener('click', () => {
    count += 1
    badge.textContent = String(count)
    button.setAttribute('aria-label', 'Notificações: ' + count)
    // Movimento reduzido: o número só muda.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    badge.getAnimations().forEach((a) => a.cancel())
    badge.animate(
      [
        { transform: 'translateY(-2px) scale(' + opts.scale + ')' },
        { transform: 'none' },
      ],
      { duration: opts.duration, easing: opts.easing },
    )
  })
}

document.querySelectorAll('[data-badge-bump]').forEach((button) => badgeBump(button))
`,
})
