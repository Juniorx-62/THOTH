import {
  ArrowDown01Icon,
  CalendarClockIcon,
  Delete02Icon,
  Download01Icon,
  File02Icon,
  FileSpreadsheetIcon,
  FloppyDiskIcon,
  Link02Icon,
  Mail01Icon,
  SentIcon,
} from '@hugeicons/core-free-icons'
import type { IconSvgElement } from '@hugeicons/react'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Botão dividido em HTML, CSS e JavaScript puro (porte de button-group/SplitButton.tsx): a ação principal
 * e uma seta que abre um menu (padrão botão de menu da WAI-ARIA). O menu abre na camada do topo (popover),
 * então nenhum overflow o corta, e vira para cima quando falta espaço embaixo. ↑ ↓ Home End movem, letras
 * pulam para uma ação, Enter executa, Esc e Tab fecham.
 */
interface Action {
  label: string
  icon?: IconSvgElement
  description?: string
  destructive?: boolean
  disabled?: boolean
  done: string
}

const sets: Record<string, { label: string; icon: IconSvgElement; done: string; menuLabel: string; actions: Array<Action | null> }> = {
  publish: {
    label: 'Publicar',
    icon: SentIcon,
    done: 'Post publicado agora',
    menuLabel: 'Mais opções de publicação',
    actions: [
      { label: 'Agendar publicação', icon: CalendarClockIcon, description: 'Escolha o dia e a hora', done: 'Publicação agendada para 18/11, às 9h' },
      { label: 'Salvar como rascunho', icon: File02Icon, done: 'Rascunho salvo' },
      { label: 'Copiar link de prévia', icon: Link02Icon, done: 'Link de prévia copiado' },
      null,
      { label: 'Descartar alterações', icon: Delete02Icon, destructive: true, done: 'Alterações descartadas' },
    ],
  },
  export: {
    label: 'Exportar PDF',
    icon: Download01Icon,
    done: 'Relatório exportado em PDF',
    menuLabel: 'Outros formatos de exportação',
    actions: [
      { label: 'Planilha do Excel (.xlsx)', icon: FileSpreadsheetIcon, done: 'Relatório exportado em .xlsx' },
      { label: 'Arquivo CSV', icon: File02Icon, done: 'Relatório exportado em CSV' },
      { label: 'Enviar por e-mail', icon: Mail01Icon, description: 'Para ana.souza@empresa.com.br', done: 'Relatório enviado por e-mail' },
    ],
  },
  save: {
    label: 'Salvar',
    icon: FloppyDiskIcon,
    done: 'Cliente salvo',
    menuLabel: 'Mais opções de salvar',
    actions: [
      { label: 'Salvar e cadastrar outro', done: 'Cliente salvo. Formulário pronto para o próximo' },
      { label: 'Salvar e fechar', done: 'Cliente salvo e janela fechada' },
      { label: 'Salvar como modelo', description: 'Disponível no plano Pro', disabled: true, done: '' },
    ],
  },
}

const item = (a: Action | null) =>
  a === null
    ? '      <div role="separator" class="split__separator"></div>'
    : `      <button type="button" role="menuitem" tabindex="-1" class="split__item${a.destructive ? ' split__item--danger' : ''}"${a.disabled ? ' aria-disabled="true"' : ''} data-split-done="${escapeHtml(a.done)}">${a.icon ? `<span class="split__item-icon">${iconSvg(a.icon)}</span>` : ''}<span class="split__item-text"><span>${escapeHtml(a.label)}</span>${a.description ? `<span class="split__item-desc">${escapeHtml(a.description)}</span>` : ''}</span></button>`

