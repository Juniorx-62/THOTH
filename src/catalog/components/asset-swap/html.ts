import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Troca de ativos em HTML, CSS e JavaScript puro (porte de asset-swap/AssetSwap.tsx): duas listas nativas,
 * "De" e "Para", com um botão no meio que inverte as duas. Escolher num lado o item que está no outro troca
 * os dois, então o par nunca se repete. O par atual vai numa região de aviso.
 */
const SETS = {
  money: [
    ['BRL', 'Real (BRL)'],
    ['USD', 'Dólar (USD)'],
    ['EUR', 'Euro (EUR)'],
    ['GBP', 'Libra (GBP)'],
  ],
  cities: [
    ['gyn', 'Goiânia'],
    ['bsb', 'Brasília'],
    ['ssa', 'Salvador'],
    ['poa', 'Porto Alegre'],
  ],
} as const
/** Exemplo: cotação fixa em reais por unidade (só para a demonstração). */
const IN_REAIS: Record<string, number> = { BRL: 1, USD: 5.4, EUR: 5.9, GBP: 6.9 }

const port: VanillaPort = (p) => {
  const kind = p.kind === 'cities' ? 'cities' : 'money'
  const options = SETS[kind]
  const fromLabel = typeof p.fromLabel === 'string' && p.fromLabel.trim() ? p.fromLabel : 'De'
  const toLabel = typeof p.toLabel === 'string' && p.toLabel.trim() ? p.toLabel : 'Para'
  const disabled = p.disabled === true
  const [from, to] = [options[0], options[1]]
  const list = (selected: string) => options.map(([id, name]) => `<option value="${id}"${id === selected ? ' selected' : ''}>${name}</option>`).join('')
  const rate = (a: string, b: string) => (IN_REAIS[a]! / IN_REAIS[b]!).toLocaleString('pt-BR', { maximumFractionDigits: 3 })
  const select = (label: string, selected: string, side: string) => `<label class="swap__field">
      <span class="swap__label">${escapeHtml(label)}</span>
      <select class="swap__select" data-swap-${side}${disabled ? ' disabled' : ''}>${list(selected)}</select>
    </label>`
  return {
    html: `<div class="swap-demo">
  <div class="swap" data-asset-swap${kind === 'money' ? ` data-rates="${Object.entries(IN_REAIS).map(([k, v]) => `${k}:${v}`).join(',')}"` : ''}>
    <div class="swap__row">
    ${select(fromLabel, from[0], 'from')}
    <button type="button" class="swap__button" aria-label="Trocar: ${from[1]} e ${to[1]}" data-swap-button${disabled ? ' disabled' : ''}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v14m0 0l-3-3m3 3l3-3M17 20V6m0 0l-3 3m3-3l3 3"/></svg>
    </button>
    ${select(toLabel, to[0], 'to')}
    </div>
    <p class="swap__pair" aria-live="polite">${from[1]} → ${to[1]}</p>
  </div>${
    kind === 'money'
      ? `\n  <p class="swap-demo__rate" data-swap-rate>1 ${from[0]} = <span class="swap-demo__value">${rate(from[0], to[0])}</span> ${to[0]}</p>`
      : ''
  }
</div>`,
    css: `.swap-demo { display: flex; box-sizing: border-box; width: min(384px, 100%); flex-direction: column; gap: 12px; font-family: system-ui, sans-serif; }
.swap { display: flex; width: 100%; flex-direction: column; gap: 8px; }
.swap__row { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: end; gap: 8px; }
.swap__field { display: flex; min-width: 0; flex-direction: column; gap: 4px; }
.swap__label { font-size: 12px; line-height: 16px; font-weight: 500; color: var(--color-fg-muted); }
.swap__select {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 44px;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
  color: var(--color-fg);
  font: inherit;
  font-size: 14px;
  outline: none;
}
.swap__select:focus { border-color: var(--color-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-primary) 30%, transparent); }
.swap__select:disabled { opacity: 0.5; }
.swap__button {
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: var(--color-surface);
  color: var(--color-fg-muted);
  cursor: pointer;
}
.swap__button:hover:not(:disabled) { border-color: var(--color-border-strong); color: var(--color-fg); }
.swap__button:focus-visible { outline: 2px solid var(--color-ring); }
.swap__button:disabled { opacity: 0.5; cursor: not-allowed; }
.swap__button svg { width: 20px; height: 20px; transition: transform 300ms; }
.swap__button:active:not(:disabled) svg { transform: rotate(180deg); }
.swap__pair { margin: 0; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.swap-demo__rate { margin: 0; padding: 8px 12px; border-radius: 14px; background: color-mix(in srgb, var(--color-muted) 50%, transparent); font-size: 14px; line-height: 20px; color: var(--color-fg-muted); }
.swap-demo__value { font-weight: 500; color: var(--color-fg); font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) {
  .swap__button svg { transition: none; }
  .swap__button:active:not(:disabled) svg { transform: none; }
}`,
    js: `// Troca de ativos: duas listas nativas e um botão que inverte o par, sem nunca repetir (sem biblioteca).
(() => {
  const options = {
    onChange: (pair, root) => {}, // { from, to } com os valores das opções
  }

  function assetSwap(root) {
    const from = root.querySelector('[data-swap-from]')
    const to = root.querySelector('[data-swap-to]')
    const button = root.querySelector('[data-swap-button]')
    const pairText = root.querySelector('.swap__pair')
    const rateText = root.parentElement.querySelector('[data-swap-rate]')
    const rates = Object.fromEntries((root.dataset.rates || '').split(',').filter(Boolean).map((r) => {
      const [k, v] = r.split(':')
      return [k, Number(v)]
    }))
    const name = (select) => select.options[select.selectedIndex].textContent
    // Os valores de agora, para saber o que estava do outro lado quando um deles muda.
    let pair = { from: from.value, to: to.value }

    function set(next) {
      pair = next
      from.value = next.from
      to.value = next.to
      button.setAttribute('aria-label', 'Trocar: ' + name(from) + ' e ' + name(to))
      pairText.textContent = name(from) + ' → ' + name(to)
      if (rateText && rates[next.from] && rates[next.to]) {
        const value = (rates[next.from] / rates[next.to]).toLocaleString('pt-BR', { maximumFractionDigits: 3 })
        rateText.replaceChildren('1 ' + next.from + ' = ', Object.assign(document.createElement('span'), { className: 'swap-demo__value', textContent: value }), ' ' + next.to)
      }
      options.onChange({ ...next }, root)
    }

    from.addEventListener('change', () => {
      const v = from.value
      set(v === pair.to ? { from: v, to: pair.from } : { from: v, to: pair.to })
    })
    to.addEventListener('change', () => {
      const v = to.value
      set(v === pair.from ? { from: pair.to, to: v } : { from: pair.from, to: v })
    })
    button.addEventListener('click', () => set({ from: pair.to, to: pair.from }))
  }

  document.querySelectorAll('[data-asset-swap]').forEach(assetSwap)
})()
`,
  }
}

export default port
