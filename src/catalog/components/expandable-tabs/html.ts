import { CustomerSupportIcon, DashboardSquare01Icon, Notification01Icon, SecurityCheckIcon, Settings01Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'

/**
 * Abas expansíveis em HTML, CSS e JavaScript puro (porte de expandable-tabs/ExpandableTabs.tsx): uma barra
 * de abas só com ícones em que a escolhida se alarga e mostra o nome. Tab entra na aba escolhida, as setas
 * andam e escolhem (dando a volta), Home e End vão aos extremos. Um clique fora da barra recolhe o nome; a
 * aba e o painel continuam.
 */
const TABS = [
  { id: 'overview', title: 'Painel', icon: DashboardSquare01Icon, panel: ['Resumo de hoje', '12 pedidos novos e R$ 3.480 em vendas até agora.', 'Atualizado há 2 minutos'] },
  { id: 'alerts', title: 'Notificações', icon: Notification01Icon, panel: ['3 avisos não lidos', 'Juliana comentou no pedido 1.284 e dois produtos estão com estoque baixo.', 'Avisos dos últimos 7 dias'] },
  { id: 'settings', title: 'Configurações', icon: Settings01Icon, panel: ['Loja Aurora', 'Pagamentos, entrega, impostos e o domínio da loja.', 'Plano Pro · renovação em março'] },
  { id: 'support', title: 'Suporte', icon: CustomerSupportIcon, panel: ['Fale com a equipe', 'Atendimento por chat das 8h às 20h, de segunda a sábado.', 'Tempo médio de resposta: 4 minutos'] },
  { id: 'security', title: 'Segurança', icon: SecurityCheckIcon, panel: ['Verificação em duas etapas', 'Ativa para as 4 pessoas da equipe.', 'Último acesso: hoje, 9h12, em São Paulo'] },
]
const TONES = ['primary', 'accent', 'info', 'success', 'warning']

const port: VanillaPort = (p) => {
  const tone = TONES.includes(String(p.tone)) ? String(p.tone) : 'primary'
  const collapse = p.collapse !== false
  const separators = p.separators !== false
  const tabs = TABS.map(
    (t, i) => `${separators && i === 2 ? '    <div class="etabs__sep" aria-hidden="true"></div>\n' : ''}    <button type="button" role="tab" class="etabs__tab" data-tab="${t.id}" aria-label="${t.title}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
      ${iconSvg(t.icon, 'etabs__icon', 1.75)}<span class="etabs__name" aria-hidden="true"><span>${t.title}</span></span>
    </button>`,
  ).join('\n')
  const panels = TABS.map(
    (t, i) => `  <div class="etabs__panel" role="tabpanel" tabindex="0" data-panel="${t.id}"${i === 0 ? '' : ' hidden'}>
    <div class="et-card">
      <p class="et-card__title">${t.panel[0]}</p>
      <p class="et-card__text">${t.panel[1]}</p>
      <p class="et-card__detail">${t.panel[2]}</p>
    </div>
  </div>`,
  ).join('\n')
  return {
    html: `<div class="etabs etabs--${tone}" data-expandable-tabs${collapse ? ' data-collapse' : ''}>
  <div class="etabs__bar" role="tablist" aria-label="Áreas da conta">
${tabs}
  </div>
${panels}
</div>`,
    css: `.etabs {
  display: flex;
  width: min(576px, 100%);
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  font-family: system-ui, sans-serif;
}
.etabs__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 4px;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-background);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--color-fg) 8%, transparent);
}
.etabs__sep { width: 1px; height: 24px; margin: 0 4px; background: var(--color-border); }
.etabs__tab {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0;
  padding: 8px;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: var(--color-fg-muted);
  font: 500 14px/20px system-ui, sans-serif;
  cursor: pointer;
  transition: color 300ms, background-color 300ms, padding 600ms cubic-bezier(0.22, 1, 0.36, 1) 100ms, gap 600ms cubic-bezier(0.22, 1, 0.36, 1) 100ms;
}
.etabs__tab:hover { background: var(--color-muted); color: var(--color-fg); }
.etabs__tab:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.etabs__tab[aria-selected='true'] { background: var(--color-muted); }
.etabs--primary .etabs__tab[aria-selected='true'] { color: var(--color-primary); }
.etabs--accent .etabs__tab[aria-selected='true'] { color: var(--color-accent); }
.etabs--info .etabs__tab[aria-selected='true'] { color: var(--color-info); }
.etabs--success .etabs__tab[aria-selected='true'] { color: var(--color-success); }
.etabs--warning .etabs__tab[aria-selected='true'] { color: var(--color-warning); }
.etabs__icon { width: 20px; height: 20px; flex-shrink: 0; }
/* O nome cresce do ícone (0fr para 1fr), um instante depois do clique, sem quicar. */
.etabs__name {
  display: grid;
  grid-template-columns: 0fr;
  opacity: 0;
  transition: grid-template-columns 600ms cubic-bezier(0.22, 1, 0.36, 1) 100ms, opacity 600ms cubic-bezier(0.22, 1, 0.36, 1) 100ms;
}
.etabs__name > span { min-width: 0; overflow: hidden; white-space: nowrap; }
.etabs__tab[data-open] { gap: 8px; padding: 8px 16px; }
.etabs__tab[data-open] .etabs__name { grid-template-columns: 1fr; opacity: 1; }
.etabs__panel { width: 100%; border-radius: 12px; }
.etabs__panel:focus-visible { outline: 2px solid var(--color-ring); }
.etabs__panel[hidden] { display: none; }
.et-card { box-sizing: border-box; padding: 16px; border: 1px solid var(--color-border); border-radius: 14px; background: var(--color-surface); }
.et-card__title { margin: 0; font-size: 14px; line-height: 20px; font-weight: 600; color: var(--color-fg); }
.et-card__text { margin: 4px 0 0; font-size: 14px; line-height: 20px; color: var(--color-fg-muted); }
.et-card__detail { margin: 12px 0 0; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
@media (prefers-reduced-motion: reduce) {
  .etabs__tab,
  .etabs__name { transition: none; }
}`,
    js: `// Abas expansíveis: a aba escolhida se alarga e mostra o nome; clique fora recolhe (sem biblioteca).
(() => {
  const options = {
    onChange: (id, root) => {}, // o data-tab da aba escolhida
  }
  let uid = 0

  function expandableTabs(root) {
    const bar = root.querySelector('[role="tablist"]')
    const tabs = [...bar.querySelectorAll('[role="tab"]')]
    const panels = [...root.querySelectorAll('[role="tabpanel"]')]
    const id = ++uid
    tabs.forEach((t) => (t.id = 'etabs-' + id + '-tab-' + t.dataset.tab))
    panels.forEach((p) => {
      p.id = 'etabs-' + id + '-panel-' + p.dataset.panel
      p.setAttribute('aria-labelledby', 'etabs-' + id + '-tab-' + p.dataset.panel)
    })
    let selected = (tabs.find((t) => t.getAttribute('aria-selected') === 'true') ?? tabs[0]).dataset.tab
    let open = true

    function paint() {
      tabs.forEach((t) => {
        const on = t.dataset.tab === selected
        const panel = panels.find((p) => p.dataset.panel === t.dataset.tab)
        t.setAttribute('aria-selected', String(on))
        t.tabIndex = on ? 0 : -1
        if (on && open) t.dataset.open = ''
        else delete t.dataset.open
        if (on && panel) t.setAttribute('aria-controls', panel.id)
        else t.removeAttribute('aria-controls')
      })
      panels.forEach((p) => (p.hidden = p.dataset.panel !== selected))
    }
    function select(next) {
      open = true
      const changed = next !== selected
      selected = next
      paint()
      if (changed) options.onChange(next, root)
    }

    tabs.forEach((t) => t.addEventListener('click', () => select(t.dataset.tab)))
    bar.addEventListener('keydown', (e) => {
      const at = tabs.findIndex((t) => t.dataset.tab === selected)
      const n = tabs.length
      const to = e.key === 'ArrowRight' ? (at + 1) % n : e.key === 'ArrowLeft' ? (at - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1
      if (to < 0) return
      e.preventDefault()
      select(tabs[to].dataset.tab)
      tabs[to].focus()
    })
    if (root.hasAttribute('data-collapse')) {
      document.addEventListener('pointerdown', (e) => {
        if (open && !bar.contains(e.target)) {
          open = false
          paint()
        }
      })
    }
    paint()
  }

  document.querySelectorAll('[data-expandable-tabs]').forEach(expandableTabs)
})()
`,
  }
}

export default port
