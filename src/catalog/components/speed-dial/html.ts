import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Botão flutuante em HTML, CSS e JavaScript puro (porte de speed-dial/SpeedDial.tsx): o botão principal é
 * um botão de divulgação (aria-expanded) que abre uma lista curta de ações com texto visível, alcançadas
 * pelo Tab na ordem. Fechada, a lista fica inerte. Esc fecha e devolve o foco ao botão principal; escolher
 * uma ação também fecha. O sinal de mais gira e as ações deslizam, menos com movimento reduzido.
 */
const ACTIONS = [
  { id: 'doc', label: 'Novo documento' },
  { id: 'folder', label: 'Nova pasta' },
  { id: 'upload', label: 'Enviar arquivo' },
]

const port: VanillaPort = (p) => {
  const label = typeof p.label === 'string' && p.label.trim() ? p.label : 'Criar'
  const direction = p.direction === 'left' ? 'left' : 'up'
  const count = Math.min(3, Math.max(1, Math.round(Number(p.count ?? 3)) || 3))
  const disabled = p.disabled === true
  const items = ACTIONS.slice(0, count)
    .map(
      (a, i) => `      <li class="dial__item" style="--dial-i: ${i}">
        <button type="button" class="dial__action" data-dial-action="${a.id}">${a.label}</button>
      </li>`,
    )
    .join('\n')
  return {
    html: `<div class="dial-demo">
  <p class="dial-demo__status" aria-live="polite" data-dial-status>Abra o botão e escolha uma ação.</p>
  <div class="dial dial--${direction}" data-speed-dial>
    <button type="button" class="dial__main" aria-expanded="false" aria-label="${escapeHtml(label)}"${disabled ? ' disabled' : ''}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" /></svg>
    </button>
    <ul class="dial__list" inert>
${items}
    </ul>
  </div>
</div>`,
    css: `.dial-demo {
  position: relative;
  display: flex;
  box-sizing: border-box;
  width: min(384px, 100%);
  height: 256px;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 16px;
  border: 1px dashed var(--color-border-strong);
  border-radius: 18px;
  background: color-mix(in srgb, var(--color-muted) 30%, transparent);
  font-family: system-ui, sans-serif;
}
.dial-demo__status { position: absolute; top: 12px; left: 16px; margin: 0; font-size: 12px; line-height: 16px; color: var(--color-fg-muted); }
.dial { position: relative; display: inline-flex; align-items: center; gap: 8px; }
.dial--up { flex-direction: column-reverse; }
.dial--left { flex-direction: row-reverse; }
.dial__main {
  display: grid;
  width: 56px;
  height: 56px;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 9999px;
  background: var(--color-primary);
  color: var(--color-primary-fg);
  box-shadow: var(--shadow-lg);
  cursor: pointer;
}
.dial__main:hover:not(:disabled) { background: var(--color-primary-hover); }
.dial__main:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.dial__main:disabled { opacity: 0.5; cursor: not-allowed; }
.dial__main svg { width: 24px; height: 24px; transition: transform 200ms; }
.dial__main[aria-expanded='true'] svg { transform: rotate(45deg); }
.dial__list { display: flex; margin: 0; padding: 0; gap: 8px; list-style: none; }
.dial--up .dial__list { flex-direction: column-reverse; align-items: flex-end; }
.dial--left .dial__list { flex-direction: row-reverse; align-items: center; }
.dial__list[inert] { pointer-events: none; visibility: hidden; }
.dial__item { transition: opacity 200ms, translate 200ms, visibility 0s; transition-delay: calc(var(--dial-i) * 30ms); }
.dial__list[inert] .dial__item { opacity: 0; transition-delay: 0ms; }
.dial--up .dial__list[inert] .dial__item { translate: 0 8px; }
.dial--left .dial__list[inert] .dial__item { translate: 8px 0; }
.dial__action {
  display: inline-flex;
  box-sizing: border-box;
  height: 40px;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  border: 1px solid var(--color-border);
  border-radius: 9999px;
  background: var(--color-surface);
  color: var(--color-fg);
  font: 500 14px/20px system-ui, sans-serif;
  white-space: nowrap;
  box-shadow: var(--shadow-md);
  cursor: pointer;
}
.dial__action:hover { border-color: var(--color-border-strong); }
.dial__action:focus-visible { outline: 2px solid var(--color-ring); }
@media (pointer: coarse) { .dial__action { height: 44px; } }
@media (prefers-reduced-motion: reduce) {
  .dial__main svg, .dial__item { transition: none; }
}`,
    js: `// Botão flutuante: abre e fecha uma lista curta de ações; Esc fecha e devolve o foco (sem biblioteca).
(() => {
  const options = {
    onAction: (id, label, root) => {}, // a ação escolhida
  }
  let uid = 0

  function dial(root) {
    const main = root.querySelector('.dial__main')
    const list = root.querySelector('.dial__list')
    const status = root.parentElement.querySelector('[data-dial-status]')
    list.id ||= 'dial-actions-' + ++uid
    main.setAttribute('aria-controls', list.id)
    let open = false

    function set(next) {
      open = next
      main.setAttribute('aria-expanded', String(next))
      list.inert = !next
    }
    function close() {
      set(false)
      main.focus()
    }

    main.addEventListener('click', () => set(!open))
    root.addEventListener('keydown', (e) => {
      if (open && e.key === 'Escape') {
        e.preventDefault()
        close()
      }
    })
    list.querySelectorAll('[data-dial-action]').forEach((button) =>
      button.addEventListener('click', () => {
        if (status) status.textContent = 'Escolhido: ' + button.textContent
        options.onAction(button.dataset.dialAction, button.textContent, root)
        close()
      }),
    )
  }

  document.querySelectorAll('[data-speed-dial]').forEach(dial)
})()
`,
  }
}

export default port
