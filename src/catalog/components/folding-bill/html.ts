import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Conta dobrável em HTML, CSS e JavaScript puro (porte de folding-bill/FoldingBill.tsx): o total fica sempre à
 * vista e os itens se abrem sob demanda. O cabeçalho é um botão de divulgação (aria-expanded) ligado à região
 * que ele abre; fechada, a lista fica inerte. O total é a soma das linhas, calculada aqui.
 */
interface Line {
  label: string
  cents: number
  note?: string
}
const SETS: Record<'dinner' | 'trip', Line[]> = {
  dinner: [
    { label: 'Risoto de cogumelos', cents: 5800 },
    { label: 'Salada da casa', cents: 2900 },
    { label: 'Suco de laranja (2)', cents: 2400 },
    { label: 'Serviço (10%)', cents: 1110, note: 'Opcional' },
  ],
  trip: [
    { label: 'Diária (3 noites)', cents: 98000 },
    { label: 'Taxa de limpeza', cents: 9000 },
    { label: 'Desconto de primeira reserva', cents: -12000, note: 'Cupom BEMVINDO' },
  ],
}
const brl = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const port: VanillaPort = (p) => {
  const lines = SETS[p.kind === 'trip' ? 'trip' : 'dinner']
  const title = escapeHtml(typeof p.title === 'string' && p.title.trim() ? p.title : 'Jantar de sexta')
  const open = p.startOpen === true
  const total = brl(lines.reduce((s, l) => s + l.cents, 0))
  const count = `${lines.length} ${lines.length === 1 ? 'item' : 'itens'}`
  const rows = lines
    .map(
      (l) => `        <li class="bill__line">
          <span class="bill__what"><span class="bill__label">${escapeHtml(l.label)}</span>${l.note ? `<span class="bill__note">${escapeHtml(l.note)}</span>` : ''}</span>
          <span class="bill__amount${l.cents < 0 ? ' bill__amount--discount' : ''}">${brl(l.cents)}</span>
        </li>`,
    )
    .join('\n')
  return {
    html: `<div class="bill-demo">
  <section class="bill" aria-label="${title}" data-folding-bill${open ? ' data-open' : ''}>
    <button type="button" class="bill__head" aria-expanded="${open}">
      <span class="bill__summary">
        <span class="bill__title">${title}</span>
        <span class="bill__hint">${count} · <span data-bill-action>${open ? 'Esconder detalhes' : 'Ver detalhes'}</span></span>
      </span>
      <span class="bill__totalbox">
        <span class="bill__total">${total}</span>
        <svg class="bill__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
      </span>
    </button>
    <div class="bill__region" role="region" aria-label="Itens de ${title}">
      <div class="bill__clip"${open ? '' : ' inert'}>
        <ul class="bill__lines">
${rows}
          <li class="bill__line bill__line--total"><span>Total</span><span class="bill__num">${total}</span></li>
        </ul>
      </div>
    </div>
  </section>
</div>`,
    css: `.bill-demo { width: min(384px, 100%); font-family: system-ui, sans-serif; }
.bill {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
}
.bill__head {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.bill__head:focus-visible { outline: 2px solid var(--color-ring); outline-offset: -2px; }
@media (pointer: coarse) { .bill__head { min-height: 44px; } }
.bill__summary { min-width: 0; }
.bill__title { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.bill__hint { display: block; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.bill__totalbox { display: flex; align-items: center; gap: 8px; }
.bill__total { font-size: 16px; line-height: 24px; font-weight: 600; color: var(--color-fg); font-variant-numeric: tabular-nums; }
.bill__chevron { width: 16px; height: 16px; color: var(--color-fg-subtle); transition: transform 300ms; }
.bill[data-open] .bill__chevron { transform: rotate(180deg); }
.bill__region { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 300ms; }
.bill[data-open] .bill__region { grid-template-rows: 1fr; }
.bill__clip { overflow: hidden; min-height: 0; }
.bill__lines { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; border-top: 1px solid var(--color-border); }
.bill__line {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--color-border);
}
.bill__what { min-width: 0; }
.bill__label { display: block; font-size: 14px; line-height: 20px; color: var(--color-fg); }
.bill__note { display: block; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.bill__amount { flex-shrink: 0; font-size: 14px; line-height: 20px; color: var(--color-fg-muted); font-variant-numeric: tabular-nums; }
.bill__amount--discount { color: var(--color-success); }
.bill__line--total {
  border-bottom: 0;
  background: color-mix(in srgb, var(--color-muted) 50%, transparent);
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  color: var(--color-fg);
}
.bill__num { font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) {
  .bill__chevron,
  .bill__region { transition: none; }
}`,
    js: `// Conta dobrável: o cabeçalho abre e fecha os itens, com aria-expanded e a lista inerte quando fechada (sem biblioteca).
(() => {
  const options = {
    texts: { open: 'Esconder detalhes', closed: 'Ver detalhes' },
    onOpenChange: (open, root) => {},
  }
  let uid = 0

  function bill(root) {
    const button = root.querySelector('.bill__head')
    const region = root.querySelector('.bill__region')
    const clip = root.querySelector('.bill__clip')
    const action = root.querySelector('[data-bill-action]')
    region.id ||= 'folding-bill-' + ++uid
    button.setAttribute('aria-controls', region.id)

    function set(open) {
      button.setAttribute('aria-expanded', String(open))
      root.toggleAttribute('data-open', open)
      clip.inert = !open
      action.textContent = open ? options.texts.open : options.texts.closed
      options.onOpenChange(open, root)
    }
    button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'))
  }

  document.querySelectorAll('[data-folding-bill]').forEach(bill)
})()
`,
  }
}

export default port