const port: VanillaPort = (p) => {
  const set = sets[String(p.content)] ?? sets.publish
  const variant = ['primary', 'secondary', 'outline'].includes(String(p.variant)) ? String(p.variant) : 'primary'
  const size = p.size === 'sm' ? 'sm' : 'md'
  const align = p.align === 'start' ? 'start' : 'end'
  const disabled = p.disabled === true ? ' disabled' : ''
  return {
    html: `<div class="split-demo">
  <div class="split split--${variant} split--${size}" data-split-button data-align="${align}">
    <button type="button" class="split__part split__main" data-split-main data-split-done="${escapeHtml(set.done)}"${disabled}>${iconSvg(set.icon)}<span class="split__label">${escapeHtml(set.label)}</span></button>
    <button type="button" class="split__part split__arrow" aria-label="${escapeHtml(set.menuLabel)}" aria-haspopup="menu" aria-expanded="false" data-split-toggle${disabled}>${iconSvg(ArrowDown01Icon)}</button>
    <div class="split__menu" role="menu" aria-label="${escapeHtml(set.menuLabel)}" popover="manual" tabindex="-1" data-split-menu>
${set.actions.map(item).join('\n')}
    </div>
  </div>
  <p class="split-demo__status" aria-live="polite" data-split-status>Clique na seta para ver as outras ações</p>
</div>`,
    css: `.split-demo {
  display: flex;
  max-width: 100%;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  font-family: system-ui, sans-serif;
}
.split-demo__status {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  color: var(--color-fg-subtle);
}
.split {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  max-width: 100%;
}
.split__part {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  margin: 0;
  border: 1px solid transparent;
  font: 500 14px/20px system-ui, sans-serif;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 150ms, color 150ms;
}
.split__part svg { flex-shrink: 0; pointer-events: none; }
.split__part:focus-visible { z-index: 1; outline: 2px solid var(--color-ring); outline-offset: 2px; }
.split__part:disabled { opacity: 0.5; pointer-events: none; }
.split__main { min-width: 0; border-radius: 12px 0 0 12px; }
.split__arrow { border-radius: 0 12px 12px 0; }
.split__label { overflow: hidden; text-overflow: ellipsis; }
.split--md .split__main { height: 32px; gap: 8px; padding: 0 12px; }
.split--md .split__arrow { height: 32px; width: 32px; }
.split--md .split__part svg { width: 16px; height: 16px; }
.split--sm .split__main { height: 28px; gap: 6px; padding: 0 10px; font-size: 12px; line-height: 16px; }
.split--sm .split__arrow { height: 28px; width: 28px; }
.split--sm .split__part svg { width: 14px; height: 14px; }
.split--primary .split__part { background: var(--color-primary); color: var(--color-primary-fg); }
.split--primary .split__part:hover { background: var(--color-primary-hover); }
.split--primary .split__arrow { border-left-color: color-mix(in srgb, var(--color-primary-fg) 25%, transparent); }
.split--secondary .split__part { border-color: var(--color-border-strong); background: var(--color-secondary); color: var(--color-secondary-fg); }
.split--secondary .split__part:hover { background: var(--color-secondary-hover); }
.split--outline .split__part { border-color: var(--color-border-strong); background: var(--color-surface); color: var(--color-fg); }
.split--outline .split__part:hover { background: var(--color-muted); }
.split--secondary .split__arrow,
.split--outline .split__arrow { margin-left: -1px; }
.split__arrow svg { transition: transform 200ms; }
.split__arrow[aria-expanded='true'] svg { transform: rotate(180deg); }
.split__menu {
  position: fixed;
  inset: auto;
  z-index: 50;
  display: none;
  min-width: 208px;
  max-width: calc(100vw - 16px);
  margin: 0;
  padding: 4px;
  flex-direction: column;
  border: 1px solid var(--color-border-strong);
  border-radius: 14px;
  background: var(--color-surface-overlay);
  color: var(--color-fg);
  box-shadow: 0 12px 32px -8px color-mix(in srgb, var(--color-background) 70%, transparent);
  outline: none;
}
.split__menu[data-open] {
  display: flex;
  animation: split-menu-in 150ms cubic-bezier(0.2, 0, 0, 1);
}
@keyframes split-menu-in {
  from { opacity: 0; transform: scale(0.96); }
}
.split__item {
  display: flex;
  width: 100%;
  align-items: flex-start;
  gap: 10px;
  padding: 6px 8px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--color-fg);
  font: 14px/20px system-ui, sans-serif;
  text-align: left;
  cursor: default;
  outline: none;
  user-select: none;
}
.split__item:focus { background: var(--color-muted); }
.split__item--danger { color: var(--color-error); }
.split__item--danger:focus { background: color-mix(in srgb, var(--color-error) 12%, transparent); }
.split__item[aria-disabled='true'] { opacity: 0.4; cursor: not-allowed; }
.split__item-icon { display: inline-flex; margin-top: 2px; color: var(--color-fg-muted); }
.split__item--danger .split__item-icon { color: inherit; }
.split__item-icon svg { width: 16px; height: 16px; flex-shrink: 0; }
.split__item-text { display: flex; min-width: 0; flex-direction: column; }
.split__item-desc { font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.split__separator { height: 1px; margin: 4px -4px; background: var(--color-border); }
@media (prefers-reduced-motion: reduce) {
  .split__part,
  .split__arrow svg { transition: none; }
  .split__menu[data-open] { animation: none; }
}`,
    js: `// Botão dividido: ação principal e menu de ações pela seta (WAI-ARIA, sem biblioteca).
(() => {
  const options = {
    // A ação de verdade: recebe o botão escolhido (a principal ou um item do menu).
    onSelect: (button, root) => {
      const status = root.closest('.split-demo')?.querySelector('[data-split-status]')
      if (status && button.dataset.splitDone) status.textContent = button.dataset.splitDone
    },
  }
  let uid = 0
  /** Minúsculas sem acento: "e" acha "Exportar" e "Édito". */
  const plain = (text) => text.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase()

  function splitButton(root) {
    const main = root.querySelector('[data-split-main]')
    const toggle = root.querySelector('[data-split-toggle]')
    const menu = root.querySelector('[data-split-menu]')
    menu.id ||= 'split-menu-' + ++uid
    const items = () => [...menu.querySelectorAll('[role="menuitem"]:not([aria-disabled="true"])')]
    const isOpen = () => menu.hasAttribute('data-open')

    function place() {
      const a = root.getBoundingClientRect()
      const vw = document.documentElement.clientWidth
      const vh = window.innerHeight
      const w = menu.offsetWidth
      const h = menu.offsetHeight
      const below = a.bottom + 4 + h <= vh - 8 || a.top - 4 - h < 8
      const left = Math.min(Math.max(8, root.dataset.align === 'start' ? a.left : a.right - w), Math.max(8, vw - w - 8))
      menu.style.top = (below ? a.bottom + 4 : a.top - 4 - h) + 'px'
      menu.style.left = left + 'px'
    }
    function onOutside(e) {
      if (!root.contains(e.target)) close(false)
    }
    function open(where) {
      if (!isOpen()) {
        menu.setAttribute('data-open', '')
        try {
          menu.showPopover?.() // camada do topo: overflow nenhum corta o menu
        } catch {}
        toggle.setAttribute('aria-expanded', 'true')
        toggle.setAttribute('aria-controls', menu.id)
        place()
        window.addEventListener('resize', place)
        window.addEventListener('scroll', place, true)
        document.addEventListener('pointerdown', onOutside, true)
      }
      const list = items()
      ;(where === 'last' ? list[list.length - 1] : list[0])?.focus({ preventScroll: true })
    }
    function close(refocus) {
      if (!isOpen()) return
      menu.removeAttribute('data-open')
      try {
        menu.hidePopover?.()
      } catch {}
      toggle.setAttribute('aria-expanded', 'false')
      toggle.removeAttribute('aria-controls')
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
      document.removeEventListener('pointerdown', onOutside, true)
      if (refocus) toggle.focus()
    }

    main.addEventListener('click', () => {
      close(false)
      options.onSelect(main, root)
    })
    toggle.addEventListener('click', () => (isOpen() ? close(false) : open('first')))
    toggle.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
      e.preventDefault()
      open(e.key === 'ArrowUp' ? 'last' : 'first')
    })
    menu.addEventListener('click', (e) => {
      const item = e.target.closest('[role="menuitem"]')
      if (!item || item.getAttribute('aria-disabled') === 'true') return
      close(true)
      options.onSelect(item, root)
    })
    menu.addEventListener('pointermove', (e) => {
      const item = e.target.closest('[role="menuitem"]:not([aria-disabled="true"])')
      if (item && document.activeElement !== item) item.focus({ preventScroll: true })
    })
    menu.addEventListener('keydown', (e) => {
      const list = items()
      const i = list.indexOf(document.activeElement)
      const go = (n) => list[(n + list.length) % list.length]?.focus()
      if (e.key === 'ArrowDown') go(i + 1)
      else if (e.key === 'ArrowUp') go(i < 0 ? list.length - 1 : i - 1)
      else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(list.length - 1)
      else if (e.key === 'Escape') close(true)
      else if (e.key === 'Tab') {
        // Sai pela seta, para o Tab cair no que vem depois do botão dividido.
        toggle.focus()
        close(false)
        return
      } else if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const key = plain(e.key)
        const order = [...list.slice(i + 1), ...list.slice(0, i + 1)]
        order.find((el) => plain(el.textContent).startsWith(key))?.focus()
      } else return
      e.preventDefault()
    })
    root.addEventListener('focusout', (e) => {
      if (isOpen() && e.relatedTarget && !root.contains(e.relatedTarget)) close(false)
    })
  }

  document.querySelectorAll('[data-split-button]').forEach(splitButton)
})()
`,
  }
}

export default port
